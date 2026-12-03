# Naše třída

Třídní web pro 7. B – úkol „Naše třída“ (webová stránka / blog pro učitele s nástroji Google).
Autor: **TŠ**, 2026.

Veřejná část slouží rodičům a návštěvníkům (deník třídy, rozvrh testů, nástěnka „co s sebou“),
uzavřená část je rozdělená na **učitelský panel** a **žákovský panel**.

## Co web umí

| Pro koho | Funkce |
| --- | --- |
| Učitel | Přehled třídy, zápis hodin, anonymní zpětná vazba „pochopil/a jsem“ s doporučením, schránka na dotazy + režim tabule na projektor, bleskovky (pop kvízy) s živými výsledky, testy a úkoly, materiály z Google Disku, přehled žáků, vzkazy „procvič si tohle“, připomínky pro rodiče, deník třídy (blog/vlog), losovátko a minutka |
| Žák | Přihlášení kódem bez hesla, hlasování „rozumím / napůl / nerozumím“, anonymní dotazy, bleskovky s vyhodnocením, vlastní vzkazy od učitele, termíny a materiály |
| Rodič | Veřejná nástěnka „co má dítě mít s sebou“, termíny testů, odběr kalendáře |
| Kolega učitel | Klikací návod s pokreslenými screenshoty na `/navod` |

### Použité nástroje Google

- **Google Kalendář** – vložený kalendář na úvodní stránce, odběr celého rozvrhu testů a úkolů
  (`/kalendar.ics` → „Odebírat v Google Kalendáři“) a tlačítko „Přidat do Google Kalendáře“ u každého termínu.
- **Google Disk** – materiály (pracovní listy, prezentace, dokumenty) zůstávají na Disku, web ukazuje náhled
  přímo na stránce. Podporuje Disk, Dokumenty, Prezentace, Tabulky, Formuláře a YouTube. Volitelně vložená celá složka.
- **Gmail** – jedním klikem připravený e-mail rodičům se všemi připomínkami.

## Technologie

- **Next.js 16** (App Router, Turbopack, Cache Components / Partial Prerendering), React 19, TypeScript
- **Neon Postgres** + Drizzle ORM (`pg` pool napojený přes `attachDatabasePool` pro Vercel Fluid compute)
- Přihlášení: podepsaná session (JWT HS256, `jose`) v httpOnly cookie, kontrola role v každé server action
- Validace formulářů: Zod 4, `useActionState`, optimistické UI (`useOptimistic`)
- Styly: CSS Modules ke každé komponentě + globální tokeny, písma Bitter / Atkinson Hyperlegible Next / Caveat

## Jak se stránky vykreslují

| Cesta | Typ | Proč |
| --- | --- | --- |
| `/`, `/rodice` | statické + revalidace (`'use cache'`, `cacheLife('minutes')`, tag `public`) | veřejné, bez cookies; po změně v panelu je server action hned zneplatní (`updateTag`) |
| `/kalendar.ics` | statická route v cache | Google Kalendář ji pravidelně stahuje |
| `/prihlaseni`, `/navod` | čistě statické | nečtou data; tahy propiskou v návodu se spočítají při buildu |
| `/ucitel/**`, `/zak/**` | Partial Prerender | statický „shell“ (navigace, layout) jde hned, data se streamují za `<Suspense>` |
| `/odhlasit` | dynamická route | maže cookie |

Klientské komponenty (`"use client"`) jsou jen tam, kde je potřeba interakce: formuláře, hlasování,
kvíz, režim tabule, losovátko, minutka, kopírování kódu, živé obnovování výsledků, přehrávač návodu.
Vše ostatní jsou serverové komponenty.

## Struktura

```
src/
  app/                  stránky (App Router) – veřejné, /ucitel, /zak, /navod, /kalendar.ics
  components/<oblast>/  komponenty (.tsx) + CSS moduly, rozdělené podle oblasti
  types/                sdílená rozhraní a typy (.ts)
  lib/
    auth/               session, JWT, DAL (requireTeacher / requireStudent)
    actions/            server actions (každá ověřuje roli)
    data/               dotazy do databáze (jen server)
    db/                 schéma Drizzle + připojení
    google/             odkazy a vložení Google Kalendáře, Disku a Gmailu
    tutorial/           výpočet tahů „červené propisky“ pro návod
  content/tutorial.ts   texty kroků návodu
  proxy.ts              rychlé přesměrování nepřihlášených (dřívější middleware)
scripts/
  seed.ts               demo data
  tutorial-shots.ts     screenshoty pro návod
drizzle/                SQL migrace
```

## Spuštění lokálně

```bash
npm install
cp .env.example .env.local   # a doplnit hodnoty
npm run db:migrate           # vytvoří tabulky v Neonu
npm run db:seed              # demo třída (12 žáků, hodiny, kvízy…)
npm run dev
```

Demo přihlášení:

- **Učitel** – e-mail a heslo z `TEACHER_EMAIL` / `TEACHER_PASSWORD` v `.env.local`
- **Žák** – kód `UKA-2026` (Adéla N.)

### Proměnné prostředí

| Proměnná | Kde | Popis |
| --- | --- | --- |
| `DATABASE_URL` | jen server | Neon connection string (pooled, `-pooler` v hostu) |
| `DATABASE_URL_UNPOOLED` | jen server | přímé spojení pro migrace |
| `AUTH_SECRET` | jen server | klíč pro podpis session, `openssl rand -base64 32` |
| `TEACHER_EMAIL`, `TEACHER_PASSWORD`, `TEACHER_NAME` | jen server | učitelský účet |
| `NEXT_PUBLIC_GOOGLE_CALENDAR_ID` | veřejné | ID kalendáře pro vložení (Nastavení kalendáře → Integrace) |
| `NEXT_PUBLIC_GOOGLE_DRIVE_FOLDER_ID` | veřejné | volitelně sdílená složka Disku, která se vloží do Materiálů |
| `NEXT_PUBLIC_SITE_URL` | veřejné | adresa webu (kvůli odkazu na odběr kalendáře) |

`.env.local` je v `.gitignore` – do repozitáře nepatří. Přihlašovací údaje k databázi se nikdy nedostanou
do prohlížeče: čte je jen `src/lib/env.ts` a `src/lib/db`, které jsou označené `server-only`.

### Skripty

| Příkaz | Co dělá |
| --- | --- |
| `npm run dev` / `build` / `start` | vývoj, produkční build, spuštění buildu |
| `npm run lint`, `npm run typecheck` | ESLint, TypeScript |
| `npm run db:generate` | nová migrace po změně `src/lib/db/schema.ts` |
| `npm run db:migrate` | aplikuje migrace |
| `npm run db:seed` | smaže data a nahraje demo třídu |
| `npm run db:studio` | Drizzle Studio – prohlížení dat |
| `npm run tutorial:shots` | nové screenshoty pro `/navod` (běžící dev server + čerstvý seed) |

## Nasazení na Vercel

1. Nahrát repozitář na GitHub a na [vercel.com](https://vercel.com) zvolit **Add New → Project → Import**.
2. V **Settings → Environment Variables** vyplnit všechny proměnné z tabulky výše.
   `NEXT_PUBLIC_SITE_URL` nastavit na výslednou adresu (např. `https://nase-trida.vercel.app`).
   Místo ručního `DATABASE_URL` jde také připojit Neon přes **Storage → Neon** (Vercel proměnné doplní sám).
3. Deploy. Migrace se spouští ručně (`npm run db:migrate`) – databáze už je připravená.

Neon CLI je v projektu připravené (`neon.ts`, `.neon`). Pro správu přes CLI stačí `npx neon@latest login`;
aplikace samotná ho ke svému běhu nepotřebuje.

## Úpravy pro vlastní třídu

- Název třídy, školní rok a podpis: `src/lib/site.ts`
- Předměty: `src/lib/subjects.ts`
- Vlastní Google Kalendář: v kalendáři **Nastavení → Integrace kalendáře → ID kalendáře** → `NEXT_PUBLIC_GOOGLE_CALENDAR_ID`
  (kalendář musí být veřejný)
- Materiály: v Disku **Sdílet → Kdokoli s odkazem → Kopírovat odkaz** a vložit v sekci Materiály.
  Demo data obsahují jeden ukázkový odkaz, který je potřeba nahradit vlastním.
- Žáci: přidávají se v sekci Žáci, kód se vygeneruje sám. V ostrém provozu by šlo učitelské přihlášení napojit
  na školní Google Workspace účty – v této verzi záměrně nepoužíváme reálné účty.

---

TŠ · 2026
