# ocr_api.py
import os
from io import BytesIO
from PIL import Image
from flask import Flask, request, jsonify
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()
# --- config ---
GOOGLE_API_KEY = os.environ["GOOGLE_API_KEY"]
if not GOOGLE_API_KEY:
    raise RuntimeError("Set GOOGLE_API_KEY env var to your Gemini API key.")

MODEL_ID = os.environ.get("GEMINI_MODEL", "gemini-2.5-flash")

genai.configure(api_key=GOOGLE_API_KEY)
model = genai.GenerativeModel(MODEL_ID)

app = Flask(__name__)

@app.route("/ocr", methods=["POST"])
def ocr():
    if "file" not in request.files:
        return jsonify({"error": "missing 'file' in form-data"}), 400

    file = request.files["file"]
    if file.filename == "":
        return jsonify({"error": "empty filename"}), 400

    # basic content-type guard (optional)
    allowed = {"image/png", "image/jpeg", "image/webp", "image/heic", "image/heif"}
    if file.mimetype not in allowed:
        # still try to open it — but hint at supported types
        pass

    try:
        # load image with PIL (works well with the Gemini SDK)
        img = Image.open(BytesIO(file.read()))
    except Exception as e:
        return jsonify({"error": f"failed to read image: {e}"}), 400

    prompt = (
        "this is from my class blackboard. read it and make a note for it"
    )

    try:
        resp = model.generate_content([prompt, img])
        text = (resp.text or "").strip()
        return jsonify({"text": text})
    except Exception as e:
        # bubble up SDK/server errors cleanly
        return jsonify({"error": f"gemini request failed: {e}"}), 502


if __name__ == "__main__":
    # run: python ocr_api.py
    # use host='0.0.0.0' for docker/remote
    app.run(host="127.0.0.1", port=8000, debug=True)
