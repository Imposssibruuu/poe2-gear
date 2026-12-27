# PoE2 gear-planner — context voor Claude

Eigen Path of Exile 2 gear-planner van de eigenaar (Nederlandstalig, schrijft kort en informeel).
Live: https://imposssibruuu.github.io/poe2-gear/ (GitHub Pages, deploy ±1 min na push naar main).

## Techniek
- Eén bestand: `index.html` (HTML + CSS + JS, geen build-stap). `sw.js` = service worker: verhoog `CACHE` (poe2gp-vNN) bij elke release.
- Firebase-project `poe2-gear`: Google-login + Firestore (`chars/{id}` met owner, public, data). Spark-abonnement (gratis).
- Indeling: 5 schermen (Character, Gear, Gems, Verkoop, Builds) met subtabs, op telefoon een vaste balk onderin. `VIEWS`/`BLOCKS`/`MERGE` bepalen welk blok waar staat, `go(scherm, sub)` wisselt (hash + terugknop), `showView` tekent. Nieuw onderdeel = nieuw blok in een subtab, niet onder elkaar zetten.
- Opslaan: `persist(c)` → localStorage + debounced Firestore-write. Events via één `onChange` (input/change) en één click-handler.
- Lokaal testen: `python3 -m http.server 8765` + playwright/chrome, klik `#emptyBlank` of laad een build in. Firebase werkt lokaal niet; dat is oké.
- `worker/price-proxy.js`: Cloudflare Worker (POST /search en /exchange naar de PoE2 trade-API, 10 min cache, CORS alleen voor de planner). Nog niet gedeployed/gekoppeld.

## Wat de app kan
Characters (leeg, of nieuw uit een ingeladen build; PoB-import; Titan staat als opgeslagen build in de lijst; een build inladen wijzigt nooit vanzelf een bestaand character), stats + "Wat mis je nog", gear per slot met doel en trade-links,
flasks & charms (tips uit Ulf's build), gems + kooplijst supports, doelbuilds + build-editor (incl. flasks/charms), build inladen via PoB-code (hoofdbron, `pobRead`/`pobToBuild`) of .build-bestand (Mobalytics "Download Build File"), lijst "Gear uit je build" met prijs/alternatief/stats opvangen (`bgCompute`), build-route,
verkooplijst & notities per character, characters van anderen bekijken/kopiëren, admin-spelerslijst, back-up.

## Roadmap (prioriteit van de eigenaar)
1. Prijscheck in de app (via de Cloudflare Worker; eigenaar maakt zelf het Cloudflare-account en geeft de workers.dev-URL)
2. Budget-modus (div invullen → goedkoopste upgrades per slot)
3. Upgrade-score per slot (winst per div)
4. Later: atlas/farm-tracker, automatische character-import uit het PoE-account

## Spelregels
- Nooit iets kopen of verkopen zonder expliciete bevestiging van item en prijs.
- Verkopen tegen gemiddelde prijs, nooit onder 1 exalted.
- Nooit wachtwoorden typen.
