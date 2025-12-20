import os
import google.generativeai as genai

def handler(request):
    if request.method != "POST":
        return {"statusCode": 405, "body": "Method Not Allowed"}

    data = request.get_json()
    text = data.get("text", "")
    mode = data.get("mode", "full")

    if not text.strip():
        return {"statusCode": 400, "body": "Text is required"}

    genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
    model = genai.GenerativeModel("gemini-2.0-flash")

    prompt = f"""
Mode: {mode}
Text: {text}
Generate structured study notes.
"""

    response = model.generate_content(prompt)

    return {
        "statusCode": 200,
        "headers": {"Content-Type": "application/json"},
        "body": response.text
    }
