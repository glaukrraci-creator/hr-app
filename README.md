# HR Portal

Ein vollständiges Web-Portal zur Verwaltung von Mitarbeitern: Mitarbeiterdaten,
Abteilungen, Kunden, Projekte, Aufgaben, Gehaltsabrechnungen, Urlaub,
Anwesenheit, Leistungsbeurteilungen, Dokumente und Ankündigungen.

## Stack
- Next.js (App Router) + TypeScript
- SQLite über Node's eingebautes `node:sqlite` (keine native Kompilierung nötig)
- JWT-Sessions in einem HTTP-only Cookie
- Tailwind CSS, lucide-react Icons, recharts für Diagramme, jsPDF für PDF-Export
- Oberfläche komplett auf Deutsch

## Neues Design (v3)

- Komplett neues Erscheinungsbild: Petrol + Signalgelb (Handwerk/Wasser), Schriften
  *Bricolage Grotesque* und *IBM Plex Sans* (lokal eingebunden, kein Internet nötig)
- Neuer Login mit Rohrleitungsplan-Animation und Ein-Klick-Demozugängen
- Admin-Übersicht als Einsatzzentrale: wer ist im Einsatz, wer ist eingestempelt,
  was wartet auf Freigabe (Urlaub direkt genehmigen), überfällige Aufgaben
- Mitarbeiter-Übersicht mit Ein-/Ausstempeln und Aufgaben annehmen/starten/abschließen
- Vollständig responsiv: auf dem Handy öffnet sich die Navigation als Menü,
  Tabellen scrollen seitlich
- Passwort ändern (Benutzermenü oben rechts), Beträge in Euro (oder CHF)

## Öffentliche Startseite (Verkaufsseite)

Wer die Adresse ohne Anmeldung öffnet, sieht eine Startseite auf Deutsch mit Funktionen,
Ablauf, Preisen, Fragen und Kontakt. Angemeldete Benutzer werden direkt in ihr Portal geleitet.

- Kontaktdaten und Preise ändern: `lib/site.ts`
- Screenshots ersetzen: `public/landing/*.jpg`
- Für **Kunden-Installationen** die Startseite ausblenden (dann leitet `/` direkt zum Login):
  `NEXT_PUBLIC_SHOW_LANDING=false`
- Demo-Daten für die Verkaufs-Demo einspielen (frische Datenbank):
  `python scripts/seed-demo.py http://localhost:3000`

## Konfiguration (optional, `.env.local`)

```
JWT_SECRET=ein-langer-zufälliger-text     # PFLICHT im Produktivbetrieb
NEXT_PUBLIC_CURRENCY=CHF                  # Standard: EUR
NEXT_PUBLIC_HIDE_DEMO=true                # blendet die Demo-Zugänge auf dem Login aus
INSECURE_COOKIES=true                     # nur wenn Sie ohne HTTPS testen (npm run start)
NEXT_PUBLIC_CONTACT_EMAIL=info@ihre-firma.ch   # zeigt den E-Mail-Button auf der Startseite
NEXT_PUBLIC_BRAND=Ihr Produktname         # Name in Kopfzeile und Fusszeile
NEXT_PUBLIC_SHOW_LANDING=false            # Kunden-Installation: Startseite ausblenden
```

## Erste Schritte

```bash
npm install
npm run dev
```

Öffnen Sie http://localhost:3000. Eine Datenbankdatei `hr.db` wird beim
ersten Start automatisch erstellt, zusammen mit zwei Demo-Konten:

- **Admin:** admin@company.com / admin123
- **Mitarbeiter:** mitarbeiter@company.com / mitarbeiter123

## Neue Funktionen in dieser Version

- **Firmenname & Logo** — unter Einstellungen anpassbar, erscheint in der
  Seitenleiste und auf exportierten PDFs
- **Benachrichtigungen** — Glocken-Symbol oben rechts mit ungelesener Anzahl;
  automatische Benachrichtigungen bei neuer Aufgabe, neuer Abrechnung,
  genehmigtem Urlaub, neuem Kommentar, etc.
- **Suche** — in Mitarbeiter-, Abteilungs-, Kunden-, Projekt- und
  Aufgabenlisten
- **Profilfotos** — für jeden Mitarbeiter hochladbar, erscheinen überall
  als Avatar statt generischem Icon
- **PDF-Export** — einzelne Gehaltsabrechnungen als PDF herunterladbar
  (nicht nur CSV-Berichte)
- **Elegante Bestätigungen** — Lösch-Dialoge und Erfolgsmeldungen als
  In-App-Toasts statt Browser-`alert()`/`confirm()`
- **Überarbeitetes Design** — neue Farbpalette (Indigo-Akzent), größere
  Radien, verfeinerte Schatten, Topbar mit Benachrichtigungen

## Funktionen

**Admin:** Übersicht mit Kennzahlen und Diagrammen, Mitarbeiter (mit Foto),
Abteilungen, Kunden, Projekte (mit Mitarbeiterzuweisung), Aufgaben
(Kanban-Board: Ausstehend → Angenommen → In Bearbeitung → Abgeschlossen,
mit Checkliste und Kommentaren), Gehaltsabrechnungen (mit PDF-Export),
Urlaubsanträge, Anwesenheit, Leistungsbeurteilungen, Dokumente,
Ankündigungen, Berichte (CSV-Export), Einstellungen (Firmenname/Logo).

**Mitarbeiter:** Übersicht, eigene Projekte, eigene Aufgaben (annehmen/
ablehnen/starten/abschließen, mit Checkliste und Kommentaren), eigene
Gehaltsabrechnungen (PDF), Urlaub beantragen, Ein-/Ausstempeln, eigene
Bewertungen, eigene Dokumente, Ankündigungen lesen.

Rollenbasierter Zugriff wird auf jeder API-Route durchgesetzt.

## Projektstruktur

```
app/
  api/            API-Routen, ein Ordner pro Ressource
  admin/          Admin-Seiten + Layout (geschützt, nur Admin)
  worker/         Mitarbeiter-Seiten + Layout (geschützt, nur Mitarbeiter)
  login/          Login-Seite
lib/
  db.ts               SQLite-Verbindung + vollständiges Schema + Demo-Daten
  auth.ts             JWT sign/verify, Session-Cookie-Hilfsfunktionen
  translations.ts     Sprachwörterbuch (Deutsch aktiv, EN/SQ vorbereitet)
  generateStubPdf.ts  PDF-Erzeugung für einzelne Gehaltsabrechnungen
components/
  Sidebar.tsx            Icon-Navigation mit dynamischem Firmenname/Logo
  TopBar.tsx             Obere Leiste mit Benachrichtigungsglocke
  NotificationBell.tsx   Dropdown mit Benachrichtigungen
  ToastProvider.tsx      Toast-Meldungen + Bestätigungsdialoge
  SearchInput.tsx        Wiederverwendbares Suchfeld
  Avatar.tsx             Profilfoto oder Platzhalter-Icon
  PageHeader.tsx         Einheitlicher Seitentitel + Aktion
  ...
```

## Sicherheitshinweise für den Produktivbetrieb

- Echte JWT_SECRET Umgebungsvariable setzen (nicht den Entwicklungsstandard)
- HTTPS verwenden, damit das Session-Cookie tatsächlich geschützt ist
- hr.db regelmäßig sichern
- Vor Veröffentlichung des Quellcodes (z.B. auf GitHub): Demo-Passwörter
  aus diesem README entfernen oder deutlich als "nur lokale Demo" markieren
