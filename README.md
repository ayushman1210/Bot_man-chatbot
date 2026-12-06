# Bot-MAN Chatbot

Bot-MAN is a Groq-powered chatbot with a FastAPI backend and a responsive web
chat interface. The command-line chatbot remains available as well.

## Requirements

- Python 3
- A Groq API key
- The packages listed in `requirements.txt`

Install the dependencies:

```bash
python -m pip install -r requirements.txt
```

## Configure the API key

Create a `.env` file in the project directory and set your key:

```dotenv
Groq_api=your_groq_api_key
```

The web app remains available without a key, but `/chat` returns a clear
configuration error until `Groq_api` is set.

## Run the web app

```bash
uvicorn api:app --reload
```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000) to chat. The frontend and
API are served by the same FastAPI app, so no separate frontend server or CORS
configuration is needed.

`POST /chat` accepts `{"message": "Hello"}` and responds with
`{"reply": "..."}`. `POST /chat/reset` clears the in-memory conversation.
Conversation history is kept in memory for the lifetime of the server process.
The API serializes chat requests to keep that shared history in order.

## Run the command-line app

```bash
python chat_bot.py
```

Type a question at the prompt. Enter `q` to quit and print the token report.
