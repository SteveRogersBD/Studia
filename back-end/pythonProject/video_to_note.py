# ocr_api.py
import os
import requests
from flask import Flask, request, jsonify
import google.generativeai as genai
from dotenv import load_dotenv
# -------- config --------
load_dotenv()

# GOOGLE_API_KEY = "AIzaSyB9DPBvqFGJCxUqYW2NVGa1UMfLraGFgT4"  # put in env in real use
GOOGLE_API_KEY = os.environ["GOOGLE_API_KEY"]
GEMINI_MODEL_ID = "gemini-2.5-flash"
GEMINI_URL = f"https://generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL_ID}:generateContent"

HF_OPENAI_BASE = "https://router.huggingface.co/v1"
HF_TOKEN = os.environ["HF_TOKEN"]
OSS_OPENAI_MODEL = "openai/gpt-oss-20b:together"

if not GOOGLE_API_KEY or GOOGLE_API_KEY == "REPLACE_ME":
    raise RuntimeError("Set GOOGLE_API_KEY")
if not HF_TOKEN or HF_TOKEN == "REPLACE_ME":
    raise RuntimeError("Set HUGGINGFACE_API_TOKEN")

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

    # 1) ask gemini to analyze the youtube link directly
    g_payload = {
        "contents": [{
            "parts": [
                {"file_data": {"file_uri": url}},
                {"text": (
                    "Transcribe/summarize this video into clear, factual text. "
                    "Use readable paragraphs and include timestamps like [MM:SS] when obvious."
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
        raw_text = "".join(p.get("text", "") for p in parts).strip()
    except Exception:
        return jsonify({"error": f"unexpected gemini response: {g_resp.text[:300]}"}), 502
    if not raw_text:
        return jsonify({"error": "empty response from gemini"}), 502

    # 2) send gemini text to gpt-oss-20b via HF router (OpenAI-compatible)
    messages = [
        {"role": "system", "content":
         "You are a precise note-taker. Convert the user's raw transcript into tidy Markdown notes with:\n"
         "- A concise # Title\n- Clear sections (## ...)\n- Bullet points for key ideas\n"
         "- Equations inline as LaTeX if any\n- A short Summary at the end\nBe factual; no hallucinations."},
        {"role": "user", "content": f"Raw video text:\n{raw_text}\n\nNow produce the Markdown notes."}
    ]
    o_resp = requests.post(
        f"{HF_OPENAI_BASE}/chat/completions",
        headers={"Authorization": f"Bearer {HF_TOKEN}", "Content-Type": "application/json"},
        json={"model": OSS_OPENAI_MODEL, "messages": messages, "max_tokens": 900, "temperature": 0.2},
        timeout=120,
    )
    if o_resp.status_code != 200:
        return jsonify({"error": f"gpt-oss error {o_resp.status_code}: {o_resp.text[:300]}"}), 502
    o_data = o_resp.json()
    note_md = (o_data["choices"][0]["message"]["content"] or "").strip()

    # infer a title from first H1
    title = "Untitled Note"
    for ln in note_md.splitlines():
        if ln.startswith("#"):
            t = ln.lstrip("# ").strip()
            if t:
                title = t
            break

    snippet = raw_text if len(raw_text) <= 3000 else raw_text[:3000] + "…"
    return jsonify({"url": url, "title": title, "raw_text": snippet, "note_markdown": note_md})

@app.get("/health")
def health():
    return {"status": "ok", "routes": sorted([str(r.rule) for r in app.url_map.iter_rules()])}

if __name__ == "__main__":
    app.run(host=os.environ.get("HOST", "127.0.0.1"),
            port=int(os.environ.get("PORT", "8002")),
            debug=os.environ.get("FLASK_DEBUG", "1") == "1")
