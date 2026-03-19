import { API_GATEWAY_URL, LOCAL_MOCK_URL, USE_LOCAL_MOCK } from "./config.js";

const ACTIVE_API_URL = USE_LOCAL_MOCK ? LOCAL_MOCK_URL : API_GATEWAY_URL;

const messageInput = document.getElementById("messageInput");
const sendButton = document.getElementById("sendButton");
const responseOutput = document.getElementById("responseOutput");
const environmentStatus = document.getElementById("environmentStatus");

const environmentLabel = USE_LOCAL_MOCK ? "Local Mock" : "Deployed API";
environmentStatus.textContent = `Environment: ${environmentLabel} (${ACTIVE_API_URL})`;

const setLoadingState = (isLoading) => {
  sendButton.disabled = isLoading;
  sendButton.textContent = isLoading ? "Sending..." : "Send";
};

const setResponse = (text) => {
  responseOutput.textContent = text;
};

const sendMessage = async () => {
  const message = messageInput.value.trim();

  if (!message) {
    setResponse("Please enter a message before sending.");
    return;
  }

  if (!USE_LOCAL_MOCK && ACTIVE_API_URL.includes("YOUR_API_GATEWAY_URL_HERE")) {
    setResponse("Set API_GATEWAY_URL in frontend/config.js or enable USE_LOCAL_MOCK.");
    return;
  }

  setLoadingState(true);
  setResponse("Waiting for AI response...");

  try {
    const response = await fetch(ACTIVE_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ message })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data?.error || "Request failed.");
    }

    setResponse(data?.reply || "No reply returned from API.");
  } catch (error) {
    setResponse(`Error: ${error.message}`);
  } finally {
    setLoadingState(false);
  }
};

sendButton.addEventListener("click", sendMessage);

messageInput.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
    sendMessage();
  }
});
