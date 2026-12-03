import type { Metadata } from "next";
import { Section } from "@/components/home/Section";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { TutorialPlayer } from "@/components/tutorial/TutorialPlayer";
import { getTutorialSlides } from "@/lib/tutorial/slides";

export const metadata: Metadata = {
  title: "Návod pro učitele",
  description: "Klikací návod krok za krokem – screenshoty aplikace s vyznačenými místy, kam kliknout.",
};

/**
 * Statická stránka (prerender při buildu): texty i tahy propiskou se spočítají
 * na serveru, do prohlížeče jde jen malý přehrávač, který přepíná kroky.
 */
export default function TutorialPage() {
  const slides = getTutorialSlides();

  return (
    <>
      <SiteHeader />
      <main>
        <Section title="Návod pro učitele" note={`${slides.length} kroků · asi 5 minut`}>
          <p className="muted" style={{ maxWidth: "64ch", marginBottom: "2rem" }}>
            Projděte si aplikaci obrázek po obrázku. Červenou propiskou je vždy zakroužkované, kam se dívat nebo kam kliknout. Každý krok má vlastní
            odkaz, takže kolegovi můžete poslat rovnou ten, který potřebuje.
          </p>
          <TutorialPlayer slides={slides} />
        </Section>
      </main>
      <SiteFooter />
    </>
  );
}
