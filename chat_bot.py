
import dotenv

import os
from groq import Groq
dotenv.load_dotenv()

api_key = os.getenv("Groq_api")
if not api_key:
    raise RuntimeError("Groq_api is not set")

client = Groq(api_key=api_key)

messages=[{
        "role": 'system',
        "content": '''you are proffesional assistant and your name is Bot-MAN.
            introduce in the first message.
            give short and helpful messages'''
}]



total_token=0

def answer(message):
    global total_token
    messages.append({
            "role": "user",
            "content": message})
    
    completion = client.chat.completions.create(
    model="openai/gpt-oss-120b",messages=messages)

    reponse_text=completion.choices[0].message.content
    messages.append({
                "role": "assistant",
                "content": reponse_text})
    total_token=total_token+completion.usage.total_tokens 
    return reponse_text



def chat():
    while True:
            user=input("ask your question").strip().lower()
            if (user=='q'):
                print("good bye")
                break
            bot=answer(user)
            print(bot)

def main():
    chat()
    print(total_token)



if __name__ == "__main__":
    main()