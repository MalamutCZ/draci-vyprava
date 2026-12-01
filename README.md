# Dračí výprava

Hra na procvičování výslovnosti pro předškoláka. Dítě poráží pixelové obludy svým hlasem a z dračího vejce si vychovává draka. Rodič klepne na kartu, když dítě hlásku řekne dobře, a drak vystřelí ohnivou kouli.

**Co ve hře je**
- 4 světy (Ledový vrch – dech a jazyk, Lávová jeskyně – L, Bublinková bažina – B, Tajemný les – úkol dne)
- ranní a odpolední výprava, razítka, kalendář a série dní
- 12 oblud do sbírky, 10 levelů draka, dračí obchod s barvami a doplňky
- po dvou výpravách za den se otevře truhla (čas na domluvenou odměnu)
- sekce *Pro rodiče* (chráněná jednoduchým příkladem): jméno, vlastní slova, rodinné ukládání, záloha

Web je čisté HTML/CSS/JS, nic se nekompiluje. Funguje v Chromu na počítači, tabletu i telefonu.

---

## 1. Zveřejnění na GitHub Pages (5 minut)

1. Na GitHubu vytvořte nový repozitář, např. `draci-vyprava`.
2. Nahrajte do něj **obsah této složky** (`index.html`, `config.js`, složky `css` a `js`, …) – přes *Add file → Upload files* nebo `git push`.
3. V repozitáři: *Settings → Pages → Build and deployment → Source: Deploy from a branch*, větev `main`, složka `/ (root)` → *Save*.
4. Za minutu je hra na adrese `https://VAS-UCET.github.io/draci-vyprava/`.

> **Pozor na soukromí:** GitHub Pages je veřejný web. Jméno dítěte se zadává až ve hře a ukládá se jen v zařízení a v rodinné databázi – v kódu žádné není. Vlastní slova (třeba jména z rodiny) zadávejte raději ve hře přes ⚙ → *Slova z knížky* než do kódu – tak zůstanou jen v zařízení a rodinné databázi.

## 2. Rodinné ukládání – jeden drak na všech zařízeních (volitelné, zdarma)

Bez tohoto kroku se postup ukládá jen v daném prohlížeči (a dá se přenést *zálohou kódem*). S ním hrají máma, táta i babička se stejným drakem.

1. Otevřete <https://console.firebase.google.com> a přihlaste se Google účtem.
2. *Vytvořit projekt* → název např. `draci-vyprava` → Google Analytics můžete vypnout.
3. V levém menu *Build → Realtime Database → Create database* → umístění **Belgium (europe-west1)** → *Start in locked mode*.
4. Záložka **Rules**: smažte obsah, vložte obsah souboru `firebase-rules.json` a dejte *Publish*.
5. Záložka **Data**: nahoře je adresa databáze, např. `https://draci-vyprava-default-rtdb.europe-west1.firebasedatabase.app`. Zkopírujte ji.
6. Vložte ji do `config.js` do `databaseURL: "…"` a změnu nahrajte na GitHub.
7. Ve hře: ⚙ → příklad → *Rodinné ukládání* → **Založit rodinu**. Objeví se kód `DRAK-XXXX-XXXX` a odkaz.
8. Odkaz pošlete ostatním členům rodiny. Kdo ho otevře, má hned stejného draka. (Nebo ve hře zvolí *Připojit kódem*.)

Jak to funguje: data se ukládají pod `rodiny/<kód>`. Číst a zapisovat je může jen ten, kdo zná kód – seznam rodin vypsat nejde. Ukládá se jen jméno hrdiny a herní postup (smaragdy, razítka, sbírka). Při hraní na dvou zařízeních zároveň se postupy sloučí, nic se neztratí. Bezplatný tarif Firebase (Spark) na tohle s velkou rezervou stačí.

## 3. Úpravy cvičení

Všechno je v `js/data.js`:
- `WORLDS` – světy, tipy a karty (`["LÁ", 3]` = slabika a kolikrát ji říct),
- `DAILY` – úkol dne podle dne v týdnu (0 = neděle),
- `LEVELS` – kolik smaragdů je potřeba na další level.

Slova z knížky na čtvrtek se dají zadat přímo ve hře (⚙ → *Slova z knížky*).

## Soubory

```
index.html          obrazovky hry
css/style.css       vzhled
js/data.js          obsah cvičení (upravujte zde)
js/art.js           kreslený drak, obludy, mapa a arény (SVG)
js/audio.js         8bitové zvuky a hudba
js/store.js         ukládání a rodinná synchronizace
js/game.js          herní logika
config.js           adresa Firebase databáze
firebase-rules.json pravidla databáze
```
