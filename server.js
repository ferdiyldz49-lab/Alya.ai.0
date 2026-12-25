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
    app: "ALYA AI 0.2"
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`ALYA AI running on port ${PORT}`);
});
