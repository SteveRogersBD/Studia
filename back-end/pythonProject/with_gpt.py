# ocr_api.py
import os
from io import BytesIO
from PIL import Image
from flask import Flask, request, jsonify
import google.generativeai as genai
from openai import OpenAI
from flask import send_file
from fpdf import FPDF  # pip install fpdf2
from dotenv import load_dotenv

load_dotenv()
# -------- config (use env vars) --------
GOOGLE_API_KEY = os.environ["GOOGLE_API_KEY"]
GEMINI_MODEL_ID = "gemini-2.5-flash"

# HF router (OpenAI-compatible)
HF_OPENAI_BASE = "https://router.huggingface.co/v1"
HF_TOKEN = os.environ["HF_TOKEN"]        # required
OSS_OPENAI_MODEL = "openai/gpt-oss-20b:together"

if not GOOGLE_API_KEY:
    raise RuntimeError("Set GOOGLE_API_KEY")
if not HF_TOKEN:
    raise RuntimeError("Set HUGGINGFACE_API_TOKEN")

# -------- init clients --------
genai.configure(api_key=GOOGLE_API_KEY)
gemini = genai.GenerativeModel(GEMINI_MODEL_ID)

oss_client = OpenAI(base_url=HF_OPENAI_BASE, api_key=HF_TOKEN)

app = Flask(__name__)

# -------- helpers --------
def ocr_image(file_storage):
    if file_storage.filename == "":
        raise ValueError("empty filename")
    img = Image.open(BytesIO(file_storage.read()))
    prompt = (
        "extract ALL readable text from this image. "
        "preserve natural line breaks. return plain text only."
    )
    resp = gemini.generate_content([prompt, img])
    return (resp.text or "").strip()

def format_with_gptoss(raw_text: str) -> str:
    """Use HF router (OpenAI chat completions) to format notes."""
    messages = [
        {
            "role": "system",
            "content":
                "You are a precise academic note-taker.\n"
                "Your ONLY output must be a valid JSON object with exactly these three fields:\n"
                "{\n"
                "  \"title\": \"string (concise topic title)\",\n"
                "  \"content\": \"string (lecture notes in Markdown: use ## headings, bullet points, equations in $...$)\",\n"
                "  \"image_prompt\": \"string if a simple explanatory diagram would be useful, otherwise null\"\n"
                "}\n\n"
                "Rules:\n"
                "- Never include text outside of the JSON. No extra fields.\n"
                "- Title must be short and factual (no emojis).\n"
                "- Content should be well-structured Markdown and strictly based on the provided text (no hallucinations).\n"
                "- image_prompt must be a short English description if a simple diagram would help (e.g., free-body diagram, geometry figure, flowchart); else null."
        },
        {
            "role": "user",
            "content":
                f"Raw text extracted from an image:\n{raw_text}\n\n"
                "Return ONLY the JSON object specified above."
        }
    ]

    try:
        comp = oss_client.chat.completions.create(
            model=OSS_OPENAI_MODEL,
            messages=messages,
            max_tokens=800,
            temperature=0.2,
        )
        content = comp.choices[0].message.content or ""
        return content.strip()
    except Exception as e:
        # common router issues → make the error readable
        raise RuntimeError(
            "HF router chat call failed. "
            "Check token permissions, model name, or provider availability. "
            f"Details: {e}"
        )




# -------- routes --------
@app.post("/ocr")
def ocr_endpoint():
    if "file" not in request.files:
        return jsonify({"error": "missing 'file' in form-data"}), 400
    try:
        text = ocr_image(request.files["file"])
        if not text:
            return jsonify({"error": "no text detected in image"}), 422
        return jsonify({"text": text})
    except Exception as e:
        return jsonify({"error": str(e)}), 400

@app.post("/note")
def note_endpoint():
    if "file" not in request.files:
        return jsonify({"error": "missing 'file' in form-data"}), 400
    try:
        raw_text = ocr_image(request.files["file"])
        if not raw_text:
            return jsonify({"error": "no text detected in image"}), 422
        note_json = format_with_gptoss(raw_text)

        import json
        try:
            payload = json.loads(note_json)
            title = payload.get("title", "Untitled")
            content = payload.get("content", "")
            image_prompt = payload.get("image_prompt", None)
        except Exception:
            # fallback if parsing fails
            title, content, image_prompt = "Untitled", note_json, None

        return jsonify({
            "title": title,
            "content": content,
            "image_prompt": image_prompt
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 502





@app.get("/health")
def health():
    return {"status": "ok", "routes": sorted([str(r.rule) for r in app.url_map.iter_rules()])}

if __name__ == "__main__":
    app.run(host=os.environ.get("HOST", "127.0.0.1"),
            port=int(os.environ.get("PORT", "3003")),
            debug=os.environ.get("FLASK_DEBUG", "1") == "1")
