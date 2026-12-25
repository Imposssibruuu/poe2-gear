# PoE2 gear-planner — context voor Claude

Eigen Path of Exile 2 gear-planner van de eigenaar (Nederlandstalig, schrijft kort en informeel).
Live: https://imposssibruuu.github.io/poe2-gear/ (GitHub Pages, deploy ±1 min na push naar main).

## Techniek
- Eén bestand: `index.html` (HTML + CSS + JS, geen build-stap). `sw.js` = service worker: verhoog `CACHE` (poe2gp-vNN) bij elke release.
- Firebase-project `poe2-gear`: Google-login + Firestore (`chars/{id}` met owner, public, data). Spark-abonnement (gratis).
- Opslaan: `persist(c)` → localStorage + debounced Firestore-write. Events via één `onChange` (input/change) en één click-handler.
- Lokaal testen: `python3 -m http.server 8765` + playwright/chrome, klik `#emptyTpl` voor het Titan-sjabloon. Firebase werkt lokaal niet; dat is oké.
- `worker/price-proxy.js`: Cloudflare Worker (POST /search en /exchange naar de PoE2 trade-API, 10 min cache, CORS alleen voor de planner). Nog niet gedeployed.
- Prijscheck in de app: `PRICE_URL` in `index.html` (voor iedereen, nu leeg) of het veld `#pcUrl` (per apparaat). Zonder URL zijn de prijsknoppen verborgen. `setPrice(key,q,league)` koppelt een zoekopdracht aan een `priceBox(key)`; aanvragen gaan één voor één via `priceCall`.

## Wat de app kan
Characters (leeg of sjabloon Titan Sunder Slammer, PoB-import), stats + "Wat mis je nog", gear per slot met doel en trade-links,
flasks & charms (tips uit Ulf's build), gems + kooplijst supports, doelbuilds + build-editor (incl. flasks/charms), build-route,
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
