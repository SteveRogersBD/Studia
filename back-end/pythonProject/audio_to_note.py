# audio_note_api.py
import os, base64, mimetypes, requests
from flask import Flask, request, jsonify
from dotenv import load_dotenv
import google.generativeai as genai

# -------- config --------
load_dotenv()

GOOGLE_API_KEY = os.environ["GOOGLE_API_KEY"]
GEMINI_MODEL_ID = "gemini-2.5-flash"
GEMINI_URL = f"https://generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL_ID}:generateContent"

HF_OPENAI_BASE = os.environ.get("HF_OPENAI_BASE", "https://router.huggingface.co/v1")
HF_TOKEN = os.environ["HF_TOKEN"]
OSS_OPENAI_MODEL = os.environ.get("OSS_OPENAI_MODEL", "openai/gpt-oss-20b:together")

if not GOOGLE_API_KEY or GOOGLE_API_KEY == "REPLACE_ME":
    raise RuntimeError("Set GOOGLE_API_KEY")
if not HF_TOKEN or HF_TOKEN == "REPLACE_ME":
    raise RuntimeError("Set HF_TOKEN")

# -------- init --------
genai.configure(api_key=GOOGLE_API_KEY)
app = Flask(__name__)

# a small allowlist of common audio types; extend if needed
ALLOWED_AUDIO_MIME = {
    "audio/mpeg", "audio/mp3", "audio/wav", "audio/x-wav",
    "audio/webm", "audio/ogg", "audio/flac", "audio/x-flac",
    "audio/mp4", "audio/aac", "audio/m4a"
}

def _guess_mime(filename: str, fallback="application/octet-stream"):
    mime, _ = mimetypes.guess_type(filename or "")
    return mime or fallback

@app.post("/audio-note")
def audio_note_endpoint():
    """
    Choose ONE of:
      1) POST multipart/form-data with a 'file' field (audio file)
      2) POST/GET with ?url=https://... (public audio link)
    Returns JSON: { title, transcript, note_markdown }
    """
    url = request.args.get("url", "").strip()

    # case A: file upload
    audio_parts = None
    if "file" in request.files:
        f = request.files["file"]
        data = f.read()
        if not data:
            return jsonify({"error": "empty file"}), 400
        mime = f.mimetype or _guess_mime(f.filename)
        # normalize weird wav mimetypes
        if mime == "audio/x-wav":
            mime = "audio/wav"
        if mime not in ALLOWED_AUDIO_MIME:
            # still allow (model can often handle) but warn in response
            pass
        b64 = base64.b64encode(data).decode("utf-8")
        # inline_data flow for gemini
        audio_parts = [
            {"text": (
                "Transcribe this audio faithfully. "
                "Return clean paragraph text with inline timestamps like [MM:SS] when obvious."
            )},
            {"inline_data": {"mime_type": mime, "data": b64}},
        ]

    # case B: URL
    elif url:
        if not url.startswith("https://"):
            return jsonify({"error": "url must start with https://"}), 400
        try:
            # optional reachability check (non-fatal)
            requests.head(url, timeout=5, allow_redirects=True)
        except Exception:
            pass
        # file_data flow for gemini (let it fetch)
        audio_parts = [
            {"file_data": {"file_uri": url}},
            {"text": (
                "Transcribe this audio faithfully. "
                "Return clean paragraph text with inline timestamps like [MM:SS] when obvious."
            )},
        ]
    else:
        return jsonify({"error": "provide a 'file' or a '?url=https://...'"}), 400

    # 1) transcribe with gemini
    g_payload = {"contents": [{"parts": audio_parts}]}
    g_resp = requests.post(
        GEMINI_URL,
        headers={"x-goog-api-key": GOOGLE_API_KEY, "Content-Type": "application/json"},
        json=g_payload,
        timeout=600,
    )
    if g_resp.status_code != 200:
        return jsonify({"error": f"gemini error {g_resp.status_code}: {g_resp.text[:300]}"}), 502

    try:
        g_data = g_resp.json()
        parts = g_data["candidates"][0]["content"]["parts"]
        transcript = "".join(p.get("text", "") for p in parts).strip()
    except Exception:
        return jsonify({"error": f"unexpected gemini response: {g_resp.text[:300]}"}), 502

    if not transcript:
        return jsonify({"error": "empty transcript from gemini"}), 502

    # 2) format as tidy Markdown with gpt-oss-20b (HF router, OpenAI-compatible)
    messages = [
        {"role": "system", "content":
         "You are a precise note-taker. Convert the user's raw transcript into tidy Markdown notes with:\n"
         "- A concise # Title\n- Clear sections (## ...)\n- Bullet points for key ideas\n"
         "- Equations inline as LaTeX if any\n- A short Summary at the end\nBe factual; no hallucinations."},
        {"role": "user", "content": f"Raw audio transcript:\n{transcript}\n\nNow produce the Markdown notes."}
    ]
    o_resp = requests.post(
        f"{HF_OPENAI_BASE}/chat/completions",
        headers={"Authorization": f"Bearer {HF_TOKEN}", "Content-Type": "application/json"},
        json={"model": OSS_OPENAI_MODEL, "messages": messages, "max_tokens": 900, "temperature": 0.2},
        timeout=180,
    )
    if o_resp.status_code != 200:
        return jsonify({"error": f"gpt-oss error {o_resp.status_code}: {o_resp.text[:300]}"}), 502

    o_data = o_resp.json()
    note_md = (o_data["choices"][0]["message"]["content"] or "").strip()

    # infer a title from first H1 if present
    title = "Untitled Note"
    for ln in note_md.splitlines():
        if ln.startswith("#"):
            t = ln.lstrip("# ").strip()
            if t:
                title = t
            break

    snippet = transcript if len(transcript) <= 3000 else transcript[:3000] + "…"
    return jsonify({
        "source": url or "upload",
        "title": title,
        "transcript": snippet,
        "note_markdown": note_md
    })

@app.get("/health")
def health():
    return {"status": "ok", "routes": sorted([str(r.rule) for r in app.url_map.iter_rules()])}

if __name__ == "__main__":
    app.run(host=os.environ.get("HOST", "127.0.0.1"),
            port=int(os.environ.get("PORT", "3001")),
            debug=os.environ.get("FLASK_DEBUG", "1") == "1")
