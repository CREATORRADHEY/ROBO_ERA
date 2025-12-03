import google.generativeai as genai
import os

# Using the key provided by the user previously
api_key = "AIzaSyAynRGBW5cCRAGVOqwb_Km70xErz8OXhOc"
genai.configure(api_key=api_key)

print("Listing available models...")
try:
    for m in genai.list_models():
        if 'generateContent' in m.supported_generation_methods:
            print(m.name)
except Exception as e:
    print(f"Error: {e}")
