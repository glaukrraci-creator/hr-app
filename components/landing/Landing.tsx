import Link from "next/link";
import { ArrowRight, Check, Mail, MessageCircle, Phone } from "lucide-react";
import LogoMark from "@/components/LogoMark";
import OrderFlow from "@/components/landing/OrderFlow";
import { site, whatsappUrl, mailUrl } from "@/lib/site";

const W = "mx-auto w-full max-w-[1180px] px-5 sm:px-8";

function BrowserFrame({ src, alt, eager }: { src: string; alt: string; eager?: boolean }) {
  return (
    <div className="rounded-xl overflow-hidden border border-[#c3cfd2] bg-white" style={{ boxShadow: "0 28px 70px rgba(5, 25, 31, 0.35)" }}>
      <div className="h-8 flex items-center gap-1.5 px-3 border-b border-[#dce4e6]" style={{ background: "#eef2f3" }} aria-hidden="true">
        <span className="h-2.5 w-2.5 rounded-full" style={{ background: "#d3dcde" }} />
        <span className="h-2.5 w-2.5 rounded-full" style={{ background: "#d3dcde" }} />
        <span className="h-2.5 w-2.5 rounded-full" style={{ background: "#d3dcde" }} />
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} width={1440} height={900} className="block w-full h-auto" loading={eager ? "eager" : "lazy"} />
    </div>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="mt-5 space-y-2.5">
      {items.map((t) => (
        <li key={t} className="flex gap-3 text-[15.5px] text-[var(--ink-soft)]">
          <Check size={18} className="shrink-0 mt-[3px]" style={{ color: "var(--accent)" }} />
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}

function Feature({ title, intro, items, visual, flip }: { title: string; intro: string; items: string[]; visual: React.ReactNode; flip?: boolean }) {
  return (
    <div className="grid gap-10 lg:grid-cols-2 lg:gap-16 items-center">
      <div className={flip ? "lg:order-2" : ""}>
        <h3 className="text-[28px] sm:text-[32px] leading-tight" style={{ textWrap: "balance" }}>{title}</h3>
        <p className="mt-3 text-[16.5px] text-[var(--ink-soft)] max-w-[34rem]">{intro}</p>
        <Bullets items={items} />
      </div>
      <div className={flip ? "lg:order-1" : ""}>{visual}</div>
    </div>
  );
}

const faq = [
  { q: "Müssen wir etwas installieren?", a: "Nein. Das Portal läuft im Browser. Ihre Mitarbeiter erhalten einen Link und ihren persönlichen Zugang." },
  { q: "Wie lange dauert die Einrichtung?", a: "Rund zwei Wochen von Ihrer Bestätigung bis zum Start. Wir richten Firmenname, Logo, Zugänge und Ihre Mitarbeiterliste ein." },
  { q: "Berechnet das Portal Löhne und Sozialabzüge?", a: "Nein. Sie tragen die Beträge ein, die Sie berechnet haben (brutto, Abzüge, netto), und das Portal erstellt daraus die Abrechnung als PDF. AHV-, BVG- und Quellensteuer-Abzüge werden nicht automatisch berechnet." },
  { q: "Kann ich es zuerst ausprobieren?", a: "Ja. Sie erhalten einen Demo-Zugang mit Beispieldaten und sehen beide Seiten: die Verwaltung und die Mitarbeiter." },
  { q: "Gibt es Kundenrechnungen oder einen Kalender?", a: "Noch nicht. Beides ist als Erweiterung möglich und wird nach Aufwand umgesetzt." },
  { q: "Was kostet es nach dem Start?", a: `Der Betrieb und Support kostet optional CHF ${site.price.monthly} pro Monat und ist jederzeit auf Ende eines Monats kündbar.` },
];

export default function Landing() {
  return (
    <div style={{ background: "var(--bg)" }}>
      {/* ---------- Hero ---------- */}
      <section
        style={{
          background: "var(--petrol-900)",
          backgroundImage: "radial-gradient(rgba(255,255,255,0.07) 1.2px, transparent 1.2px)",
          backgroundSize: "24px 24px",
        }}
      >
        <header className={`${W} h-[72px] flex items-center justify-between`}>
          <Link href="/" className="flex items-center gap-3 min-w-0 shrink">
            <LogoMark size={34} label={site.brand} />
            <span className="font-display text-white text-[19px] truncate" style={{ fontWeight: 600 }}>{site.brand}</span>
          </Link>
          <nav className="hidden md:flex items-center gap-8 text-[14px]" style={{ color: "#b9d0d6" }} aria-label="Hauptnavigation">
            <a href="#funktionen" className="hover:text-white">Funktionen</a>
            <a href="#ablauf" className="hover:text-white">Ablauf</a>
            <a href="#preise" className="hover:text-white">Preise</a>
            <a href="#fragen" className="hover:text-white">Fragen</a>
          </nav>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-[14px] font-medium text-white hover:underline">Anmelden</Link>
            <span className="hidden sm:block"><a href="#kontakt" className="btn-primary">Demo anfordern</a></span>
          </div>
        </header>

        <div className={`${W} pt-10 pb-16 sm:pt-14 sm:pb-20 grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-10 items-center`}>
          <div>
            <h1 className="text-white text-[42px] sm:text-[54px] lg:text-[58px] leading-[1.04]" style={{ fontWeight: 600, textWrap: "balance" }}>
              Team, Aufgaben und Abrechnung an einem Ort.
            </h1>
            <p className="mt-5 text-[17px] sm:text-[18px] max-w-[30rem]" style={{ color: "#b9d0d6" }}>
              Das Betriebsportal für Unternehmen mit Mitarbeitern. Es ersetzt Excel-Listen, WhatsApp-Gruppen und Papierzettel.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#kontakt" className="btn-primary" style={{ minHeight: 50, paddingInline: "1.5rem", fontSize: 15 }}>
                Demo anfordern <ArrowRight size={17} />
              </a>
              <Link href="/login" className="inline-flex items-center justify-center gap-2 rounded-lg px-6 text-[15px] font-semibold text-white border border-white/25 hover:bg-white/10" style={{ minHeight: 50 }}>
                Portal ausprobieren
              </Link>
            </div>
            <p className="mt-5 text-[13.5px]" style={{ color: "#8fb0b8" }}>Läuft im Browser. Nichts zu installieren.</p>
          </div>
          <BrowserFrame src="/landing/dashboard.jpg" alt="Übersicht der Verwaltung: wer arbeitet woran, wer ist eingestempelt, was wartet auf Freigabe" eager />
        </div>
      </section>

      {/* ---------- Problem ---------- */}
      <section className="bg-white">
        <div className={`${W} py-16 sm:py-24 grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-20`}>
          <h2 className="text-[30px] sm:text-[38px] leading-tight" style={{ textWrap: "balance" }}>
            Heute läuft vieles über Excel, WhatsApp und Papier.
          </h2>
          <ul className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
            {[
              ["Wer hat die Aufgabe angenommen?", "Man muss nachfragen, weil es nirgends steht."],
              ["Wie viele Stunden waren es?", "Die Zeiten stehen auf Zetteln und werden am Monatsende zusammengesucht."],
              ["Wurde der Urlaub genehmigt?", "Der Antrag ist in einem Chat untergegangen."],
            ].map(([q, a]) => (
              <li key={q} className="py-5">
                <p className="font-display text-[19px]" style={{ fontWeight: 600 }}>{q}</p>
                <p className="mt-1 text-[15.5px] text-[var(--ink-soft)]">{a}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- Ablauf eines Auftrags ---------- */}
      <section id="ablauf" style={{ background: "var(--petrol-900)" }}>
        <div className={`${W} py-16 sm:py-24`}>
          <p className="text-[14px]" style={{ color: "var(--signal)" }}>Beispiel: Angebot für die Müller AG</p>
          <h2 className="text-white text-[30px] sm:text-[38px] leading-tight mt-2 max-w-[34rem]" style={{ textWrap: "balance" }}>
            So läuft eine Aufgabe, von der Zuweisung bis zum Abschluss.
          </h2>
          <div className="mt-12 sm:mt-16">
            <OrderFlow />
          </div>
        </div>
      </section>

      {/* ---------- Funktionen ---------- */}
      <section id="funktionen" className="bg-white">
        <div className={`${W} py-16 sm:py-24 space-y-20 sm:space-y-28`}>
          <Feature
            title="Aufträge, die niemand mehr vergisst"
            intro="Die Verwaltung weist Aufgaben zu und sieht auf einem Brett, wo jede Aufgabe steht."
            items={[
              "Aufgabe mit Priorität, Frist und Checkliste zuweisen",
              "Mitarbeiter nimmt an, startet und schliesst ab",
              "Kommentare direkt an der Aufgabe",
              "Überfällige Aufgaben fallen sofort auf",
            ]}
            visual={<BrowserFrame src="/landing/tasks.jpg" alt="Aufgabenbrett mit den Spalten Ausstehend, Angenommen, In Bearbeitung und Abgeschlossen" />}
          />
          <Feature
            flip
            title="Jeder Mitarbeiter hat seinen eigenen Bereich"
            intro="Mitarbeiter sehen ihre Aufgaben, erfassen ihre Zeit und beantragen Urlaub, alles an einem Ort."
            items={[
              "Ein- und Ausstempeln mit einem Klick",
              "Aufgaben annehmen, starten und abschliessen",
              "Urlaub beantragen und Abrechnungen als PDF laden",
              "Jeder sieht nur seine eigenen Daten",
            ]}
            visual={<BrowserFrame src="/landing/worker.jpg" alt="Bereich eines Mitarbeiters mit Zeiterfassung, Aufgaben und Abrechnung" />}
          />
          <Feature
            title="Team, Zeiten und Lohn an einem Ort"
            intro="Alles, was bisher in getrennten Dateien lag, hängt zusammen."
            items={[
              "Mitarbeiter mit Foto, Abteilung und Lohnart",
              "Gehaltsabrechnungen pro Periode, als PDF",
              "Berichte nach Monat und Abteilung, Export als CSV",
              "Kunden und Projekte mit zugewiesenen Mitarbeitern",
            ]}
            visual={<BrowserFrame src="/landing/team.jpg" alt="Mitarbeiterliste mit Abteilung, Lohnart und Status" />}
          />

          <div className="border-t border-[var(--line)] pt-12">
            <h3 className="text-[24px]">Ausserdem enthalten</h3>
            <ul className="mt-6 grid gap-x-10 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
              {["Abteilungen", "Urlaubsverwaltung mit Genehmigung", "Leistungsbeurteilungen", "Dokumente pro Mitarbeiter", "Ankündigungen und Benachrichtigungen", "Eigener Firmenname und Logo", "Passwort ändern", "Zwei Rollen: Verwaltung und Mitarbeiter", "Oberfläche auf Deutsch"].map((t) => (
                <li key={t} className="flex gap-3 text-[15.5px]">
                  <Check size={18} className="shrink-0 mt-[3px]" style={{ color: "var(--accent)" }} />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ---------- Start ---------- */}
      <section>
        <div className={`${W} py-16 sm:py-24`}>
          <h2 className="text-[30px] sm:text-[38px] leading-tight max-w-[32rem]" style={{ textWrap: "balance" }}>
            In rund zwei Wochen startklar.
          </h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {[
              ["Demo ansehen", "Sie erhalten einen Testzugang mit Beispieldaten und probieren beide Seiten aus."],
              ["Wir richten ein", "Firmenname, Logo, Zugänge und Ihre Mitarbeiterliste. Sie müssen nichts installieren."],
              ["Sie legen los", "Einschulung per Video-Anleitung, danach 30 Tage Support im Preis enthalten."],
            ].map(([t, d], i) => (
              <li key={t} className="border-t-[3px] pt-5" style={{ borderColor: i === 0 ? "var(--signal)" : "var(--line-strong)" }}>
                <p className="font-display text-[15px]" style={{ color: "var(--accent-dark)", fontWeight: 600 }}>Schritt {i + 1}</p>
                <p className="font-display text-[22px] mt-1" style={{ fontWeight: 600 }}>{t}</p>
                <p className="mt-2 text-[15.5px] text-[var(--ink-soft)]">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- Preise ---------- */}
      <section id="preise" className="bg-white">
        <div className={`${W} py-16 sm:py-24`}>
          <h2 className="text-[30px] sm:text-[38px] leading-tight max-w-[34rem]" style={{ textWrap: "balance" }}>
            Ein Preis nach Teamgrösse. Der Funktionsumfang ist immer derselbe.
          </h2>
          <div className="mt-10 card overflow-hidden max-w-[820px]">
            <div className="grid sm:grid-cols-2">
              {[
                ["Bis 10 Mitarbeiter", site.price.small],
                ["Bis 30 Mitarbeiter", site.price.medium],
              ].map(([label, price], i) => (
                <div key={label} className={`p-6 sm:p-8 ${i === 0 ? "sm:border-r border-b sm:border-b-0 border-[var(--line)]" : ""}`}>
                  <p className="text-[15px] text-[var(--ink-soft)]">{label}</p>
                  <p className="font-display mt-2" style={{ fontSize: 44, fontWeight: 600, lineHeight: 1 }}>CHF {price}</p>
                  <p className="mt-1.5 text-[14px] text-[var(--ink-soft)]">einmalig</p>
                </div>
              ))}
            </div>
            <div className="p-6 sm:p-8 border-t border-[var(--line)]" style={{ background: "var(--bg-2)" }}>
              <p className="text-[15.5px]">
                <strong>Betrieb und Support, optional:</strong> CHF {site.price.monthly} pro Monat für Hosting, regelmässige Datensicherung, Fehlerbehebung und Updates.
              </p>
              <p className="mt-4 text-[14.5px] text-[var(--ink-soft)]">
                Im Einmalpreis enthalten: Einrichtung mit Firmenname und Logo, Zugänge für Verwaltung und Mitarbeiter, Einschulung per Video-Anleitung und 30 Tage Support nach dem Start.
              </p>
            </div>
          </div>
          <p className="mt-4 text-[14px] text-[var(--ink-soft)]">Ab 31 Mitarbeitern auf Anfrage. Alle Preise netto in CHF.</p>
        </div>
      </section>

      {/* ---------- FAQ ---------- */}
      <section id="fragen">
        <div className={`${W} py-16 sm:py-24 grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20`}>
          <h2 className="text-[30px] sm:text-[38px] leading-tight">Häufige Fragen</h2>
          <div className="border-t border-[var(--line-strong)]">
            {faq.map((f) => (
              <details key={f.q} className="group border-b border-[var(--line-strong)]">
                <summary className="flex items-center justify-between gap-4 py-5 cursor-pointer list-none font-display text-[18px]" style={{ fontWeight: 600 }}>
                  {f.q}
                  <span className="text-[22px] leading-none transition-transform group-open:rotate-45" aria-hidden="true" style={{ color: "var(--accent-dark)" }}>+</span>
                </summary>
                <p className="pb-5 pr-8 text-[15.5px] text-[var(--ink-soft)]">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Kontakt ---------- */}
      <section id="kontakt" style={{ background: "var(--petrol-900)" }}>
        <div className={`${W} py-16 sm:py-24 grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-16 items-center`}>
          <div>
            <h2 className="text-white text-[32px] sm:text-[42px] leading-tight" style={{ textWrap: "balance" }}>Demo anfordern.</h2>
            <p className="mt-4 text-[17px] max-w-[32rem]" style={{ color: "#b9d0d6" }}>
              Schreiben Sie kurz, wie viele Mitarbeiter Sie haben. Sie erhalten einen Demo-Zugang und eine schriftliche Antwort auf Ihre Fragen.
            </p>
          </div>
          <div className="space-y-3">
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn-primary w-full" style={{ minHeight: 54, fontSize: 16 }}>
              <MessageCircle size={19} /> Per WhatsApp anfragen
            </a>
            {mailUrl && (
              <a href={mailUrl} className="inline-flex w-full items-center justify-center gap-2 rounded-lg text-[16px] font-semibold text-white border border-white/25 hover:bg-white/10" style={{ minHeight: 54 }}>
                <Mail size={19} /> Per E-Mail anfragen
              </a>
            )}
            <p className="flex items-center gap-2 text-[14px] pt-1" style={{ color: "#8fb0b8" }}>
              <Phone size={15} /> {site.phoneDisplay}
            </p>
          </div>
        </div>
      </section>

      <footer style={{ background: "#071f26" }}>
        <div className={`${W} py-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-[13.5px]`} style={{ color: "#8fb0b8" }}>
          <p>© {new Date().getFullYear()} {site.brand}. Entwickelt von {site.maker}, Softwareentwickler.</p>
          <Link href="/login" className="hover:text-white">Anmelden</Link>
        </div>
      </footer>
    </div>
  );
}
