# PoE2 gear-planner: zo zet je de app online

De app werkt meteen op je eigen apparaat. Voor synchroniseren tussen pc en telefoon, en om elkaars characters te bekijken, koppel je hem één keer aan Firebase (gratis) en zet je hem online via GitHub Pages (gratis).

Reken op ongeveer 15 minuten.

## Wat zit er in de map

| Bestand | Wat het is |
|---|---|
| `index.html` | De app zelf |
| `firebase-config.js` | Hier plak je je Firebase-gegevens (stap 3) |
| `firestore.rules` | De beveiligingsregels voor de database (stap 4) |
| `gems.js` | De lijst met alle PoE2-gems |
| `manifest.webmanifest`, `sw.js`, `icon-192.png`, `icon-512.png` | Zorgen dat je de app kunt installeren en offline kunt openen |

## Stap 1: Firebase-project aanmaken

1. Ga naar <https://console.firebase.google.com> en log in met je Google-account.
2. Klik **Project toevoegen**, geef het een naam (bijvoorbeeld `poe2-gear`) en klik door. Google Analytics mag uit.

## Stap 2: Google-login en database aanzetten

1. Links in het menu: **Build → Authentication → Aan de slag**.
   Kies bij Sign-in method **Google**, zet hem aan, kies je e-mailadres als support-adres en klik **Opslaan**.
2. Links: **Build → Firestore Database → Database maken**.
   Kies een locatie in Europa (bijvoorbeeld `eur3` of `europe-west`) en **productiemodus**.

## Stap 3: De app koppelen

1. Klik op het tandwiel naast "Projectoverzicht" → **Projectinstellingen**.
2. Onder "Je apps" klik je op het **web-icoon `</>`**. Geef de app een naam en klik **App registreren**. Firebase Hosting hoef je niet aan te vinken.
3. Je ziet nu een blok `const firebaseConfig = { ... }`. Kopieer daaruit de waarden van `apiKey`, `authDomain`, `projectId` en `appId`.
4. Open `firebase-config.js` en vervang de vier keer `VUL_IN` door die waarden.

De `apiKey` is geen geheim wachtwoord. Hij mag in de app staan; de beveiliging zit in de regels van stap 4.

## Stap 4: Beveiligingsregels plakken

1. Ga naar **Firestore Database → Regels**.
2. Vervang alles door de inhoud van `firestore.rules` en klik **Publiceren**.

Deze regels zorgen ervoor dat:
- iedereen alleen zijn eigen characters en doelbuilds kan aanpassen of verwijderen;
- doelbuilds door iedereen die is ingelogd gelezen kunnen worden (zodat ook characters van anderen met een eigen build goed worden weergegeven);
- je characters van anderen alleen kunt bekijken als ze op "Zichtbaar voor andere spelers" staan;
- je zonder inloggen niets kunt lezen of schrijven.

## Stap 5: Online zetten met GitHub Pages

1. Maak een gratis account op <https://github.com> (als je die nog niet hebt).
2. Klik **New repository**, noem hem bijvoorbeeld `poe2-gear`, zet hem op **Public** en klik **Create repository**.
3. Klik **uploading an existing file** en sleep alle bestanden uit deze map erin (dus niet de map zelf). Klik **Commit changes**.
4. Ga naar **Settings → Pages**. Kies bij Branch **main** en map **/ (root)** en klik **Save**.
5. Na ongeveer een minuut staat je app op `https://JOUWNAAM.github.io/poe2-gear/`.

## Stap 6: Het adres toestaan in Firebase

Firebase laat alleen inloggen vanaf adressen die jij toestaat.

1. Firebase → **Authentication → Settings → Authorized domains → Add domain**.
2. Vul `JOUWNAAM.github.io` in (zonder `https://` en zonder `/poe2-gear`).

## Stap 7: Installeren als app

- **Android:** open het adres in Chrome, tik op ⋮ → **App installeren** (of "Toevoegen aan startscherm").
- **iPhone:** open het in Safari, tik op Delen → **Zet op beginscherm**.
- **Pc:** open het in Chrome of Edge en klik op het installeer-icoon rechts in de adresbalk.

Log daarna in met **Inloggen met Google**. Characters die je al op dat apparaat had, gaan vanzelf mee naar je account.

## Anderen laten meedoen

Stuur ze gewoon het adres. Ze loggen in met hun eigen Google-account en zien alleen hun eigen characters, plus de characters die anderen op "zichtbaar" hebben gezet (tab **Van anderen**). Wil je een character privé houden, zet dan het vinkje "Zichtbaar voor andere spelers" uit.

Let op: andere spelers zien je **spelernaam** (bovenin aan te passen) en je zichtbare characters, niet je e-mailadres.

## Importeren uit Path of Building

1. Importeer je character in Path of Building (PoE2) via je account.
2. Klik in PoB op **Import/Export Build → Export** en kopieer de code.
3. Open in de app **Importeer uit Path of Building**, plak de code en klik **Importeren**.

De app vult je level, stats (life, Spirit, attributes, resistances) en je gear per slot in. Controleer de waarden even met je character-scherm in de game.

## Doelbuilds importeren (Maxroll, Mobalytics)

1. Ga in de app naar **Doelbuilds** en vul een naam en de link naar de guide in.
2. Plak de Path of Building-code van de guide:
   - **Mobalytics:** onderaan de build bij "Path of Building Code" → **Copy Code**.
   - **Maxroll:** in de build-planner via de exportknop naar Path of Building.
3. Klik **Build importeren**. Pas daarna in "Build bewerken" alles aan (doelen, route, gear per slot, gems) en klik **Gebruik voor huidig character**.

## Prijscheck aanzetten (Cloudflare Worker)

De app mag de trade-site niet rechtstreeks uitlezen. Daarvoor staat er een klein tussenstation klaar in `worker/price-proxy.js`. Zonder Worker werkt de rest van de app gewoon.

Let op: de Worker gebruikt de trade-API van de site zelf, en die hoort niet bij de officieel ondersteunde API van GGG. Volgens hun [developer docs](https://www.pathofexile.com/developer/docs) valt dat buiten de voorwaarden. De app zoekt daarom alleen als je op een knop drukt, met tussenpozen.

1. Maak een account op <https://dash.cloudflare.com/sign-up>.
2. Ga naar **Workers & Pages → Create application → Create Worker** en klik **Deploy**.
3. Open de code van de Worker in het dashboard, vervang alles door de inhoud van `worker/price-proxy.js` en deploy opnieuw.
4. Kopieer de URL die eindigt op `workers.dev`.
5. Open in de app bij **Gear per slot** het blok **Prijscheck**, plak de URL en klik **Test verbinding**.

De URL in de app geldt alleen voor dat apparaat. Voor alle spelers tegelijk: zet hem in `index.html` bij `PRICE_URL` en verhoog `CACHE` in `sw.js`.

## De app later bijwerken

Krijg je een nieuwe versie van de bestanden, upload ze dan opnieuw in je GitHub-repository (**Add file → Upload files**, bestaande bestanden worden overschreven). **Let op:** overschrijf `firebase-config.js` niet met een lege versie, anders moet je je gegevens opnieuw invullen. Staat er in een update een nieuwe `firestore.rules`, plak die dan ook opnieuw in Firebase (stap 4).

Iedereen krijgt de nieuwe versie vanzelf de volgende keer dat de app online wordt geopend. De data in Firebase blijft gewoon staan.

## Kosten

Firebase (Spark-abonnement) en GitHub Pages zijn gratis. De gratis limieten van Firestore zijn ruim voldoende voor een vriendengroep of guild.

## Spelers toelaten (goedkeuring)
- Alleen jij (beheerder, ID in `firebase-config.js` en `firestore.rules`) kunt spelers accepteren.
- Een nieuwe speler logt in met Google en ziet "Wacht op goedkeuring". De app werkt dan alleen lokaal.
- Jij ziet bovenin het tabblad **Spelers (1)**. Daar kies je **Accepteren** of **Weigeren**. Ook kun je daar iemand de toegang weer afnemen.
- Na het accepteren gaat het synchroniseren bij die speler vanzelf aan, zonder opnieuw in te loggen.
