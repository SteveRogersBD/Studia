import os
import json
import requests
from flask import Flask, request, jsonify
import google.generativeai as genai
from dotenv import load_dotenv

# -------- config --------
load_dotenv()

GOOGLE_API_KEY = os.environ["GOOGLE_API_KEY"]
GEMINI_MODEL_ID = "gemini-1.5-flash"
GEMINI_URL = f"https://generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL_ID}:generateContent"

if not GOOGLE_API_KEY or GOOGLE_API_KEY == "REPLACE_ME":
    raise RuntimeError("Set GOOGLE_API_KEY")

# -------- init --------
genai.configure(api_key=GOOGLE_API_KEY)
app = Flask(__name__)

@app.get("/video-note")
def video_note_endpoint():
    url = request.args.get("url", "")
    if not url or not url.startswith("https://"):
        return jsonify({"error": "url must start with https://"}), 400

    # optional reachability ping (non-fatal)
    try:
        requests.head(url, timeout=5, allow_redirects=True)
    except Exception:
        pass

    # ask gemini to analyze the youtube link and produce the JSON note
    g_payload = {
        "contents": [{
            "parts": [
                {"file_data": {"file_uri": url}},
                {"text": (
                    "Transcribe/summarize this video into clear, factual text with timestamps like [MM:SS] when obvious. "
                    "Then, using the transcription/summary, produce a JSON object with exactly these three fields:\n"
                    "{\n"
                    "  \"title\": \"string (concise topic title)\",\n"
                    "  \"content\": \"string (lecture notes in Markdown: headings, bullets, equations in $...$; target 400–700 words)\",\n"
                    "  \"image_prompt\": \"string if a simple explanatory diagram would be useful, otherwise null\"\n"
                    "}\n\n"
                    "Rules:\n"
                    "- Return ONLY the JSON object, no extra text.\n"
                    "- `title` must be short and factual (no emojis).\n"
                    "- `content` should be well-structured Markdown (## headings, bullet points, equations inline with $...$).\n"
                    "- `image_prompt` must be a short English description if a simple diagram would help (e.g., free-body diagram, geometry figure, flowchart); else null.\n"
                    "- Be concise and factual; avoid hallucinations."
                )}
            ]
        }]
    }
    g_resp = requests.post(
        GEMINI_URL,
        headers={"x-goog-api-key": GOOGLE_API_KEY, "Content-Type": "application/json"},
        json=g_payload,
        timeout=300,
    )
    if g_resp.status_code != 200:
        return jsonify({"error": f"gemini error {g_resp.status_code}: {g_resp.text[:300]}"}), 502

    try:
        g_data = g_resp.json()
        parts = g_data["candidates"][0]["content"]["parts"]
        resp_text = "".join(p.get("text", "") for p in parts).strip()
    except Exception:
        return jsonify({"error": f"unexpected gemini response: {g_resp.text[:300]}"}), 502

    if not resp_text:
        return jsonify({"error": "empty response from gemini"}), 502

    # parse the JSON response from Gemini
    try:
        payload = json.loads(resp_text)
        title = payload.get("title", "Untitled")
        content = payload.get("content", "")
        image_prompt = payload.get("image_prompt", None)
    except Exception:
        return jsonify({"error": "gemini did not return valid JSON"}), 502

    # create a snippet for raw_text (for compatibility with original output)
    raw_text = content  # since Gemini generates the notes directly, use content as raw_text
    snippet = raw_text if len(raw_text) <= 3000 else raw_text[:3000] + "…"

    return jsonify({
        "url": url,
        "title": title,
        "content": content,
        "image_prompt": image_prompt,
        "raw_text": snippet
    })

@app.get("/health")
def health():
    return {"status": "ok", "routes": sorted([str(r.rule) for r in app.url_map.iter_rules()])}

if __name__ == "__main__":
    app.run(
        host=os.environ.get("HOST", "127.0.0.1"),
        port=int(os.environ.get("PORT", "3002")),
        debug=os.environ.get("FLASK_DEBUG", "1") == "1"
    )