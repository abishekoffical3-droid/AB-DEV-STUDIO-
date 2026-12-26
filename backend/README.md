# AB DEV STUDIO Python API

FastAPI service foundation for platform-specific workloads that are better handled in Python.

## Run locally
```bash
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Health check: `/health`  
API docs: `/api/docs`

The API currently exposes health and public platform metadata only. Protected operations must verify Supabase JWTs and enforce authorization before accessing user or admin data.
