import io
import os

from flask import Flask, jsonify, request, send_file
from flask_cors import CORS
from PIL import Image, UnidentifiedImageError
from rembg import remove

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": os.getenv("FRONTEND_ORIGIN", "*")}})
app.config["MAX_CONTENT_LENGTH"] = 10 * 1024 * 1024
ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp"}


@app.errorhandler(413)
def file_too_large(_error):
    return jsonify({"error": "file_too_large"}), 413


@app.post("/api/remove-background")
def remove_background():
    upload = request.files.get("image")
    if upload is None or not upload.filename:
        return jsonify({"error": "missing_image"}), 400
    if upload.mimetype not in ALLOWED_TYPES:
        return jsonify({"error": "unsupported_format"}), 415

    try:
        source = upload.read()
        with Image.open(io.BytesIO(source)) as image:
            image.load()
            if image.width == 0 or image.height == 0:
                return jsonify({"error": "invalid_image"}), 400
        result = remove(source)
        output = io.BytesIO()
        with Image.open(io.BytesIO(result)) as processed:
            processed.convert("RGBA").save(output, format="PNG", optimize=True)
        output.seek(0)
        return send_file(output, mimetype="image/png", as_attachment=False, download_name="cleancut.png")
    except (UnidentifiedImageError, OSError):
        return jsonify({"error": "invalid_image"}), 400
    except Exception:
        app.logger.exception("Background removal failed")
        return jsonify({"error": "processing_failed"}), 500


@app.get("/api/health")
def health():
    return jsonify({"status": "ok"})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.getenv("PORT", "5000")), debug=False)
