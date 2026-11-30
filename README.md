# Step by Step 👣

Inglise keele õppemäng täiskasvanud algajale (tase A1–A2). Selgitused on eesti keeles ja kõiki ingliskeelseid sõnu ning lauseid saab kuulata.

**Mängi:** _(lisa siia GitHub Pagesi link pärast esimest avaldamist)_

---

## 🔒 Privaatsus ja turvalisus lühidalt

| Küsimus | Vastus |
| --- | --- |
| Kas pean konto looma või sisse logima? | **Ei.** |
| Kas mäng kogub minu andmeid? | **Ei.** Isikuandmeid ei küsita ega salvestata. |
| Kuhu salvestub minu edenemine? | Ainult **sinu enda brauserisse** (`localStorage`). See ei lahku sinu seadmest. |
| Kas kasutatakse küpsiseid, reklaame või jälgimist (analytics)? | **Ei.** |
| Kas mäng saadab midagi internetti? | **Ei.** Lehe turvapäis (CSP) keelab andmete saatmise täielikult. |
| Kuidas oma andmed kustutada? | Vajuta avalehel **„Alusta algusest“** või kustuta brauseri seadetes selle lehe andmed. |

Täpsem kirjeldus on allpool jaotises [Turvalisus](#turvalisus). Turvaprobleemist teatamise kord on failis [SECURITY.md](SECURITY.md).

---

## Kuidas mäng õpetab?

- **Igal tasemel kolm osa, raskus kasvab.** Kõik tasemed on ühesuguse ülesehitusega, iga osa on lühike (6 ülesannet, umbes 5 minutit):

  | Osa | Mida teed | Ülesandetüübid |
  | --- | --- | --- |
  | 1. 👀 **Tutvu** | Tunned uue asja ära | vali õige, leia paarid, kuula ja vali |
  | 2. ✍️ **Harjuta** | Teed ise | täida lünk, pane lause kokku |
  | 3. 💬 **Kasuta** | Päris olukord (dialoog, poes, arsti juures) | kuula ja kirjuta, leia viga, vasta nagu päriselt |

  Igal osal on oma lühike õppekaart. Osad avanevad järjest ja tase on läbitud, kui kõik kolm on tehtud. Taseme tähed on osade tähtede keskmine.

- **Kõigepealt õppekaart, siis harjutamine.** Iga tase algab lühikese reeglite, näidete ja sõnavara kaardiga. Kõike saab kuulata 🔊.
- **Ise meenutamine, mitte äratundmine.** Paljudes ülesannetes tuleb vastus ise kirjutada või lause sõnadest kokku panna.
- **„?“ nupp igal ülesandel** selgitab eesti keeles, kuidas lahendada. Abi kasutamine annab vähem XP-d, nii et tasub enne ise proovida.
- **Kohene tagasiside.** Pärast igat vastust näed õiget lauset koos häälduse, tõlke ja selgitusega.
- **Edasi alles õige vastusega.** Vale vastuse korral jääb sama ülesanne ette ja õppija proovib uuesti. Õiget vastust kohe ei näidata, sest esimene viga võib olla lihtsalt trükiviga:
  - 1. vale vastus: „Proovi uuesti“;
  - 2. vale vastus: lisandub **💡 Näita vihjet** (eestikeelne selgitus);
  - 3. vale vastus: lisandub **👀 Näita vastust**, aga vastuse peab ikkagi ise sisestama.
- **Vigadest õppimine.** Iga ülesanne, mis esimesel katsel valesti läks, jääb ka kordamisrežiimi.
- **Kirjavigade puhul armulik:** kui vastuses on 1–2 tähe viga, saad ühe korra uuesti proovida. Suured ja väikesed tähed, lõpupunkt ega „I'm“ vs „I am“ vastust valeks ei tee.
- **Motivatsioon:** XP, tähed ja päevade seeria.

### Lisaõpe: Go · Went · Gone

Avalehel tasemete all on jaotis **Lisaõpe**. See on vaba harjutusala ebareeglipäraste tegusõnade kolme vormi (go – went – gone) jaoks: **punkte, tähti ega edenemist siin ei loeta ega salvestata**, harjutada saab igal ajal ja nii kaua, kui soovid.

- **Trepp** näitab verbi kolme vormi (I → II → III). Astmele vajutades kuuled hääldust.
- **Valik:** 30 põhilist verbi või kõik 72, soovi korral ühe mustri kaupa (A-A-A `put put put`, A-B-B `buy bought bought`, A-B-A `come came come`, A-B-C `go went gone`).

| Harjutusviis | Mida teed |
| --- | --- |
| Tabel ja mustrid | Vaatad kõiki verbe koos häälduse, tähenduse ja märkustega. Otsing töötab nii inglise kui ka eesti keeles. |
| Kaardid | Näed verbi, meenutad vormid ja pöörad kaardi ümber. |
| Vali õige vorm | Valid nelja variandi seast II või III vormi. Valevariandid on tüüpilised vead (nt `goed`). |
| Kirjuta ise | Kirjutad II ja III vormi ise. |
| Kuula ja tunne ära | Kuuled üht vormi ja leiad, mis verbiga on tegu. |

Verbid tulevad juhuslikus järjekorras, sama verb ei tule kaks korda järjest.

### Kujundus

- **Mobiil esikohal:** suured puutealad (vähemalt 48 px), täislaiuses nupud pöidla jaoks, kleepuv edenemisriba ja alt üles avanev tagasisidepaneel. Arvestab iPhone'i ekraani servade ja kodunupu alaga.
- **Hele ja tume teema:** valitakse automaatselt telefoni seade järgi.
- **Õppimist toetavad värvid:** rahulik indigo keskendumiseks, pehme roheline õige vastuse ja mahe korallpunane vale vastuse jaoks, kollane abi ning türkiis kuulamise jaoks. Iga värvi toetab alati ka ikoon (✓ ✗ ? 🔊), nii et mäng on kasutatav ka värvipimedale.
- **Fondid:** [Lexend](https://www.lexend.com/) logos „Step by Step“, kogu muu tekst [Inter](https://rsms.me/inter/) (rahulik ja hästi loetav groteskkiri). Fondifailid on projektiga kaasas, väliseid päringuid ei tehta.
- **8-punkti süsteem:** kõik vahed, mõõdud, nurgad ja reakõrgused on 8 kordsed (4 px on pool sammu). Väärtused on defineeritud muutujatena `src/styles.css` alguses (`--s1` = 8 px, `--s2` = 16 px jne).

### Ülesandetüübid

| Tüüp | Mida teed |
| --- | --- |
| Vali õige | Valid õige sõna või lause. |
| Täida lünk | Kirjutad puuduva sõna otse lausesse. |
| Pane lause kokku | Paned eestikeelse lause tõlke sõnaklotsidest kokku. Osa klotse on üleliigsed. |
| Kuula | Kuulad lauset (ka aeglaselt 🐢) ja kirjutad selle üles või valid tähenduse. |
| Leia paarid | Ühendad ingliskeelsed sõnad eestikeelsetega. |
| Leia viga | Puudutad lauses valet sõna. |

### Tasemed

| # | Teema | Grammatika |
| --- | --- | --- |
| 1 | 👋 Tere, mina olen… | tervitused, I am / you are |
| 2 | 💼 Kes sa oled? | to be: is / are, eitus, küsimus · ametid |
| 3 | 🏠 Asjad kodus | a / an / the, mitmus |
| 4 | 🕒 Numbrid ja aeg | numbrid, vanus, kellaaeg, nädalapäevad |
| 5 | ☕ Minu päev | Present Simple: I work / she works |
| 6 | ❓ Küsi ja eita | do / does, don't / doesn't |
| 7 | 👨‍👩‍👧 Minu pere | have / has, my / his / her, Anna's |
| 8 | 🏙️ Kus see on? | there is / there are, kohaeessõnad |
| 9 | 🎸 Mida sa oskad? | can / can't, viisakad palved |
| 10 | 🌧️ Mis praegu toimub? | Present Continuous |
| 11 | 🕰️ Eile ja möödunud nädalal | Past Simple |
| 12 | 🛒 Poes ja restoranis | some / any, much / many, I'd like · kordamine |
| 13 | 🗓️ Minu plaanid | going to |
| 14 | 🤝 Lubadused ja ennustused | will / won't |
| 15 | ⚖️ Võrdleme | bigger, more expensive, the best |
| 16 | ✈️ Kas oled kunagi…? | Present Perfect: have been, ever / never |
| 17 | 📋 Pead ja peaksid | must, have to, should |
| 18 | 🧳 Reisil ja arsti juures | hotell, jaam, apteek, arst · kogu kursuse kordamine |

---

## Turvalisus

### Andmed ja privaatsus

- **Isikuandmeid ei koguta.** Mäng ei küsi nime, e-posti ega muud sinu kohta.
- **Edenemine** (XP, osade ja tasemete tähed, päevade seeria, korratavate ülesannete ID-d) salvestatakse brauseri `localStorage`'isse võtme `sonasild/progress/v1` alla (mängu varasem nimi, säilitatud, et senine edenemine alles jääks). Need andmed jäävad sinu seadmesse ja neid ei näe keegi teine, ka mitte mängu autor. **Lisaõpe** ei salvesta midagi.
- **Serverit ega andmebaasi pole.** GitHub Pages serveerib ainult staatilisi faile (HTML, CSS, JavaScript).
- **Küpsiseid, reklaame ega jälgimistööriistu** (nt Google Analytics) ei kasutata.
- GitHub Pages ise võib turvalisuse ja töökindluse tagamiseks logida külastaja IP-aadressi. See on GitHubi teenuse osa, mängu kood seda ei tee. Vaata [GitHubi privaatsuspõhimõtteid](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).

### Hääldus (kõnesüntees)

Ingliskeelsete lausete ettelugemiseks kasutatakse brauseri sisseehitatud **Web Speech API**-t. Hääled tulevad sinu seadme operatsioonisüsteemist või brauserist.

> ℹ️ Mõned brauserid, näiteks Chrome oma „Google“ häältega, võivad teksti hääleks muutmiseks kasutada oma pilveteenust. Sel juhul saadetakse sinna **ainult mängu enda ingliskeelsed näitelaused** (nt „Nice to meet you.“), mitte sinu kirjutatud vastuseid ega muid andmeid.

### Tehnilised kaitsemeetmed

| Meede | Mida see teeb |
| --- | --- |
| **Content Security Policy (CSP)** | Lehel tohib käivituda ainult mängu enda kood. Võõraid skripte laadida ega andmeid saata (`connect-src 'none'`) ei saa. Lisatakse avaldatud versioonile failis `vite.config.ts`. |
| **`referrer: no-referrer`** | Lingilt lahkudes ei saadeta teisele saidile infot, kust tuldi. |
| **Ainult HTTPS** | GitHub Pages serveerib lehte krüpteeritud ühenduse kaudu. |
| **Turvaline DOM-i kasutus** | Kasutaja sisestatud tekst kuvatakse alati tavalise tekstina (`textContent`), mitte HTML-ina. See takistab koodi süstimist (XSS). |
| **Väliseid teeke rakenduses pole** | Tootmisversioonis pole ühtegi kolmanda osapoole paketti. Arendustööriistad (Vite, Vitest, TypeScript) on ainult `devDependencies` all. |
| **Minimaalsed õigused CI-s** | GitHub Actions saab ainult need õigused, mida avaldamiseks vaja on (`contents: read`, `pages: write`, `id-token: write`). |
| **Dependabot** | Kontrollib kord nädalas, kas paketid või Actions vajavad turvauuendust (`.github/dependabot.yml`). |
| **Testid enne avaldamist** | Kui mõni test ebaõnnestub, uut versiooni ei avaldata. |
| **Saladused ei satu reposse** | `.gitignore` välistab `.env` ja võtmefailid. Rakendus ei vaja ühtegi API võtit ega parooli. |

### Turvaprobleemist teatamine

Vaata [SECURITY.md](SECURITY.md).

---

## Arendajale

### Käivitamine

```bash
npm install
npm run dev      # arendusserver: http://localhost:5173
npm test         # testid
npm run build    # tüübikontroll + tootmisversioon kausta dist/
```

### Projekti struktuur

```text
src/
├── main.ts                  # käivitus
├── models/                  # andmete kuju: Question (6 tüüpi), Level ja LevelPart, IrregularVerb
├── data/levels/             # 18 taseme sisu: igal tasemel 3 osa (õppekaart + ülesanded)
├── data/irregularVerbs.ts   # Lisaõppe 72 ebareeglipärast verbi
├── services/
│   ├── answerCheck.ts       # kirjutatud vastuste kontroll (lühivormid, kirjavead)
│   ├── speech.ts            # hääldus brauseri kõnesünteesiga (Web Speech API)
│   ├── gameSession.ts       # üks tase: järjekord, kordused, XP, tähed
│   ├── verbPractice.ts      # Lisaõpe: mustrid, vastusevariandid, kontroll (ei salvesta midagi)
│   └── progressService.ts   # edenemise salvestamine brauserisse
└── ui/                      # kasutajaliides (puhas TypeScript + DOM, ilma raamistikuta)
    ├── screens/             # avaleht, taseme osad, õppekaart, mänguekraan, tulemus, Lisaõpe
    └── questions/           # iga ülesandetüübi kuvamine
tests/
├── questions.test.ts        # kontrollib iga ülesande andmeid
├── answerCheck.test.ts      # vastuste kontrolli reeglid
├── services.test.ts         # mänguloogika
└── verbs.test.ts            # Lisaõppe verbid ja harjutuste loogika
```

### Uue taseme lisamine

1. Kopeeri `src/data/levels/level18.ts` ja nimeta see `level19.ts`.
2. Muuda `id`, `title`, `subtitle` ja kolme osa sisu. Igal ülesandel peab olema `help` (selgitus eesti keeles) ja unikaalne `id` (nt `l19-q1`).
3. Pea kinni osade reeglitest – testid kontrollivad neid:
   - **Tutvu** (`learn`): ainult `choice`, `match` ja `listen` (`mode: 'choice'`); õppekaardil vähemalt 6 sõna sõnavara.
   - **Harjuta** (`practice`): vähemalt 3 `type` või `build` ülesannet; `listen` ja `spot` siia ei käi.
   - **Kasuta** (`use`): vähemalt üks `listen` (`mode: 'type'`) ja üks `spot`.
   - Igas osas 5–8 ülesannet.
4. Lisa tase faili `src/data/levels/index.ts`.
5. Käivita `npm test`. Testid annavad teada, kui mõni ülesanne või osa on vigane.

### Edenemine osade kaupa

Edenemist hoitakse osade kaupa (`parts`, võti `"tase.osa"`). Varem (enne osasid) läbitud tasemed jäävad läbituks: kui vanas vormingus on tasemel tähed, loetakse kõik selle osad tehtuks. Kordamisnimekiri jääb samaks, sest olemasolevate ülesannete ID-d ei muutunud.

### Lisaõppe verbi lisamine

1. Lisa faili `src/data/irregularVerbs.ts` rida, nt `{ base: 'go', past: 'went', participle: 'gone', et: 'minema', core: true }`.
   Mitu varianti eralda kaldkriipsuga (`was/were`), `note` on valikuline märkus häälduse kohta.
2. Põhilisi (`core: true`) peab jääma täpselt 30.
3. Käivita `npm test`.

### Avaldamine GitHub Pagesis

Fail `.github/workflows/deploy.yml` käivitub iga `main` harusse tehtud push'i järel ning testib, ehitab ja avaldab mängu.

Ühekordne seadistus: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

### Tehnoloogiad

TypeScript · Vite · Vitest · Web Speech API · Lexend ja Inter fondid (Fontsource)
