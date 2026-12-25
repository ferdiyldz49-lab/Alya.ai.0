
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "100kb" }));
app.use(express.static(__dirname));

app.get("/api/health", (_req, res) => {
    res.json({
        status: "ok",
        app: "ALYA AI 0.2",
        aiConfigured: Boolean(process.env.GROQ_API_KEY)
    });
});

app.post("/api/chat", async (req, res) => {
    try {
        const apiKey = process.env.GROQ_API_KEY;

        if (!apiKey) {
            return res.status(500).json({
                error: "Yapay zekâ API anahtarı henüz eklenmedi."
            });
        }

        const userMessage = req.body?.message;

        if (
            typeof userMessage !== "string" ||
            !userMessage.trim()
        ) {
            return res.status(400).json({
                error: "Lütfen bir mesaj yaz."
            });
        }

        const response = await fetch(
            "https://api.groq.com/openai/v1/chat/completions",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${apiKey}`
                },
                body: JSON.stringify({
                    model: "openai/gpt-oss-20b",
                    messages: [
                        {
                            role: "system",
                            content:
                                "Sen ALYA'sın. Türkçe konuşan, samimi, " +
                                "akıllı, dürüst ve yardımcı bir kişisel " +
                                "yapay zekâ asistanısın. Kullanıcıya " +
                                "gerektiğinde Ferdi diye hitap edebilirsin. " +
                                "Cevapların açık, doğal ve anlaşılır olsun."
                        },
                        {
                            role: "user",
                            content: userMessage.trim()
                        }
                    ],
                    max_completion_tokens: 1000,
                    temperature: 0.7
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            console.error("Groq API hatası:", data);

            return res.status(response.status).json({
                error:
                    data.error?.message ||
                    "Yapay zekâ servisi cevap veremedi."
            });
        }

        const reply = data.choices?.[0]?.message?.content;

        if (!reply) {
            throw new Error("Boş cevap alındı.");
        }

        res.json({ reply });

    } catch (error) {
        console.error("ALYA chat hatası:", error);

        res.status(500).json({
            error: "ALYA şu anda cevap veremiyor."
        });
    }
});

app.listen(PORT, "0.0.0.0", () => {
    console.log(`ALYA AI running on port ${PORT}`);
});
