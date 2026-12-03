# Bot-MAN Chatbot

A small command-line chatbot powered by the Groq API. It keeps the conversation
history in memory while it is running.

## What is implemented

- Sends user messages to the `openai/gpt-oss-120b` model through Groq.
- Includes a system instruction asking the model to act as a professional,
  concise assistant named Bot-MAN and introduce itself in its first reply.
- Keeps user and assistant messages in the conversation history for context.
- Accepts multiple questions in a loop. Enter `q` to quit.
- Counts the total tokens reported by the API for requests made in the session
  and prints the total when the chat exits normally.
- Loads the Groq API key from an environment variable and reports an error if
  the key is missing.

Conversation history and the token count are not saved after the program exits.
User input is converted to lowercase before it is sent.

## Requirements

- Python 3
- A Groq API key
- The `groq` and `python-dotenv` Python packages

Install the dependencies:

```bash
python -m pip install -r requirements.txt
```

## Configure

Create a `.env` file in the project directory and set your key:

```dotenv
Groq_api=your_groq_api_key
```

## Run

```bash
python chat_bot.py
```

Type a question at the prompt. Enter `q` to end the chat and print the session's
token total.
