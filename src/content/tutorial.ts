import type { TutorialStep } from "@/types/tutorial";

/**
 * Kroky klikacího návodu pro učitele.
 * `markers[].target` odkazuje na atribut `data-tour` v UI. Skript
 * `npm run tutorial:shots` podle toho pořídí screenshoty a dopočítá pozice značek.
 */
export const TUTORIAL_STEPS: TutorialStep[] = [
  /* ─── Začínáme ─── */
  {
    id: "prihlaseni",
    chapter: "Začínáme",
    title: "Přihlášení",
    body: "Na úvodní stránce klikněte na „Přihlásit“. Vpravo se přihlašuje učitel e-mailem a heslem, vlevo žáci – ti nepotřebují heslo, jen krátký kód z lístečku.",
    tip: "Ve školním provozu jde učitelské přihlášení napojit na školní Google Workspace účty.",
    path: "/prihlaseni",
    as: "guest",
    markers: [
      { target: "teacher-login", shape: "circle", note: "tady učitel", notePosition: "right" },
      { target: "student-login", shape: "arrow", note: "žáci jen kód", notePosition: "bottom" },
    ],
  },
  {
    id: "prehled",
    chapter: "Začínáme",
    title: "Přehled třídy",
    body: "Po přihlášení vidíte stav třídy na jednom místě: kolik je otevřených dotazů, jaké testy jsou tento týden, jak třída zvládla minulou hodinu a co visí na nástěnce pro rodiče.",
    path: "/ucitel",
    as: "teacher",
    markers: [
      { target: "dash-stats", shape: "underline", note: "rychlý stav třídy", notePosition: "bottom" },
      { target: "dash-board-mode", shape: "circle", note: "dotazy na projektor", notePosition: "bottom" },
      { target: "sidebar", shape: "arrow", note: "všechny sekce", notePosition: "right" },
    ],
  },

  /* ─── Hodina ─── */
  {
    id: "hodiny",
    chapter: "Hodina",
    title: "Zapsání hodiny",
    body: "Do sekce Hodiny zapište datum, předmět a téma. Žáci pak u hodiny anonymně kliknou, jestli látce rozuměli – v seznamu hned vidíte barevný proužek s výsledkem.",
    path: "/ucitel/hodiny",
    as: "teacher",
    markers: [
      { target: "lesson-form", shape: "circle", note: "nová hodina", notePosition: "corner" },
    ],
  },
  {
    id: "hodina-detail",
    chapter: "Hodina",
    title: "Pochopili to? Detail hodiny",
    body: "Po kliknutí na hodinu uvidíte souhrn anonymních hlasů i s doporučením („tohle chce zopakovat“), dotazy k hodině a materiály. Materiál z Google Disku jde přidat přímo sem.",
    tip: "Nikdo – ani učitel – nevidí, kdo jak hlasoval. Ukládá se jen nečitelný otisk, který brání dvojímu hlasování.",
    path: "/ucitel/hodiny/5",
    as: "teacher",
    markers: [
      { target: "lesson-feedback", shape: "circle", note: "jen součty, bez jmen", notePosition: "corner" },
      { target: "material-form", shape: "arrow", note: "odkaz z Disku", notePosition: "left" },
    ],
  },
  {
    id: "dotazy",
    chapter: "Hodina",
    title: "Schránka na dotazy",
    body: "Žáci posílají dotazy anonymně kdykoli během týdne. Na začátku hodiny je projděte – ke každému můžete napsat krátkou odpověď, kterou pak uvidí celá třída.",
    path: "/ucitel/otazky",
    as: "teacher",
    markers: [
      { target: "open-questions", shape: "circle", note: "nové dotazy", notePosition: "corner" },
      { target: "board-mode", shape: "arrow", note: "na projektor", notePosition: "left" },
    ],
  },
  {
    id: "tabule",
    chapter: "Hodina",
    title: "Režim tabule",
    body: "Dotazy se zobrazí jeden po druhém přes celou obrazovku – ideální na projektor. Šipkami přepínáte, mezerníkem označíte „probráno“, Esc režim zavře.",
    path: "/ucitel/otazky/tabule",
    as: "teacher",
    markers: [
      { target: "board-text", shape: "circle", note: "dotaz velkým písmem", notePosition: "top" },
      { target: "board-done", shape: "arrow", note: "mezerník = probráno", notePosition: "top" },
    ],
  },
  {
    id: "bleskovky",
    chapter: "Hodina",
    title: "Bleskovka (pop kvíz)",
    body: "Krátký kvíz na konec hodiny: napište otázku, možnosti a kolečkem označte správnou. Po uložení se rovnou otevře žákům – v jejich přehledu se objeví tlačítko „Spustit“.",
    path: "/ucitel/kvizy",
    as: "teacher",
    markers: [
      { target: "quiz-list", shape: "underline", note: "průměr třídy", notePosition: "bottom" },
    ],
  },
  {
    id: "bleskovka-vysledky",
    chapter: "Hodina",
    title: "Výsledky bleskovky",
    body: "Úspěšnost po otázkách ukáže, co třídě nesedlo – otázky pod 50 % jsou označené „zopakovat“. Stránka se během hodiny sama obnovuje, takže vidíte odevzdání živě.",
    path: "/ucitel/kvizy/2",
    as: "teacher",
    markers: [
      { target: "quiz-stats", shape: "circle", note: "co zopakovat", notePosition: "bottom" },
      { target: "quiz-toggle", shape: "arrow", note: "zavřít po hodině", notePosition: "bottom" },
    ],
  },

  /* ─── Plánování ─── */
  {
    id: "terminy",
    chapter: "Plánování",
    title: "Testy a úkoly + Google Kalendář",
    body: "Zapište test, úkol nebo akci. Termín se ukáže žákům, rodičům na nástěnce a díky odebíranému kalendáři i v Google Kalendáři – stačí jednou kliknout na „Odebírat v Google Kalendáři“.",
    path: "/ucitel/terminy",
    as: "teacher",
    markers: [
      { target: "event-form", shape: "circle", note: "nový termín", notePosition: "bottom" },
      { target: "gcal-subscribe", shape: "arrow", note: "napojení na Google", notePosition: "bottom" },
    ],
  },
  {
    id: "materialy",
    chapter: "Plánování",
    title: "Materiály z Google Disku",
    body: "Pracovní listy a prezentace nechte na svém Google Disku. Tady jen vložte odkaz (Sdílet → Kdokoli s odkazem → Kopírovat odkaz) – žáci uvidí náhled přímo na stránce.",
    tip: "Funguje Disk, Dokumenty, Prezentace, Tabulky, Formuláře i YouTube.",
    path: "/ucitel/materialy",
    as: "teacher",
    markers: [
      { target: "material-form", shape: "circle", note: "vložte odkaz", notePosition: "bottom" },
    ],
  },

  /* ─── Žáci a rodiče ─── */
  {
    id: "zaci",
    chapter: "Žáci a rodiče",
    title: "Přehled žáků",
    body: "Tabulka ukáže každého žáka s jeho kódem, průměrem z bleskovek a rozpracovanými úkoly k procvičení. Nového žáka přidáte vpravo – kód se vygeneruje sám.",
    path: "/ucitel/zaci",
    as: "teacher",
    markers: [
      { target: "student-table", shape: "circle", note: "kdo potřebuje pomoct", notePosition: "corner" },
      { target: "student-form", shape: "arrow", note: "nový žák", notePosition: "bottom" },
    ],
  },
  {
    id: "procvic",
    chapter: "Žáci a rodiče",
    title: "„Procvič si tohle“",
    body: "V detailu žáka mu napíšete osobní vzkaz, co si procvičit, klidně s odkazem na cvičení. Žák ho uvidí ve svém přehledu a odškrtne, až bude hotovo.",
    path: "/ucitel/zaci/1",
    as: "teacher",
    markers: [
      { target: "practice-card", shape: "circle", note: "jen pro tohoto žáka", notePosition: "bottom" },
      { target: "access-code", shape: "arrow", note: "kód na lísteček", notePosition: "bottom" },
    ],
  },
  {
    id: "rodice",
    chapter: "Žáci a rodiče",
    title: "Připomínky pro rodiče",
    body: "„Na čtvrtek s sebou pravítko a kružítko“ – lísteček se objeví na veřejné nástěnce pro rodiče. Tlačítkem Gmail pak jedním klikem připravíte e-mail se všemi připomínkami.",
    path: "/ucitel/rodice",
    as: "teacher",
    markers: [
      { target: "reminder-form", shape: "circle", note: "co s sebou", notePosition: "bottom" },
      { target: "gmail-share", shape: "arrow", note: "rozeslat přes Gmail", notePosition: "bottom" },
    ],
  },
  {
    id: "denik",
    chapter: "Žáci a rodiče",
    title: "Deník třídy (blog / vlog)",
    body: "Krátké zápisy o tom, co se ve třídě děje, se zobrazí na veřejné úvodní stránce. K zápisu můžete přidat video z YouTube nebo z Google Disku.",
    path: "/ucitel/denik",
    as: "teacher",
    markers: [{ target: "post-form", shape: "circle", note: "nový zápis", notePosition: "bottom" }],
  },

  /* ─── Do hodiny ─── */
  {
    id: "nastroje",
    chapter: "Do hodiny",
    title: "Losovátko a minutka",
    body: "Losovátko vybere, kdo jde k tabuli – ve stejném kole nikoho dvakrát. Kliknutím na jméno vyřadíte nepřítomné. Minutka hlídá čas na samostatnou práci a na konci pípne.",
    path: "/ucitel/nastroje",
    as: "teacher",
    markers: [
      { target: "random-picker", shape: "circle", note: "kdo k tabuli?", notePosition: "bottom" },
      { target: "class-timer", shape: "arrow", note: "čas na práci", notePosition: "bottom" },
    ],
  },

  /* ─── Pohled žáka ─── */
  {
    id: "zak-prehled",
    chapter: "Jak to vidí žák",
    title: "Přehled žáka",
    body: "Žák po přihlášení kódem vidí otevřenou bleskovku, vzkazy „procvič si“ od učitele, nejbližší testy a co si přinést.",
    path: "/zak",
    as: "student",
    markers: [
      { target: "student-open-quiz", shape: "underline", note: "bleskovka čeká", notePosition: "bottom" },
      { target: "practice-list", shape: "circle", note: "vzkaz od učitele", notePosition: "bottom" },
    ],
  },
  {
    id: "zak-hodiny",
    chapter: "Jak to vidí žák",
    title: "Pochopil/a jsem + dotaz",
    body: "U každé hodiny žák jedním klikem dá vědět, jak látce rozuměl. A když něco nejde, pošle anonymní dotaz – ten se objeví ve vaší schránce na dotazy.",
    path: "/zak/hodiny",
    as: "student",
    markers: [
      { target: "ask-form", shape: "circle", note: "anonymní dotaz", notePosition: "bottom" },
      { target: "feedback-vote", shape: "arrow", note: "jeden klik", notePosition: "right" },
    ],
  },
];

export const TUTORIAL_CHAPTERS = Array.from(new Set(TUTORIAL_STEPS.map((s) => s.chapter)));
