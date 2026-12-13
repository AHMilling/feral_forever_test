# Hockeystyrke – app

Styrketræning til ishockey som installerbar mobil-app (PWA). To pas om ugen (Dag A og Dag B), animerede stick-figurer, muskelkort, opvarmninger og en træningslog med graf.

- **Virker offline** efter første åbning: service workeren gemmer alle filer på telefonen. Appen bruger systemets egne skrifttyper, så intet hentes udefra.
- **Data ligger kun på telefonen** (IndexedDB). Der er intet login og ingen server.
- **Backup:** Indstillinger (tandhjulet) → *Eksportér backup* giver en JSON-fil. *Importér fra fil* lægger en backup sammen med de logs, der allerede er på telefonen.

## Filer

| Fil | Indhold |
|---|---|
| `index.html` | Siden og teksten "Sådan bruger du programmet" |
| `styles.css` | Design, lys og mørk tilstand |
| `app.js` | Øvelser, figurer, muskelkort, opvarmninger, log og IndexedDB |
| `manifest.webmanifest` | Navn, ikoner og fuldskærmsvisning til hjemmeskærmen |
| `service-worker.js` | Offline-cache |
| `icons/` | App-ikoner (192, 512, maskable 512 og 180 til iPhone) |

## Prøv den på computeren

```
cd hockeystyrke
python3 -m http.server 8000
```

Åbn http://localhost:8000. Prøv offline: DevTools → Application → Service workers → *Offline*, og genindlæs.

## Når du ændrer noget

Hæv `VERSION` i `service-worker.js` (fx `hockeystyrke-v2`). Ellers bliver telefonerne ved med at vise den gamle udgave fra deres cache. Næste gang appen åbnes med net, henter den den nye udgave og viser "Ny version af appen er klar".

## Hosting

En PWA skal ligge på HTTPS for at kunne installeres og virke offline. Mappen virker som den er på GitHub Pages eller Netlify Drop; alle stier er relative, så den kan ligge i en undermappe.
