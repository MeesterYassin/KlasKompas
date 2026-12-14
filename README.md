# KlasKompas – websiteprototype

Een Nederlandstalige leeromgeving voor het 3de t.e.m. 6de leerjaar. De frontend werkt als statische website en kan op GitHub Pages worden geplaatst.

## Wat zit erin?

- Startpagina en leerjaarselectie
- Mijn Leercoach met oefenreacties (geen echte AI zonder backend)
- Rekenatelier met willekeurige oefeningen en breukenstrook
- Tekenatelier met lokaal opslaan als PNG
- Taalatelier met eenvoudige woordverklaringen en voorleesfunctie
- Ontdekatelier
- Leerbibliotheek waarin PDF's/afbeeldingen lokaal worden geopend
- Klasafspraken en privacygerichte meldingen
- Mobiele navigatie en responsive layout

## Lokaal bekijken

Open `index.html` in een moderne browser. Voor browserfuncties zoals microfoon is localhost of HTTPS vereist.

## GitHub Pages

Upload `index.html`, `style.css`, `app.js` en deze README naar de root van de repository. Schakel GitHub Pages in via Settings → Pages → Deploy from a branch → `main` / root.

## Echte AI-coach (optioneel, nog niet klaar voor leerlinggebruik)

De map `backend/` bevat een startpunt voor een aparte Node.js API-proxy. GitHub Pages kan deze backend niet uitvoeren.

1. Laat de school/IT-beheerder eerst privacy, leeftijdsvoorwaarden, toestemming, gegevensverwerking, leveranciersvoorwaarden en veiligheidsmaatregelen beoordelen.
2. Host de backend op een door de school goedgekeurde HTTPS-omgeving.
3. Stel server-side environment variables in op de backendhost: `GEMINI_API_KEY`, `ALLOWED_ORIGIN`, eventueel `GEMINI_MODEL` en `PORT`.
4. Installeer dependencies in `backend/` met `npm install` en start met `npm start`.
5. Maak naast `app.js` een `config.js` met alleen de publieke API-URL:

   `window.KLAS_API_URL = "https://jouw-goedgekeurde-api.example/api/coach";`

6. Voeg in `index.html` vóór `app.js` deze regel toe: `<script src="config.js"></script>`.

**Belangrijk:** zet de Gemini API-sleutel nooit in `config.js`, HTML, JavaScript in de browser, GitHub of een publieke repository. De backend is een technische startbasis, geen volledige kindveiligheids- of GDPR-goedkeuring. Een systeemprompt alleen is geen voldoende beveiligingsmaatregel. Laat de school aanvullende moderatie, misbruikbeperking, kostenlimieten, monitoring zonder onnodige leerlinggegevens en een uitschakelmogelijkheid beoordelen en testen.

## Privacy-opmerkingen

- De demo slaat chatgesprekken niet op.
- Gekozen PDF's en afbeeldingen worden lokaal via tijdelijke browser-URL's geopend en niet naar een server geüpload.
- De backendstarter logt geen leerlingvragen, maar een echte implementatie vereist nog een formele gegevensbeschermingsevaluatie en afspraken met de leverancier.
- Spraakherkenning wordt door de browser geleverd; controleer de privacyvoorwaarden van de gebruikte browser/dienst voordat dit voor leerlingen wordt ingeschakeld.

Dit project is een prototype en geen vervanging voor goedkeuring door schooldirectie, IT-beheerder of functionaris gegevensbescherming.


## Mijn Leercoach — technische voorbereidingsversie

Deze versie is bewust AI-onafhankelijk. De browser toont de oefenmodus met vaste voorbeeldreacties. De optionele backend bevat alleen een voorbereidende API-stub: `GET /health` meldt dat AI niet verbonden is en `POST /api/coach` valideert de invoer en antwoordt met `503 COACH_NOT_CONNECTED`. Er wordt geen externe AI-provider aangeroepen.

### Veiligheidskeuzes in deze versie
- Geen API-sleutels of providerconfiguratie in de frontend of repository.
- Geen AI-provider, bestandsupload naar de backend, chatgeschiedenis, database of analytics.
- Vraagtekst wordt niet opgeslagen of in applicatielogs geschreven.
- Backend accepteert alleen leerjaren 3 t/m 6 en tekst tot 1.200 tekens; JSON-body is beperkt tot 8 KB.
- CORS is beperkt tot de exacte `ALLOWED_ORIGIN`; er is een eenvoudige snelheidslimiet.
- De oefenmodus is expliciet als oefenmodus gelabeld; foutmeldingen doen niet alsof AI heeft geantwoord.

### Backend lokaal starten (optioneel)
1. Installeer een actuele ondersteunde Node.js LTS-versie.
2. Open de map `backend` in een terminal en voer `npm install` uit.
3. Kopieer `.env.example` naar `.env` en vul `ALLOWED_ORIGIN` in met de exacte website-origin.
4. Start met `npm start`.
5. Test `GET /health` en `POST /api/coach`. De coachroute hoort voorlopig `503 COACH_NOT_CONNECTED` terug te geven.

GitHub Pages voert Node.js niet uit. De backend moet later op een afzonderlijke server worden gehost. Publiceer deze stub niet als een werkende AI-dienst. Voor inzet bij kinderen zijn vóór een echte aansluiting nog een volwassen verantwoordelijke, provider- en leeftijdsvoorwaardencontrole, DPIA/privacybeoordeling waar nodig, ouder-/schoolinformatie, veiligheidsbeleid, menselijke opvolging, misbruikbeperking en praktijktests vereist. Deze technische voorbereiding is geen juridische of veiligheidsgoedkeuring.
