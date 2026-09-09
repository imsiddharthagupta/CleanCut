# CleanCut

CleanCut is a responsive AI background-removal tool. The Vite frontend sends an uploaded image to a small Flask API, which uses `rembg` and U²-Net to return a transparent PNG without permanently storing the upload.

## Run locally

### 1. Start the backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\\Scripts\\activate
pip install -r requirements.txt
python app.py
```

The first background-removal request downloads the U²-Net model automatically. The model is cached by rembg for later requests.

### 2. Start the frontend

From the project root, install the existing frontend dependencies and start the Vite development server. The frontend uses `http://localhost:5000` by default for the API.

To use a deployed backend, set `VITE_API_URL` to its base URL before building the frontend. For example, use a local `.env` file with:

```text
VITE_API_URL=https://your-backend.example.com
```

## API

`POST /api/remove-background` accepts a multipart form field named `image`. It supports JPG, JPEG, PNG, and WEBP files up to 10 MB and responds with a transparent PNG. Uploaded bytes are processed in memory and are not saved by the application.

## Production notes

Run the Flask app behind a production WSGI server such as Gunicorn, and set `FRONTEND_ORIGIN` to the exact deployed frontend origin instead of `*`.
