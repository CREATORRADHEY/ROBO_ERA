from flask import Flask, request, jsonify, send_file, make_response
from flask_cors import CORS
import os
from dotenv import load_dotenv
from chat_logic import get_robot_response

load_dotenv() # Load environment variables from .env file

app = Flask(__name__)
CORS(app) # Enable CORS for all routes

# Get absolute path to the directory containing this script
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

@app.route('/')
def index():
    print("Request for /")
    try:
        return send_file(os.path.join(BASE_DIR, 'index.html'))
    except Exception as e:
        print(f"Error serving index: {e}")
        return str(e), 500

@app.route('/<path:path>')
def serve_static(path):
    print(f"Request for {path}")
    try:
        full_path = os.path.join(BASE_DIR, path)
        if os.path.exists(full_path):
            return send_file(full_path)
        else:
            print(f"File not found: {full_path}")
            return "File not found", 404
    except Exception as e:
        print(f"Error serving {path}: {e}")
        return str(e), 500

@app.route('/api/chat', methods=['POST'])
def chat():
    print("Request for /api/chat")
    try:
        data = request.json
        user_message = data.get('message')
        unit_id = data.get('unit_id', 'MAIN_CORE')
        
        response_text = get_robot_response(user_message, unit_id)
        print(f"Response: {response_text}")
        
        return jsonify({'response': response_text})
    except Exception as e:
        print(f"Error in chat: {e}")
        return jsonify({'response': "SYSTEM ERROR"}), 500

if __name__ == '__main__':
    print("SYSTEM: NEURAL_LINK_ESTABLISHED")
    print("SERVER: http://localhost:5001")
    # Run on 0.0.0.0 to allow external access and avoid localhost binding issues
    app.run(host='0.0.0.0', port=5001, debug=True)
