/**
 * Naplní databázi ukázkovými daty (vymyšlená jména, žádná reálná data).
 *   npm run db:seed
 * POZOR: nejdřív smaže obsah všech tabulek.
 *
 * Data jsou relativní k dnešku, takže demo vždycky vypadá „živě".
 * Ukázkový žák pro přihlášení: kód UKA-2026
 */
import { createHmac, randomInt } from "node:crypto";
import { loadEnvConfig } from "@next/env";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "../src/lib/db/schema";
import type { QuizQuestion } from "../src/types/quiz";

loadEnvConfig(process.cwd());

const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
const secret = process.env.AUTH_SECRET;
if (!url || !secret) throw new Error("Chybí DATABASE_URL nebo AUTH_SECRET v .env.local");

const pool = new Pool({ connectionString: url });
const db = drizzle(pool, { schema });

const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Prague" }).format(new Date());
const day = (offset: number) => {
  const d = new Date(`${today}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + offset);
  return d.toISOString().slice(0, 10);
};
const ago = (days: number, hour = 10) => {
  const d = new Date(`${day(-days)}T${String(hour).padStart(2, "0")}:15:00+01:00`);
  return d;
};
const voterHash = (studentId: number, lessonId: number) => createHmac("sha256", secret).update(`vote:${studentId}:${lessonId}`).digest("hex");

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const code = () => {
  const pick = (n: number) => Array.from({ length: n }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
  return `${pick(3)}-${pick(4)}`;
};

/** Deterministický „náhodný" generátor, ať je demo pokaždé stejné. */
let seedState = 7;
const rand = () => {
  seedState = (seedState * 1103515245 + 12345) % 2 ** 31;
  return seedState / 2 ** 31;
};

async function main() {
  console.log("Mažu stávající data…");
  await db.execute(sql`truncate table quiz_attempts, quizzes, feedback, questions, materials, practice_notes, reminders, posts, events, lessons, students restart identity cascade`);

  /* ─── Žáci ─── */
  const names = ["Adéla N.", "Matěj K.", "Eliška P.", "Tomáš H.", "Natálie V.", "Jakub S.", "Karolína D.", "Vojta B.", "Sofie M.", "Daniel R.", "Barbora L.", "Šimon J."];
  const students = await db
    .insert(schema.students)
    .values(names.map((name, i) => ({ name, accessCode: i === 0 ? "UKA-2026" : code(), lastSeenAt: i % 4 === 3 ? null : ago(i % 3, 8 + i) })))
    .returning({ id: schema.students.id, name: schema.students.name });
  const byName = (n: string) => students.find((s) => s.name === n)!.id;

  /* ─── Hodiny ─── */
  const lessons = await db
    .insert(schema.lessons)
    .values([
      { date: day(-9), subject: "Matematika", topic: "Zlomky: krácení a rozšiřování", summary: "Zopakovali jsme, co je čitatel a jmenovatel, a krátili na základní tvar." },
      { date: day(-7), subject: "Přírodopis", topic: "Stavba rostlinné buňky", summary: "Mikroskop – pokožka cibule. Nakreslili jsme buňku do sešitu." },
      { date: day(-6), subject: "Matematika", topic: "Sčítání zlomků s různým jmenovatelem", summary: "Společný jmenovatel, příklady 1–8 z pracovního listu." },
      { date: day(-2), subject: "Český jazyk", topic: "Přímá a nepřímá řeč", summary: "Uvozovky, uvozovací věta a převod do nepřímé řeči." },
      { date: day(-1), subject: "Matematika", topic: "Poměr a měřítko mapy", summary: "Krácení poměru, výpočet skutečné vzdálenosti z mapy." },
      { date: day(0), subject: "Matematika", topic: "Procenta – základ, část, počet procent", summary: "" },
      { date: day(1), subject: "Zeměpis", topic: "Podnebné pásy", summary: "" },
    ])
    .returning({ id: schema.lessons.id, topic: schema.lessons.topic, date: schema.lessons.date });
  const lessonId = (topicStart: string) => lessons.find((l) => l.topic.startsWith(topicStart))!.id;

  /* ─── Anonymní zpětná vazba (jen proběhlé hodiny) ─── */
  // Pravděpodobnost [rozumím, napůl] pro každou hodinu – „poměr" třídě moc nesedl.
  const mood: Record<string, [number, number]> = {
    "Zlomky: krácení": [0.75, 0.2],
    "Stavba rostlinné": [0.8, 0.15],
    "Sčítání zlomků": [0.5, 0.3],
    "Přímá a nepřímá": [0.65, 0.25],
    "Poměr a měřítko": [0.2, 0.35],
  };
  const votes: (typeof schema.feedback.$inferInsert)[] = [];
  for (const [topic, [pOk, pPartly]] of Object.entries(mood)) {
    const lid = lessonId(topic);
    for (const s of students) {
      if (rand() < 0.15) continue; // někdo nehlasoval
      const r = rand();
      votes.push({ lessonId: lid, voterHash: voterHash(s.id, lid), level: r < pOk ? 2 : r < pOk + pPartly ? 1 : 0 });
    }
  }
  // Ukázkový žák (Adéla) u poslední hodiny ještě nehlasoval – ať si to může zkusit.
  const filteredVotes = votes.filter((v) => !(v.lessonId === lessonId("Poměr") && v.voterHash === voterHash(byName("Adéla N."), lessonId("Poměr"))));
  await db.insert(schema.feedback).values(filteredVotes);

  /* ─── Testy, úkoly, akce ─── */
  await db.insert(schema.events).values([
    { kind: "test", title: "Vocabulary test – Unit 4", subject: "Anglický jazyk", date: day(-3), description: "Slovíčka z Unit 4 (school subjects, free time)." },
    { kind: "ukol", title: "Pracovní list – poměr (dokončit)", subject: "Matematika", date: day(1), description: "Příklady 5–10, postup psát do sešitu." },
    { kind: "test", title: "Písemka – zlomky a poměr", subject: "Matematika", date: day(4), description: "Krácení, sčítání zlomků, poměr a měřítko mapy. Kalkulačka povolena." },
    { kind: "akce", title: "Vánoční besídka třídy", subject: "", date: day(6), description: "Od 16:00 v naší třídě. Rodiče jsou vítáni." },
    { kind: "test", title: "Diktát – přímá řeč", subject: "Český jazyk", date: day(8), description: "Uvozovky a čárky u přímé řeči." },
    { kind: "ukol", title: "Herbář – 5 rostlin", subject: "Přírodopis", date: day(12), description: "Vylisované, podepsané česky i latinsky." },
  ]);

  /* ─── Připomínky pro rodiče ─── */
  await db.insert(schema.reminders).values([
    { text: "Pravítko, kružítko a ořezanou tužku – budeme rýsovat podle měřítka.", dueDate: day(1) },
    { text: "Kalkulačku na písemku z matematiky (mobil se používat nesmí).", dueDate: day(4) },
    { text: "Něco malého na společný stůl na besídku. Začínáme v 16:00.", dueDate: day(6) },
    { text: "Herbář odevzdat v deskách A4, každá rostlina podepsaná.", dueDate: day(12) },
  ]);

  /* ─── Dotazy ─── */
  await db.insert(schema.questions).values([
    { text: "Proč se u měřítka 1 : 50 000 násobí, když chci skutečnou vzdálenost? Myslela jsem, že se dělí.", lessonId: lessonId("Poměr"), createdAt: ago(1, 15) },
    { text: "Jak poznám, kdy mám zlomek krátit a kdy rozšířit?", lessonId: lessonId("Sčítání zlomků"), createdAt: ago(5, 18) },
    { text: "Musí být v nepřímé řeči vždycky „že“?", lessonId: lessonId("Přímá a nepřímá"), createdAt: ago(2, 19) },
    { text: "Bude na písemce i slovní úloha?", lessonId: null, createdAt: ago(0, 7) },
    {
      text: "Je jádro v rostlinné i živočišné buňce?",
      lessonId: lessonId("Stavba rostlinné"),
      status: "answered",
      answer: "Ano, obě mají jádro. Rostlinná má navíc buněčnou stěnu, chloroplasty a velkou vakuolu.",
      createdAt: ago(7, 16),
      answeredAt: ago(6, 8),
    },
  ]);

  /* ─── Materiály ─── */
  await db.insert(schema.materials).values([
    {
      title: "Pracovní list – poměr a měřítko",
      kind: "pracovni-list",
      url: "https://drive.google.com/file/d/UKAZKA-vlozte-vlastni-odkaz/view",
      note: "Ukázkový odkaz – nahraďte vlastním souborem z Google Disku.",
      lessonId: lessonId("Poměr"),
      createdAt: ago(1, 12),
    },
    { title: "Měřítko mapy – vysvětlení", kind: "odkaz", url: "https://cs.wikipedia.org/wiki/M%C4%9B%C5%99%C3%ADtko_mapy", note: "Kdo nestihl zápis.", lessonId: lessonId("Poměr"), createdAt: ago(1, 13) },
    { title: "Zlomky – přehled pravidel", kind: "odkaz", url: "https://cs.wikipedia.org/wiki/Zlomek", note: "", lessonId: lessonId("Sčítání zlomků"), createdAt: ago(6, 12) },
    { title: "Procvičování zlomků online", kind: "odkaz", url: "https://www.umimematiku.cz/", note: "Sekce Zlomky – stačí 10 minut denně.", lessonId: lessonId("Sčítání zlomků"), createdAt: ago(6, 13) },
    { title: "Rostlinná buňka – obrázek k popisu", kind: "dokument", url: "https://cs.wikipedia.org/wiki/Rostlinn%C3%A1_bu%C5%88ka", note: "Popis organel na 2. straně.", lessonId: lessonId("Stavba rostlinné"), createdAt: ago(7, 12) },
  ]);

  /* ─── Bleskovky ─── */
  const fractions: QuizQuestion[] = [
    { prompt: "Kolik je 1/2 + 1/3?", options: ["2/5", "5/6", "1/6", "2/6"], correct: 1 },
    { prompt: "Zlomek 12/18 v základním tvaru je…", options: ["2/3", "6/9", "4/6", "3/4"], correct: 0 },
    { prompt: "Který zlomek je větší?", options: ["3/5", "5/8", "jsou stejně velké"], correct: 1 },
    { prompt: "Kolik je 3/4 − 1/8?", options: ["2/4", "5/8", "1/2", "2/8"], correct: 1 },
  ];
  const scale: QuizQuestion[] = [
    { prompt: "Měřítko 1 : 50 000 znamená, že 1 cm na mapě je ve skutečnosti…", options: ["50 m", "500 m", "5 km", "50 km"], correct: 1 },
    { prompt: "4 cm na mapě 1 : 25 000 je ve skutečnosti…", options: ["1 km", "100 m", "10 km", "250 m"], correct: 0 },
    { prompt: "Poměr 6 : 9 v základním tvaru je…", options: ["3 : 4", "2 : 3", "1 : 3", "nejde krátit"], correct: 1 },
  ];
  const [quizA, quizB] = await db
    .insert(schema.quizzes)
    .values([
      { title: "Rozcvička – zlomky", lessonId: lessonId("Sčítání zlomků"), questions: fractions, isOpen: false, createdAt: ago(6, 11) },
      { title: "Měřítko mapy", lessonId: lessonId("Poměr"), questions: scale, isOpen: true, createdAt: ago(1, 11) },
    ])
    .returning({ id: schema.quizzes.id });

  const attempt = (quizId: number, questions: QuizQuestion[], studentId: number, skill: number, daysAgo: number) => {
    const answers = questions.map((q) => (rand() < skill ? q.correct : (q.correct + 1 + Math.floor(rand() * (q.options.length - 1))) % q.options.length));
    const score = answers.filter((a, i) => a === questions[i].correct).length;
    return { quizId, studentId, answers, score, total: questions.length, createdAt: ago(daysAgo, 11) };
  };
  const skill: Record<string, number> = {
    "Adéla N.": 0.8, "Matěj K.": 0.9, "Eliška P.": 0.85, "Tomáš H.": 0.35, "Natálie V.": 0.6, "Jakub S.": 0.75,
    "Karolína D.": 0.95, "Vojta B.": 0.5, "Sofie M.": 0.7, "Daniel R.": 0.4, "Barbora L.": 0.8, "Šimon J.": 0.65,
  };
  const attemptsA = students.filter((s) => s.name !== "Šimon J.").map((s) => attempt(quizA.id, fractions, s.id, skill[s.name], 6));
  // U otevřené bleskovky odevzdala zatím jen část třídy (a ne ukázkový žák).
  const attemptsB = students.filter((s) => ["Matěj K.", "Tomáš H.", "Karolína D.", "Vojta B.", "Daniel R."].includes(s.name)).map((s) => attempt(quizB.id, scale, s.id, skill[s.name] - 0.15, 1));
  await db.insert(schema.quizAttempts).values([...attemptsA, ...attemptsB]);

  /* ─── „Procvič si" vzkazy ─── */
  await db.insert(schema.practiceNotes).values([
    { studentId: byName("Adéla N."), text: "Procvič si převody jednotek (cm → m → km) – na měřítku se to bude hodit.", link: "https://www.umimematiku.cz/", createdAt: ago(1, 14) },
    { studentId: byName("Tomáš H."), text: "Zkus si ještě jednou příklady 4–7 z pracovního listu na sčítání zlomků. Hlavně hledání společného jmenovatele.", link: "https://www.umimematiku.cz/", createdAt: ago(5, 14) },
    { studentId: byName("Daniel R."), text: "Projdi si zápis o měřítku a spočítej příklady 1–3 z učebnice na str. 54.", createdAt: ago(1, 15) },
    { studentId: byName("Natálie V."), text: "Přepiš 3 věty z čítanky z přímé do nepřímé řeči.", done: true, doneAt: ago(1, 18), createdAt: ago(2, 14) },
  ]);

  /* ─── Deník třídy ─── */
  await db.insert(schema.posts).values([
    {
      title: "Začínáme s třídním webem",
      body: "Ahoj všichni! Od tohoto týdne má naše třída vlastní web. Najdete tu rozvrh testů a úkolů, materiály z hodin a nástěnku pro rodiče.\n\nŽáci se přihlašují kódem z lístečku. Po každé hodině můžete anonymně kliknout, jestli jste látce rozuměli, a když vám něco nejde, pošlete dotaz – projdeme ho hned na začátku další hodiny.",
      createdAt: ago(15, 17),
    },
    {
      title: "Exkurze do planetária",
      body: "Ve středu jsme vyrazili do planetária. Nejvíc se líbila projekce noční oblohy a model sluneční soustavy, kde jsme si mohli „zvážit“ sami sebe na Marsu.\n\nDíky všem za skvělé chování v tramvaji i na místě. Fotky pošleme rodičům e-mailem.",
      createdAt: ago(8, 16),
    },
    {
      title: "Sběr papíru: 412 kg!",
      body: "Výsledky jsou venku – naše třída nasbírala 412 kilogramů papíru a skončila druhá v celé škole. Odměnou je výlet na bruslení v lednu.",
      createdAt: ago(4, 15),
    },
  ]);

  console.log(`Hotovo: ${students.length} žáků, ${lessons.length} hodin, ${filteredVotes.length} hlasů, 2 bleskovky.`);
  console.log("Ukázkový žák: kód UKA-2026 (Adéla N.)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
