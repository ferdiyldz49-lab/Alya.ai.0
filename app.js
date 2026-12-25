
"use strict";

// ALYA AI 0.2

const input = document.getElementById("userInput");
const sendButton = document.getElementById("sendButton");
const messages = document.getElementById("messages");
const greeting = document.getElementById("greeting");

const attachButton = document.getElementById("attachButton");
const fileInput = document.getElementById("fileInput");
const cameraButton = document.getElementById("cameraButton");
const cameraInput = document.getElementById("cameraInput");
const voiceButton = document.getElementById("voiceButton");

// MESAJ GÖSTERME

function addMessage(text, sender) {
    const message = document.createElement("div");

    message.className = "message " + sender + "-message";
    message.textContent = text;

    messages.appendChild(message);
    messages.scrollTop = messages.scrollHeight;
}

// MESAJ GÖNDERME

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

// DOSYA EKLEME

attachButton.addEventListener("click", function() {
    fileInput.click();
});

fileInput.addEventListener("change", function() {
    const file = fileInput.files[0];

    if (!file) return;

    addMessage(
        "📎 Seçilen dosya: " + file.name,
        "user"
    );

    greeting.textContent =
        "Dosyan seçildi. İçeriğini analiz etme özelliğini ayrıca bağlayacağız.";

    fileInput.value = "";
});

// KAMERA

cameraButton.addEventListener("click", function() {
    cameraInput.click();
});

cameraInput.addEventListener("change", function() {
    const photo = cameraInput.files[0];

    if (!photo) return;

    addMessage(
        "📷 Fotoğraf seçildi: " + photo.name,
        "user"
    );

    greeting.textContent =
        "Fotoğraf alındı. Görsel analizini ayrıca bağlayacağız.";

    cameraInput.value = "";
});

// SESLİ YAZMA

const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

let recognition = null;

if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.lang = "tr-TR";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = function() {
        voiceButton.textContent = "🔴";
        greeting.textContent = "Seni dinliyorum...";
    };

    recognition.onresult = function(event) {
        const spokenText =
            event.results[0][0].transcript;

        input.value = (
            input.value + " " + spokenText
        ).trim();

        input.focus();
        greeting.textContent = "Konuşman yazıya dönüştürüldü.";
    };

    recognition.onerror = function(event) {
        console.error("Ses tanıma hatası:", event.error);
        greeting.textContent = "Ses algılanamadı. Tekrar deneyebilirsin.";
    };

    recognition.onend = function() {
        voiceButton.textContent = "🎙";
    };

    voiceButton.addEventListener("click", function() {
        try {
            recognition.start();
        } catch (error) {
            console.log("Ses tanıma zaten çalışıyor.");
        }
    });

} else {
    voiceButton.addEventListener("click", function() {
        greeting.textContent =
            "Bu tarayıcı sesli yazmayı desteklemiyor. Chrome ile deneyebilirsin.";
    });
}

// GÖNDER BUTONU

sendButton.addEventListener("click", sendMessage);

// ENTER İLE GÖNDERME

input.addEventListener("keydown", function(event) {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
});
