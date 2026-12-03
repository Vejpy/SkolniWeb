import styles from "./RoleCards.module.css";

const ROLES = [
  { who: "Žáci", items: ["anonymně dají vědět, jestli látce rozumí", "pošlou dotaz, který se probere na začátku hodiny", "vyplní bleskovku a hned vidí výsledek", "najdou pracovní listy a prezentace z hodin"] },
  { who: "Učitelé", items: ["vidí, kolik třídy tápe – bez jmen", "promítnou dotazy v režimu tabule", "napíšou konkrétnímu žákovi, co si procvičit", "mají přehled o celé třídě na jednom místě"] },
  { who: "Rodiče", items: ["vidí, co má dítě mít s sebou", "přidají si testy do Google Kalendáře", "čtou deník třídy, co se u nás děje"] },
];

export function RoleCards() {
  return (
    <div className={styles.grid}>
      {ROLES.map((r) => (
        <div key={r.who} className={styles.card}>
          <p className={styles.who}>{r.who}</p>
          <ul className={styles.list}>
            {r.items.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
