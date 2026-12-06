import os
from pathlib import Path
from threading import Lock
from typing import Protocol

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, field_validator

load_dotenv()

BASE_DIR = Path(__file__).resolve().parent
STATIC_DIR = BASE_DIR / "static"

app = FastAPI(title="Bot-MAN", description="Chat with your AI assistant.")
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

class Chatbot(Protocol):
    def answer(self, message: str) -> str: ...


_chatbots: dict[str, Chatbot] = {}
_chatbot_lock = Lock()


class ChatRequest(BaseModel):
    message: str
    conversation_id: str = "default"

    @field_validator("message")
    @classmethod
    def validate_message(cls, message: str) -> str:
        message = message.strip()
        if not message:
            raise ValueError("Message cannot be empty.")
        if len(message) > 4000:
            raise ValueError("Message must be 4000 characters or fewer.")
        return message


def get_chatbot(conversation_id: str) -> Chatbot:
    if conversation_id not in _chatbots:
        if not os.getenv("Groq_api"):
            raise HTTPException(
                status_code=503,
                detail="Chatbot is not configured. Set Groq_api in your .env file.",
            )
        from chat_bot import chatBot

        _chatbots[conversation_id] = chatBot()
    return _chatbots[conversation_id]


@app.get("/", include_in_schema=False)
def home() -> FileResponse:
    return FileResponse(STATIC_DIR / "index.html")


@app.get("/ping")
def ping() -> dict[str, str]:
    return {"message": "pong"}


@app.post("/chat")
def chat(request: ChatRequest) -> dict[str, str]:
    with _chatbot_lock:
        chatbot = get_chatbot(request.conversation_id)
        reply = chatbot.answer(request.message)
    if not reply:
        raise HTTPException(status_code=502, detail="The chatbot returned an empty response.")
    return {"reply": reply}


@app.post("/chat/reset")
def reset_chat(conversation_id: str | None = None) -> dict[str, str]:
    with _chatbot_lock:
        if conversation_id is None:
            _chatbots.clear()
        else:
            _chatbots.pop(conversation_id, None)
    return {"status": "reset"}
