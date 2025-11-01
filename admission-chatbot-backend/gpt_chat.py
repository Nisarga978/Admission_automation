from flask import Flask, request, jsonify
from flask_cors import CORS
import openai

app = Flask(__name__)
CORS(app)

openai.api_key = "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"  # Replace with your actual key

@app.route('/chat', methods=['POST'])
def chat():
    data = request.get_json()
    user_message = data.get("message", "")

    response = openai.chat.completions.create(
        model="gpt-3.5-turbo",
        messages=[
            {"role": "system", "content": "You are a helpful admission assistant."},
            {"role": "user", "content": user_message},
        ]
    )

    bot_reply = response.choices[0].message.content
    return jsonify({"response": bot_reply})

if __name__ == "__main__":
    app.run(debug=True)
