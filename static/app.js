const form = document.querySelector("#chat-form");
const input = document.querySelector("#message-input");
const sendButton = document.querySelector("#send-button");
const messages = document.querySelector("#messages");
const welcome = document.querySelector("#welcome");
const newChatButton = document.querySelector("#new-chat");
const historyList = document.querySelector("#conversation-history");
const conversationTitle = document.querySelector("#conversation-title");
const storageKey = "bot-man-conversations";
const conversations = JSON.parse(localStorage.getItem(storageKey) || "[]");
let activeConversationId = crypto.randomUUID();

function saveConversations() {
  localStorage.setItem(storageKey, JSON.stringify(conversations));
}

function renderHistory() {
  historyList.replaceChildren();
  for (const conversation of [...conversations].sort((a, b) => b.updatedAt - a.updatedAt)) {
    const button = document.createElement("button");
    button.className = "history-item";
    button.type = "button";
    button.disabled = sendButton.disabled;
    button.textContent = conversation.title;
    button.title = conversation.title;
    button.setAttribute("aria-current", conversation.id === activeConversationId ? "page" : "false");
    button.addEventListener("click", () => openConversation(conversation.id));
    historyList.append(button);
  }
}

function resizeInput() {
  input.style.height = "auto";
  input.style.height = `${Math.min(input.scrollHeight, 160)}px`;
}

function showConversation() {
  welcome.classList.add("hidden");
  messages.classList.add("active");
}

function addMessage(role, text, { loading = false, error = false } = {}) {
  const message = document.createElement("article");
  message.className = `message ${role}${error ? " error" : ""}`;

  const avatar = document.createElement("div");
  avatar.className = "message-avatar";
  avatar.setAttribute("aria-hidden", "true");
  avatar.textContent = role === "assistant" ? "B" : "Y";

  const content = document.createElement("div");
  content.className = "message-content";

  const label = document.createElement("span");
  label.className = "message-label";
  label.textContent = role === "assistant" ? "Bot-MAN" : "You";
  content.append(label);

  if (loading) {
    const indicator = document.createElement("div");
    indicator.className = "typing-indicator";
    indicator.setAttribute("aria-label", "Bot-MAN is thinking");
    for (let index = 0; index < 3; index += 1) {
      indicator.append(document.createElement("span"));
    }
    content.append(indicator);
  } else {
    const body = document.createElement("p");
    body.className = "message-text";
    body.textContent = text;
    content.append(body);
  }

  message.append(avatar, content);
  messages.append(message);
  messages.scrollTop = messages.scrollHeight;
  return message;
}

function openConversation(conversationId) {
  const conversation = conversations.find((item) => item.id === conversationId);
  if (!conversation) return;

  activeConversationId = conversationId;
  conversationTitle.textContent = conversation.title;
  messages.replaceChildren();
  for (const message of conversation.messages) {
    addMessage(message.role, message.content);
  }
  showConversation();
  renderHistory();
}

async function sendMessage(message) {
  showConversation();
  addMessage("user", message);
  let conversation = conversations.find((item) => item.id === activeConversationId);
  if (!conversation) {
    conversation = {
      id: activeConversationId,
      title: message.slice(0, 48),
      messages: [],
      updatedAt: Date.now(),
    };
    conversations.push(conversation);
    conversationTitle.textContent = conversation.title;
  }
  conversation.messages.push({ role: "user", content: message });
  conversation.updatedAt = Date.now();
  renderHistory();

  const pending = addMessage("assistant", "", { loading: true });
  sendButton.disabled = true;
  newChatButton.disabled = true;
  input.disabled = true;
  renderHistory();

  try {
    saveConversations();
    const response = await fetch("/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, conversation_id: activeConversationId }),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.detail || "Something went wrong. Please try again.");
    }
    pending.remove();
    addMessage("assistant", data.reply);
    conversation.messages.push({ role: "assistant", content: data.reply });
    conversation.updatedAt = Date.now();
    saveConversations();
    renderHistory();
  } catch (error) {
    pending.remove();
    addMessage(
      "assistant",
      error instanceof Error ? error.message : "Unable to reach Bot-MAN. Please try again.",
      { error: true },
    );
  } finally {
    sendButton.disabled = false;
    newChatButton.disabled = false;
    input.disabled = false;
    renderHistory();
    input.focus();
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const message = input.value.trim();
  if (!message || sendButton.disabled) return;

  input.value = "";
  resizeInput();
  void sendMessage(message);
});

input.addEventListener("input", resizeInput);
input.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    form.requestSubmit();
  }
});

document.querySelectorAll("[data-prompt]").forEach((button) => {
  button.addEventListener("click", () => {
    input.value = button.dataset.prompt;
    resizeInput();
    input.focus();
  });
});

newChatButton.addEventListener("click", () => {
  activeConversationId = crypto.randomUUID();
  conversationTitle.textContent = "New conversation";
  messages.replaceChildren();
  messages.classList.remove("active");
  welcome.classList.remove("hidden");
  input.value = "";
  resizeInput();
  renderHistory();
  input.focus();
});

renderHistory();

document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    newChatButton.click();
  }
});
