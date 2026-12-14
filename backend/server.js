// KlasKompas coach API — veilige voorbereidende stub.
// Er is bewust GEEN AI-provider, API-sleutel, opslag of gesprekslogging aangesloten.
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

const app = express();
const PORT = Number(process.env.PORT || 8787);
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN;

if (!ALLOWED_ORIGIN) {
  console.error("Configureer ALLOWED_ORIGIN voordat je deze API start.");
  process.exit(1);
}

app.disable("x-powered-by");
// Alleen de ingestelde website-origin krijgt browsertoegang.
app.use(cors({
  origin(origin, callback) {
    if (!origin || origin === ALLOWED_ORIGIN) return callback(null, origin || false);
    return callback(new Error("Origin not allowed"));
  },
  methods: ["GET", "POST"],
  allowedHeaders: ["Content-Type"],
  maxAge: 600
}));
app.use(helmet());
app.use(express.json({ limit: "8kb", strict: true }));
app.use(rateLimit({ windowMs: 60_000, limit: 10, standardHeaders: "draft-7", legacyHeaders: false }));

app.get("/health", (_req, res) => res.status(200).json({ ok: true, mode: "voorbereiding", aiConnected: false }));

app.post("/api/coach", (req, res) => {
  const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
  const grade = String(req.body?.grade ?? "");
  if (!message || message.length > 1200 || !["3", "4", "5", "6"].includes(grade)) {
    return res.status(400).json({ error: "Ongeldige vraag. Controleer je tekst en leerjaar." });
  }

  // Belangrijk: vraagtekst wordt niet opgeslagen, gelogd, doorgestuurd of teruggestuurd.
  // Een volwassen beheerder moet later eerst provider-, privacy- en veiligheidskeuzes goedkeuren.
  return res.status(503).json({
    code: "COACH_NOT_CONNECTED",
    error: "De echte leercoach is nog niet aangesloten. Je kunt voorlopig de oefenmodus gebruiken."
  });
});

// Geef geen stacktraces of technische details terug aan de browser.
app.use((err, _req, res, _next) => {
  if (err?.type === "entity.too.large") return res.status(413).json({ error: "Je verzoek is te groot." });
  return res.status(400).json({ error: "Het verzoek kon niet worden verwerkt." });
});

app.listen(PORT, () => console.log(`KlasKompas voorbereidende API actief op poort ${PORT}. AI is niet aangesloten.`));
