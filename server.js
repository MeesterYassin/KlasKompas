// KlasKompas secure API proxy starter. Do not deploy for pupils before school/privacy approval.
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

const app = express();
const PORT = process.env.PORT || 8787;
const ORIGIN = process.env.ALLOWED_ORIGIN;
const API_KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

if (!ORIGIN || !API_KEY) {
  console.error("Set ALLOWED_ORIGIN and GEMINI_API_KEY in the server environment.");
  process.exit(1);
}

app.disable("x-powered-by");
app.use(helmet());
app.use(cors({ origin: ORIGIN, methods: ["POST", "GET"], allowedHeaders: ["Content-Type"] }));
app.use(express.json({ limit: "12kb" }));
app.use(rateLimit({ windowMs: 60_000, limit: 12, standardHeaders: "draft-7", legacyHeaders: false }));

const SYSTEM_RULES = `Je bent Mijn Leercoach in KlasKompas, voor leerlingen van 8 tot 12 jaar.
Gebruik eenvoudig, vriendelijk en leeftijdsgeschikt Nederlands.
Help met schoolvakken. Geef eerst een kleine hint of stel een denkstap voor; geef niet meteen een volledig huiswerkantwoord.
Leg moeilijke zaken op in kleine stappen uit en controleer wat de leerling al begrijpt.
Vraag nooit om volledige naam, adres, wachtwoord, telefoonnummer, schoolnaam of andere privégegevens.
Vraag ook niet om zulke gegevens te delen. Houd gesprekken bij het leren.
Bij gevaar, pesten, verdriet of een onveilige situatie: moedig de leerling aan meteen met een vertrouwde volwassene/leerkracht te praten.
Geef geen instructies voor gevaarlijke, illegale of schadelijke activiteiten.`;

app.get("/health", (_req, res) => res.json({ ok: true }));

app.post("/api/coach", async (req, res) => {
  const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
  const grade = String(req.body?.grade || "3");
  if (!message || message.length > 1200 || !["3", "4", "5", "6"].includes(grade)) {
    return res.status(400).json({ error: "Ongeldige vraag." });
  }

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(MODEL)}:generateContent?key=${encodeURIComponent(API_KEY)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_RULES }] },
        contents: [{ role: "user", parts: [{ text: `Leerjaar: ${grade}. Vraag: ${message}` }] }],
        generationConfig: { temperature: 0.45, maxOutputTokens: 450 }
      })
    });
    if (!response.ok) {
      // Do not log request content or provider response, which may contain pupil text.
      return res.status(502).json({ error: "De leercoach is tijdelijk niet beschikbaar." });
    }
    const data = await response.json();
    const reply = data?.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("").trim();
    if (!reply) return res.status(502).json({ error: "Er kwam geen antwoord terug." });
    return res.json({ reply });
  } catch {
    return res.status(502).json({ error: "De leercoach is tijdelijk niet beschikbaar." });
  }
});

app.listen(PORT, () => console.log(`KlasKompas API listening on ${PORT}`));
