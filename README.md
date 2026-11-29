# Sõnasild 🌉

Inglise keele õppemäng täiskasvanud algajale (tase A1–A2). Selgitused on eesti keeles ja kõiki ingliskeelseid sõnu ning lauseid saab kuulata.

**Mängi:** _(lisa siia GitHub Pagesi link pärast esimest avaldamist)_

## Kuidas mäng õpetab?

Mängu ülesehitus põhineb aktiivse õppimise põhimõtetel:

- **Kõigepealt õppekaart, siis harjutamine.** Iga tase algab lühikese reeglite, näidete ja sõnavara kaardiga. Kõike saab kuulata 🔊.
- **Ise meenutamine, mitte äratundmine.** Paljudes ülesannetes tuleb vastus ise kirjutada või lause sõnadest kokku panna. Valikvastuste seast ära tundmine üksi õpetab vähem.
- **„?“ nupp igal ülesandel** selgitab eesti keeles, kuidas ülesannet lahendada. Abi kasutamine pole keelatud, aga annab vähem XP-d. See julgustab enne ise proovima.
- **Kohene tagasiside.** Pärast igat vastust näed õiget lauset koos häälduse, tõlke ja selgitusega.
- **Vigadest õppimine.** Valesti vastatud ülesanne tuleb sama taseme lõpus uuesti ja jääb ka kordamisrežiimi.
- **Kirjavigade puhul armulik:** kui vastus on peaaegu õige (1–2 tähe viga), saad ühe korra uuesti proovida. Suured ja väikesed tähed, lõpupunkt ega „I'm“ vs „I am“ vastust valeks ei tee.
- **Motivatsioon:** XP, tähed ja päevade seeria.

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

## Käivitamine

```bash
npm install
npm run dev      # arendusserver: http://localhost:5173
npm test         # testid
npm run build    # tüübikontroll + tootmisversioon kausta dist/
```

## Projekti struktuur

```text
src/
├── main.ts                  # käivitus
├── models/                  # andmete kuju: Question (6 tüüpi), Level
├── data/levels/             # 12 taseme sisu: õppekaardid ja ülesanded
├── services/
│   ├── answerCheck.ts       # kirjutatud vastuste kontroll (lühivormid, kirjavead)
│   ├── speech.ts            # hääldus brauseri kõnesünteesiga (Web Speech API)
│   ├── gameSession.ts       # üks tase: järjekord, kordused, XP, tähed
│   └── progressService.ts   # edenemise salvestamine brauserisse
└── ui/                      # kasutajaliides (puhas TypeScript + DOM, ilma raamistikuta)
    ├── screens/             # avaleht, õppekaart, mänguekraan, tulemus
    └── questions/           # iga ülesandetüübi kuvamine
tests/
├── questions.test.ts        # kontrollib iga ülesande andmeid
├── answerCheck.test.ts      # vastuste kontrolli reeglid
└── services.test.ts         # mänguloogika
```

### Uue taseme lisamine

1. Kopeeri `src/data/levels/level12.ts` ja nimeta see `level13.ts`.
2. Muuda `id`, `title`, õppekaarti ja ülesandeid. Igal ülesandel peab olema `help` (selgitus eesti keeles).
3. Lisa tase faili `src/data/levels/index.ts`.
4. Käivita `npm test`. Testid annavad teada, kui mõni ülesanne on vigane (nt õiget vastust pole valikute hulgas või sõnaklotsist jääb puudu).

## Heli

Hääldus tuleb brauseri sisseehitatud kõnesünteesist. See töötab ilma interneti ja lisateenusteta. Hääle kvaliteet sõltub seadmest: kõige paremini kõlab see Chrome'is, Edge'is ja Safaris.

## Avaldamine GitHub Pagesis

Fail `.github/workflows/deploy.yml` käivitub iga `main` harusse tehtud push'i järel ning testib, ehitab ja avaldab mängu.

Ühekordne seadistus: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

## Tehnoloogiad

TypeScript · Vite · Vitest · Web Speech API
