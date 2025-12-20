import os
from dotenv import load_dotenv
import google.generativeai as genai

load_dotenv()

class OpenAIClient:
    def __init__(self):
        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key:
            raise ValueError("GEMINI_API_KEY missing")

        genai.configure(api_key=api_key)
        self.model = genai.GenerativeModel("gemini-2.0-flash")

    def generate_text(self, text: str, mode: str):
        prompt = f"""
Mode: {mode}
Text:
{text}

Create structured, clean study notes.
"""

        response = self.model.generate_content(prompt)

        # Safety check
        if not hasattr(response, "text") or not response.text:
            return "AI response was empty."

        return response.text
