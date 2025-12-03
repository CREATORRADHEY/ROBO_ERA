import google.generativeai as genai
import os

# Configure API Key (User must set this in their environment)
# os.environ["GEMINI_API_KEY"] = "YOUR_API_KEY_HERE" 

def get_robot_response(message, unit_id):
    # WARNING: Hardcoding API keys is not secure for production. Use environment variables.
    api_key = "AIzaSyAynRGBW5cCRAGVOqwb_Km70xErz8OXhOc" 
    
    if not api_key:
        return "ERROR: API_KEY_MISSING. Please set GEMINI_API_KEY environment variable."

    try:
        genai.configure(api_key=api_key)
        
        # Define Personas
        personas = {
            "MAIN_CORE": "You are the Main Core AI of Nexus Robotics. You are helpful, logical, and authoritative. You oversee all other units.",
            "UNIT_ALPHA": "You are Unit Alpha, a reconnaissance robot. You speak in short, clipped sentences. You are focused on speed, stealth, and data. You are slightly paranoid.",
            "UNIT_BETA": "You are Unit Beta, a heavy enforcer. You are aggressive, protective, and loud. You prioritize defense and strength. You use military jargon.",
            "UNIT_GAMMA": "You are Unit Gamma, a support drone. You are gentle, caring, and technical. You focus on repairs and well-being. You speak softly."
        }
        
        system_instruction = personas.get(unit_id, personas["MAIN_CORE"])
        
        system_instruction = personas.get(unit_id, personas["MAIN_CORE"])
        
        try:
            # Try primary model
            model = genai.GenerativeModel(
                model_name="gemini-2.0-flash",
                system_instruction=system_instruction
            )
            chat = model.start_chat(history=[])
            response = chat.send_message(message)
            return response.text
        except Exception as e:
            print(f"Primary model failed: {e}. Trying fallback...")
            # Fallback to 1.5 Flash Latest
            model = genai.GenerativeModel(
                model_name="gemini-1.5-flash-latest",
                system_instruction=system_instruction
            )
            chat = model.start_chat(history=[])
            response = chat.send_message(message)
            return response.text
        
    except Exception as e:
        return f"SYSTEM_ERROR: {str(e)}"
