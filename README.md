# Bot-MAN Chatbot

A command-line chatbot powered by the Groq API. It keeps the conversation
history in memory while the program is running.

## What is implemented

- Sends user messages to the `openai/gpt-oss-120b` model through Groq.
- Includes a system instruction asking the model to act as a professional,
  concise assistant named Bot-MAN and introduce itself in its first reply.
- Keeps user and assistant messages in the conversation history for context.
- Accepts multiple questions in a loop.
- Prints a user prompt's CL100K Base token IDs before sending it.
- Reports total, input, and output token counts after the chat ends.
- Prints an estimated token cost using the fixed rates in the application.
- Loads the Groq API key from the `Groq_api` environment variable.

Conversation history and the token count are not saved after the program exits.
User input is converted to lowercase before it is sent. Enter `q` to quit.

## Requirements

- Python 3
- A Groq API key
- The `groq`, `python-dotenv`, and `tiktoken` Python packages

Install the dependencies:

```bash
python -m pip install -r requirements.txt
```

## Configure the API key

Create a `.env` file in the project directory and set your key:

```dotenv
Groq_api=your_groq_api_key
```

The application exits with an error if `Groq_api` is not set.

## Run

```bash
python chat_bot.py
```

Type a question at the prompt. Enter `q` to end the chat and print the
conversation history and session token report.
