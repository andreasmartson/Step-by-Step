# Turvapoliitika

## Mida see projekt endast kujutab

Step by Step on **staatiline veebirakendus**: HTML, CSS ja JavaScript, mida serveerib GitHub Pages. Sellel puudub server, andmebaas, kasutajakontod ja API võtmed. Ainus salvestatav info (õppimise edenemine) jääb kasutaja enda brauserisse (`localStorage`).

Seetõttu on ründepind väike. Turvaprobleemid on siiski võimalikud, näiteks:

- koodi süstimine (XSS) lehe sisu kaudu;
- turvanõrkus mõnes arendustööriistas või GitHub Actionsi seadistuses;
- lehe turvapäise (Content Security Policy) puudujääk.

## Toetatud versioon

Turvaparandused tehakse ainult viimasele versioonile, ehk sellele, mis on `main` harus ja GitHub Pagesis avaldatud.

## Kuidas turvaprobleemist teatada

**Palun ära ava turvaprobleemi kohta avalikku Issue't.** Avalik kirjeldus võib anda teistele võimaluse viga ära kasutada enne, kui see on parandatud.

Teata selle asemel privaatselt:

1. Ava repositooriumi vahekaart **Security**.
2. Vali **Report a vulnerability** (GitHubi privaatne turvateade).
3. Kirjelda:
   - mis on probleem;
   - kuidas seda korrata (sammud, brauser, seade);
   - milline võiks olla mõju.

> Kui nuppu „Report a vulnerability“ ei ole, pole repo omanik privaatseid turvateateid veel sisse lülitanud (**Settings → Security → Private vulnerability reporting → Enable**). Sel juhul võta omanikuga ühendust GitHubi profiili kaudu ja ära lisa sõnumisse vea tehnilisi üksikasju enne, kui on kokku lepitud turvaline suhtluskanal.

## Mida võid oodata

- Teatele vastatakse esimesel võimalusel. Tegu on õppeprojektiga, seega kindlat reageerimisaega ei lubata.
- Kui probleem leiab kinnitust, see parandatakse ja parandus avaldatakse.
- Soovi korral tänatakse teatajat parandusega seotud commit'is.

## Turvameetmed projektis

Ülevaade on [README turvalisuse jaotises](README.md#turvalisus).
