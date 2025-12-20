from flask import Flask, request, jsonify
from flask_cors import CORS
from utils.openai_client import OpenAIClient
import os

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "*"}})

client = OpenAIClient()

@app.route("/")
def home():
    return jsonify({"message": "StudyFlow backend active!"})

@app.route("/api/generate", methods=["POST"])
def generate():
    try:
        data = request.get_json()

        text = data.get("text")
        mode = data.get("mode", "full")

        if not text:
            return jsonify({"error": "Text is required"}), 400

        output = client.generate_text(text, mode)

        return jsonify({"notes": output})

    except Exception as e:
        return jsonify({"error": str(e)}), 500

# VERY IMPORTANT FOR RENDER (NO HARDCODED PORT)
if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port)
