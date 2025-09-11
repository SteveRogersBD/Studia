# main.py
import os, shutil
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from img_to_txt import (
    init_gemini, gemini_markdown_from_image, write_pdf_from_markdown,
    ensure_outputs_dir, new_note_id
)

# --- config ---
API_PREFIX = "/api"
FILES_PREFIX = "/files"   # static mount to serve outputs/
ORIGINS = os.getenv("CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000").split(",")

app = FastAPI(title="Snap Notes API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in ORIGINS if o.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

ensure_outputs_dir()
app.mount(FILES_PREFIX, StaticFiles(directory="outputs"), name="files")

# lazily init model once at startup
MODEL = None
@app.on_event("startup")
def _startup():
    global MODEL
    MODEL = init_gemini()

@app.post(f"{API_PREFIX}/notes")
async def create_notes(image: UploadFile = File(...)):
    """
    Accepts an image (jpg/png/webp/anything PIL can read),
    generates Markdown notes via Gemini, writes .md and .pdf to /outputs,
    and returns JSON with links.
    """
    if MODEL is None:
        raise HTTPException(status_code=500, detail="Model not initialized")

    # 1) save upload to disk temporarily
    if not image.filename:
        raise HTTPException(status_code=400, detail="No file provided")

    note_id = new_note_id()
    tmp_path = f"outputs/{note_id}_upload"
    with open(tmp_path, "wb") as f:
        shutil.copyfileobj(image.file, f)

    # 2) image -> markdown
    try:
        md_text = gemini_markdown_from_image(MODEL, tmp_path)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gemini failed: {e}") from e
    finally:
        # remove temp if you want; or keep for debugging
        try:
            os.remove(tmp_path)
        except Exception:
            pass

    # 3) persist outputs
    md_path = f"outputs/{note_id}.md"
    with open(md_path, "w", encoding="utf-8") as f:
        f.write(md_text)

    pdf_path = f"outputs/{note_id}.pdf"
    try:
        write_pdf_from_markdown(md_text, pdf_path)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"PDF generation failed: {e}") from e

    # 4) build file urls
    base_url = os.getenv("PUBLIC_BASE_URL", "").rstrip
