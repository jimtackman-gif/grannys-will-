# Granny's Will – iPhone-app

Färdigt Xcode-projekt (Capacitor 8). Spelet ligger inbakat i appen och fungerar helt offline, även typsnitten.

## Vad appen har utöver webbspelet
- **Vibrationer (haptics)**: man känner slag, sparkar, mynt och vinster i handen.
- **Notiser**: när man stänger appen kommer en påminnelse efter 4 timmar och sedan kl. 18:30 de följande tre kvällarna, till exempel ”🚪 Cousin Roger is at Granny's door!”. Notiserna försvinner när man öppnar appen. Tillstånd frågas först efter 90 sekunders spel.
- Låst i stående läge, anpassad för notch och Dynamic Island, egen ikon och startskärm.
- Ingen data samlas in och det finns ingen reklam eller inloggning.

Detta minskar risken för avslag enligt Apples regel 4.2 (”bara en webbsida i en app”).

## Det här behöver du
- En **Mac** med **Xcode** (gratis i App Store).
- **Node.js 24 eller nyare** (nodejs.org, LTS-versionen).
- Ditt Apple Developer-konto.

## Steg för steg

1. Packa upp mappen på din Mac. Öppna **Terminal** i mappen och kör:
   ```
   npm install
   npx cap sync ios
   npx cap open ios
   ```
   Xcode öppnas med projektet.

2. **Byt bundle-id.** Öppna `capacitor.config.json` och ändra `com.yourname.grannyswill` till något eget, till exempel `com.dittnamn.grannyswill`. Kör sedan `npx cap sync ios` igen. I Xcode väljer du **App** → **Signing & Capabilities** och sätter samma Bundle Identifier.

3. **Signering.** Under *Signing & Capabilities* bockar du i **Automatically manage signing** och väljer ditt **Team**.

4. **Testa på din iPhone.** Koppla in telefonen, välj den högst upp i Xcode och tryck ▶. Första gången godkänner du utvecklaren på telefonen under *Inställningar → Allmänt → VPN och enhetshantering*.

5. **Skapa appen i App Store Connect** (appstoreconnect.apple.com → Appar → +):
   - Namn: **Granny's Will**
   - Undertext: **Smash the greedy relatives**
   - Samma bundle-id som ovan.

6. **Ladda upp.** I Xcode väljer du *Any iOS Device* som mål och sedan **Product → Archive**. När arkivet är klart trycker du **Distribute App → App Store Connect → Upload**.

7. **TestFlight (rekommenderas).** Bygget dyker upp efter 10–30 minuter. Lägg till dig själv och några vänner som testare.

8. **Fyll i butikssidan:**
   - Skärmbilder: `screenshot-1…5.png` (1320×2868, passar 6,9-tumsplatsen).
   - Kategori: Games → Casual (sekundär: Simulation).
   - Åldersgräns: svara ”Infrequent/Mild Cartoon or Fantasy Violence” och ”Infrequent/Mild Mature/Suggestive Themes” (blöjor och fula ord). Det brukar ge **12+**.
   - App Privacy: **Data Not Collected**.
   - Pris: välj under *Pricing and Availability*.
   - Tryck **Submit for Review**. Granskningen tar oftast 1–3 dagar.

## Uppdatera spelet senare
Byt ut `www/index.html` och kör `npx cap sync ios`. Öka sedan *Version/Build* i Xcode och arkivera igen.

## Om något krånglar
- *”No such module Capacitor”* eller paketfel: kör `npm install` och sedan `npx cap sync ios`. Välj därefter *File → Packages → Reset Package Caches* i Xcode.
- *Signeringsfel*: kontrollera att bundle-id:t är unikt och att rätt Team är valt.

---

# Utan Mac: bygg med Codemagic (allt sker i webbläsaren)

Codemagic bygger appen på deras Mac i molnet och skickar den direkt till TestFlight. Filen `codemagic.yaml` finns redan med.

### 1. Lägg upp projektet på GitHub
1. Skapa ett gratiskonto på github.com.
2. Välj **New repository**, ge det namnet `grannys-will`, välj **Private** och tryck **Create**.
3. Klicka **uploading an existing file** och dra in **allt innehåll** i den här mappen (inte själva mappen). Tryck **Commit changes**.

### 2. Välj bundle-id
Hitta på ett unikt id, till exempel `com.dittnamn.grannyswill`. Byt ut `com.yourname.grannyswill` på **två ställen** i `codemagic.yaml` (de är markerade med `<-- CHANGE`). Det går att redigera direkt på GitHub med pennikonen.

### 3. Hos Apple (developer.apple.com → Certificates, IDs & Profiles)
1. **Identifiers → +** → App IDs → App. Ange bundle-id:t ovan och beskrivningen *Granny's Will*. Tryck **Register**.
2. **App Store Connect → Appar → +** → Ny app. Namn: *Granny's Will*. Välj bundle-id:t du nyss skapade.
3. **App Store Connect → Användare och åtkomst → Integrationer → App Store Connect API → +**. Namn: *Codemagic*, åtkomst: **App Manager**.
4. Ladda ner **.p8-filen**. Det går bara en gång, så spara den. Anteckna **Issuer ID** och **Key ID**.

### 4. Hos Codemagic (codemagic.io)
1. Logga in med ditt GitHub-konto.
2. **Team settings → Team integrations → Developer Portal → Connect**.
   - Namnet måste vara exakt **GrannysWill**.
   - Fyll i Issuer ID och Key ID och ladda upp .p8-filen.
3. **Team settings → codemagic.yaml settings → Code signing identities**:
   - Fliken **iOS certificates**: tryck **Generate certificate**, välj typ *Apple Distribution* och nyckeln *GrannysWill*.
4. Tillbaka hos Apple: **Profiles → +** → *App Store Connect*. Välj ditt App ID och certifikatet Codemagic just skapade. Ge profilen namnet *Granny's Will AppStore* och tryck **Generate**.
5. Hos Codemagic, fliken **iOS provisioning profiles**: tryck **Fetch profiles** och välj profilen.
6. **Add application** → GitHub → `grannys-will`. Codemagic hittar `codemagic.yaml` själv.
7. Tryck **Start new build** och välj workflow **ios-release**.

Bygget tar ungefär 15–25 minuter. Därefter dyker appen upp i **TestFlight** och kan installeras på din iPhone via appen TestFlight. Fortsätt sedan med steg 8 ovan (butikssidan och Submit for Review).

**Nytt bygge senare:** byt `www/index.html` på GitHub och tryck *Start new build* igen. Byggnumret räknas upp automatiskt.
