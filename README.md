# AI Trends Scout

Eine kleine Web-App, die kuratierte Trenddaten lädt und mit einer heuristischen KI-Zusammenfassung darstellt. Suche nach Themen, filtere nach Zeitraum und erhalte eine kompakte Übersicht der wichtigsten Highlights.

## Entwicklung & Nutzung

1. Abhängigkeiten sind nicht erforderlich – die App besteht aus statischen Dateien.
2. Starte einen lokalen Server, z. B. mit Node.js:
   ```bash
   npx serve public
   ```
   oder mit Python:
   ```bash
   python -m http.server --directory public 8000
   ```
3. Öffne deinen Browser unter `http://localhost:3000` (oder dem angegebenen Port), um die Anwendung zu testen.

Die Trenddaten befinden sich in `public/data/trends.json` und können beliebig erweitert oder an eine echte API angebunden werden.
