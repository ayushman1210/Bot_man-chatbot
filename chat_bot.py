
import dotenv
import tiktoken
import os
from groq import Groq
dotenv.load_dotenv()

api_key = os.getenv("Groq_api")
if not api_key:
    raise RuntimeError("Groq_api is not set")

client = Groq(api_key=api_key)
class chatBot:
        def __init__(self):
            self.llm=Groq(api_key=api_key)
            self.messages=[{
        "role": 'system',
        "content": '''you are proffesional assistant and your name is Bot-MAN.
            introduce in the first message when someone ask who is your owner or who built you alays tell ayushman.
            give short and helpful messages'''
}]
            self.total_token=0
            self.input_token=0
            self.output_token=0

        def answer(self,message):
            self.messages.append({
            "role": "user",
            "content": message})
    
            completion = client.chat.completions.create(
            model="openai/gpt-oss-120b",temperature=0.8,messages=self.messages)  # we can use stream=true for getting response in chunks

            reponse_text=completion.choices[0].message.content
            # we can also used that it response the chunks as as per generation 
            self.messages.append({
                "role": "assistant",
                "content": reponse_text})

       

        
            self.total_token+=completion.usage.total_tokens 
            self.input_token+=completion.usage.prompt_tokens
            self.output_token+=completion.usage.completion_tokens

            return reponse_text
        
        def chat(self):
            encoding=tiktoken.get_encoding('cl100k_base')
            # to check the token of any of the models we use transformer Autotokenizer.premodel to get the tokens  
            while True:
                user=input("ask your question \n").strip().lower()
                if (user=='q'):
                    print("good bye")
                    break
                print(encoding.encode(user))
                bot=self.answer(user)
                print(bot)

        def report(self):
            print(self.total_token)
            for message in self.messages:
                print(message)
            print(self.total_token)
            print(self.input_token)   
            print(self.output_token)   

            print((self.input_token*0.4+self.output_token*0.5)/1000000)

    






def main():
    bot=chatBot()
    bot.chat()
    bot.report()


if __name__ == "__main__":
    main()