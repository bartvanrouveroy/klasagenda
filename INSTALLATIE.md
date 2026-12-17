# Klasagenda – installatie (gratis, ± 5 minuten)

De app zelf staat gratis op GitHub Pages. De gegevens (agenda, reacties, handtekeningen) worden gratis bewaard in een **Google Spreadsheet van de leraar**. Er is geen abonnement nodig.

## 1. Spreadsheet en script aanmaken (leraar)
1. Ga naar [sheets.new](https://sheets.new) en noem het bestand bijvoorbeeld `Klasagenda 2e leerjaar`.
2. Kies **Extensies → Apps Script**.
3. Wis de bestaande code en plak de volledige inhoud van `Code.gs`.
4. Pas bovenaan aan:
   - `LERAAR_PIN`: de geheime pincode om de agenda in te vullen.
   - `OUDER_CODE`: een code voor de ouderlink, bv. `tuimelaar2b`.
5. Klik op **Opslaan**.
   Krijg je later de fout *getSheetByName*? Dan is het script niet aan de spreadsheet gekoppeld. Vul dan bij `SHEET_ID` het ID van de spreadsheet in. Dat is het lange stuk in de URL tussen `/d/` en `/edit`.

## 2. Publiceren als web-app
1. Kies **Implementeren → Nieuwe implementatie**. Klik op het tandwiel en kies **Web-app**.
2. Kies bij *Uitvoeren als* **Ik** en bij *Wie heeft toegang* **Iedereen**.
3. Klik op **Implementeren** en geef toestemming met je Google-account. Kies daarbij *Geavanceerd → Ga naar … (onveilig)*. Dat is normaal voor een eigen script.
4. Kopieer de **web-app-URL** (eindigt op `/exec`).

## 3. Verbinden
Er zijn twee manieren:
- **Eenvoudig:** open de Klasagenda, meld je aan als leraar en ga naar **Instellingen → Verbinding**. Plak daar de URL en klik op **Verbinden**.
- **Vast:** vul de URL in bij `CONFIG.API` bovenaan `index.html`. Zo is de deellink korter.

Meld je daarna aan met je pincode. Vul onder **Instellingen** de namen van je leerlingen in (één per lijn) en kies de vakken van je klas.

## 4. Delen met de ouders
Bij **Instellingen → Delen met ouders** vind je de link en een QR-code. Die stuur je naar de ouders, bijvoorbeeld via mail, Smartschool of een briefje in de boekentas.
Ouders hoeven geen account te maken. Ze kunnen:
- de agenda lezen;
- vragen stellen per agendapunt of algemeen; de leraar antwoordt en iedereen ziet de vragen en antwoorden;
- na het koppelen met de **code van hun kind** elke dag digitaal ondertekenen ("gezien").

**Code per kind:** na het opslaan van de leerlingenlijst krijgt elk kind een eigen code. Onder Instellingen → Leerlingen kopieer je per kind een persoonlijke link, of met één knop alle codes en links. Mama, papa en anderen mogen dezelfde code gebruiken en tekenen elk apart.

## Goed om te weten
- **Privacy:** vragen en antwoorden zijn zichtbaar voor alle ouders met de link. Handtekeningen ziet alleen de leraar. Ouders zien enkel de handtekeningen van hun eigen kind, niet die van anderen, ook het aantal niet.
- **Leerlingenlijst:** alleen de leraar ziet ze. In het weekoverzicht zie je per kind en per dag ✓ (getekend) of ✗ (nog niet). Elke dag toont ook wie nog moet tekenen.
- **Termijn:** ondertekenen (ouders) en aftekenen (leraar) kan vanaf de dag ervoor (Belgische tijd), en ook later nog voor voorbije dagen. Verder vooruit kan niet. Bij elke handtekening staan de datum en het uur.
- De pincode en de oudercode staan enkel in het script, niet op GitHub. Na het aanmelden ziet de leraar de ouderlink met de juiste klascode onder Instellingen.
- De pincode en de oudercode wijzigen doe je in het script. Na een wijziging kies je **Implementeren → Implementaties beheren → bewerken → Nieuwe versie**.
- Google Apps Script is gratis. Voor één klas blijf je ruim onder de gratis limieten.
- Een back-up maken: kies in Google Sheets **Bestand → Downloaden**.

## Bijwerken
- Met de knop **Vernieuwen** bovenaan haal je meteen de nieuwste agenda op: nieuwe items, reacties en handtekeningen.
- Is er een nieuwe versie van de app online, dan verschijnt de balk **"Er is een nieuwe versie"** met de knop **Nu bijwerken**. De app kijkt dit ook zelf na bij het openen.
- Bij een update vervang je alleen `index.html` op GitHub. De gegevens in de Google Sheet blijven gewoon staan. Verhoog dan ook `VERSIE` bovenaan het script, zodat de app de update opmerkt.
