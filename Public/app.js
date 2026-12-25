// @ts-nocheck

"use strict";

const input = document.getElementById("userInput");
const sendButton = document.getElementById("sendButton");
const messages = document.getElementById("messages");
const greeting = document.getElementById("greeting");

function addMessage(text, sender) {
    const message = document.createElement("div");

    message.className = "message " + sender + "-message";
    message.textContent = text;

    messages.appendChild(message);
    messages.scrollTop = messages.scrollHeight;
}

async function sendMessage() {
    const userText = input.value.trim();

    if (!userText) return;

    addMessage(userText, "user");

    input.value = "";
    sendButton.disabled = true;
    greeting.textContent = "ALYA düşünüyor...";

    try {
        const response = await fetch("/api/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                message: userText
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Sunucu hatası");
        }

        addMessage(
            data.reply || "Henüz bir cevap alamadım.",
            "ai"
        );

        greeting.textContent = "Seni dinliyorum.";

    } catch (error) {
        console.error("ALYA hata:", error);

        addMessage(
            "Bağlantı kurulamadı. Lütfen tekrar dene.",
            "ai"
        );

        greeting.textContent = "Bağlantı bekleniyor.";

    } finally {
        sendButton.disabled = false;
        input.focus();
    }
}

sendButton.addEventListener("click", sendMessage);

input.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        sendMessage();
    }
});
