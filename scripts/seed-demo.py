# Fills a FRESH database with realistic German demo data (employees, tasks, clients, projects, pay stubs ...).
# Usage: start the app (npm run dev), then run:  python scripts/seed-demo.py http://localhost:3000
# Needs:  pip install requests
import requests, base64, sys
B = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3000"

def login(email, pw):
    s = requests.Session()
    r = s.post(B + "/api/auth/login", json={"email": email, "password": pw})
    assert r.status_code == 200, (email, r.text)
    return s

def post(s, path, data):
    r = s.post(B + path, json=data)
    assert r.status_code < 300, (path, r.status_code, r.text)
    return r.json()

def put(s, path, data):
    r = s.put(B + path, json=data)
    assert r.status_code < 300, (path, r.status_code, r.text)
    return r.json()

admin = login("admin@company.com", "admin123")

# Departments (Vertrieb = 1 already exists from the built-in demo)
d_pro = post(admin, "/api/departments", {"name": "Projekte"})["id"]
d_ver = post(admin, "/api/departments", {"name": "Verwaltung"})["id"]
d_ven = 1

# Employees (Max Mustermann = 1 exists)
PW = "test12345"
emps = {}
def emp(key, email, name, title, dept, ptype, rate, start):
    emps[key] = post(admin, "/api/employees", {"email": email, "password": PW, "fullName": name, "jobTitle": title,
        "departmentId": dept, "payType": ptype, "payRate": rate, "startDate": start})["id"]
emp("julia", "julia.berger@company.com", "Julia Berger", "Projektleiterin", d_pro, "salary", 5200, "2024-02-01")
emp("stefan", "stefan.weber@company.com", "Stefan Weber", "Kundenberater", d_ven, "hourly", 26, "2023-06-15")
emp("anna", "anna.keller@company.com", "Anna Keller", "Büroleiterin", d_ver, "salary", 4800, "2022-09-01")
emp("daniel", "daniel.meier@company.com", "Daniel Meier", "Buchhalter", d_ver, "salary", 4500, "2025-01-13")
emps["max"] = 1
sess = {k: login(f"{e}@company.com", PW) for k, e in
        [("julia", "julia.berger"), ("stefan", "stefan.weber"), ("anna", "anna.keller"), ("daniel", "daniel.meier")]}
sess["max"] = login("mitarbeiter@company.com", "mitarbeiter123")

# Clients and projects
c_mu = post(admin, "/api/clients", {"name": "Müller AG", "contactPerson": "Herr Müller", "phone": "044 123 45 67", "email": "info@mueller-ag.ch", "address": "Bahnhofstrasse 24, 8001 Zürich"})["id"]
c_we = post(admin, "/api/clients", {"name": "Weber Consulting GmbH", "contactPerson": "Frau Weber", "phone": "043 555 12 30", "email": "kontakt@weber-consulting.ch"})["id"]
c_st = post(admin, "/api/clients", {"name": "Stadtwerke Beispiel AG", "contactPerson": "Herr Keller", "phone": "044 765 43 21", "email": "keller@stadtwerke-beispiel.ch"})["id"]
c_br = post(admin, "/api/clients", {"name": "Brunner Immobilien", "contactPerson": "Frau Brunner", "phone": "079 321 45 67"})["id"]
post(admin, "/api/projects", {"clientId": c_mu, "name": "Website-Relaunch Müller AG", "description": "Neuer Webauftritt mit Konzept, Design und Umsetzung.", "status": "active", "startDate": "2026-10-01", "employeeIds": [emps["julia"], emps["stefan"]]})
post(admin, "/api/projects", {"clientId": c_br, "name": "Jahresabschluss 2026", "description": "Vorbereitung und Abstimmung der Jahresabschlusszahlen.", "status": "active", "startDate": "2026-09-15", "employeeIds": [1, emps["daniel"]]})
post(admin, "/api/projects", {"clientId": c_we, "name": "Schulung Mitarbeiterportal", "description": "Einführung des neuen Portals für das gesamte Team.", "status": "planned", "startDate": "2026-10-20", "employeeIds": [1]})
post(admin, "/api/projects", {"clientId": c_st, "name": "Marktanalyse Q3", "description": "Auswertung der Marktdaten und Bericht.", "status": "completed", "startDate": "2026-08-03", "endDate": "2026-09-12", "employeeIds": [emps["daniel"]]})

# Tasks in different stages
def task(emp_key, title, desc, prio, due=None, checklist=None):
    return post(admin, "/api/tasks", {"employeeId": emps[emp_key], "title": title, "description": desc, "priority": prio, "dueDate": due, "checklist": checklist or []})["id"]
t_j = task("julia", "Konzept für Website-Relaunch fertigstellen", "Struktur, Design-Vorschläge und Zeitplan zusammenfassen.", "high", "2026-10-09",
           ["Struktur festlegen", "Design-Vorschläge einholen", "Zeitplan erstellen"])
t_s = task("stefan", "Offerte für Weber Consulting nachfassen", "Offene Fragen klären und einen Termin vereinbaren.", "medium", "2026-10-14", ["Kunden anrufen", "Termin vereinbaren", "Protokoll ablegen"])
t_d = task("daniel", "Rechnungen September prüfen", "Offene Posten abgleichen und Abweichungen melden.", "medium", "2026-10-02")
t_a = task("anna", "Monatsabrechnung vorbereiten", "Stunden aller Mitarbeiter zusammenstellen.", "low")
t_m2 = task("max", "Kundendaten im System aktualisieren", "Doppelte Einträge bereinigen und Adressen prüfen.", "high", None, ["Doppelte Einträge prüfen", "Adressen aktualisieren", "Ansprechpartner ergänzen"])
t_m3 = task("max", "Bericht Quartalszahlen erstellen", "Zahlen zusammenstellen und kurz kommentieren.", "medium", "2026-10-12")

put(sess["julia"], f"/api/tasks/{t_j}", {"action": "accept"})
put(sess["julia"], f"/api/tasks/{t_j}", {"action": "start"})
items = requests.Session()
items.cookies.update(sess["julia"].cookies)
chk = items.get(B + f"/api/tasks/{t_j}").json()["checklist"]
put(sess["julia"], f"/api/tasks/{t_j}/checklist", {"itemId": chk[0]["id"], "done": True})
post(sess["julia"], f"/api/tasks/{t_j}/comments", {"message": "Die Struktur steht, die Design-Vorschläge folgen morgen."})
post(admin, f"/api/tasks/{t_j}/comments", {"message": "Danke Julia. Bitte den Zeitplan bis Freitag ergänzen."})
put(sess["stefan"], f"/api/tasks/{t_s}", {"action": "accept"})
for a in ("accept", "start", "finish"):
    put(sess["anna"], f"/api/tasks/{t_a}", {"action": a})
put(sess["max"], f"/api/tasks/{t_m3}", {"action": "accept"})

# Attendance: three people clocked in now, plus history
for k in ("julia", "stefan", "anna"):
    post(sess[k], "/api/attendance", {"action": "clock_in"})
for day in ("2026-10-01", "2026-10-02", "2026-10-05"):
    for k in ("max", "julia", "stefan", "daniel", "anna"):
        post(admin, "/api/attendance", {"action": "manual", "employeeId": emps[k], "date": day,
             "clockIn": f"{day}T06:30:00.000Z", "clockOut": f"{day}T15:00:00.000Z", "hours": 8})

# Leave
l1 = post(sess["julia"], "/api/leave", {"leaveType": "vacation", "startDate": "2026-10-26", "endDate": "2026-10-30", "reason": "Herbstferien"})["id"]
l2 = post(sess["stefan"], "/api/leave", {"leaveType": "sick", "startDate": "2026-09-28", "endDate": "2026-09-29", "reason": "Grippe"})["id"]
l3 = post(sess["daniel"], "/api/leave", {"leaveType": "other", "startDate": "2026-10-12", "endDate": "2026-10-12", "reason": "Arzttermin"})["id"]
put(admin, f"/api/leave/{l2}", {"status": "approved"})

# Pay stubs over several months
pay = {"max": (2400, 410), "julia": (5200, 940), "stefan": (4300, 760), "daniel": (4500, 810), "anna": (4800, 870)}
months = [("2026-06-01", "2026-06-30"), ("2026-07-01", "2026-07-31"), ("2026-08-01", "2026-08-31"), ("2026-09-01", "2026-09-30")]
for i, (s, e) in enumerate(months):
    for k, (g, d) in pay.items():
        if k == "max" and s == "2026-07-01":
            continue  # already seeded
        post(admin, "/api/paystubs", {"employeeId": emps[k], "periodStart": s, "periodEnd": e, "grossPay": g + i * 40, "deductions": d + i * 6, "notes": ""})

# Reviews
post(admin, "/api/performance", {"employeeId": 1, "reviewPeriod": "Q2 2026", "rating": 4, "strengths": "Zuverlässig und genau bei der Arbeit.", "improvements": "Die Dokumentation könnte etwas schneller erfolgen.", "reviewerName": "Personalabteilung"})
post(admin, "/api/performance", {"employeeId": emps["julia"], "reviewPeriod": "Q3 2026", "rating": 5, "strengths": "Sehr gute Kundenkommunikation.", "improvements": "", "reviewerName": "Personalabteilung"})
post(admin, "/api/performance", {"employeeId": emps["stefan"], "reviewPeriod": "Q3 2026", "rating": 4, "strengths": "Schnell und freundlich im Kundenkontakt.", "improvements": "Mehr Austausch mit dem Büro.", "reviewerName": "Personalabteilung"})
post(admin, "/api/performance", {"employeeId": emps["daniel"], "reviewPeriod": "Q3 2026", "rating": 3, "strengths": "Gutes Fachwissen.", "improvements": "Termine besser einhalten.", "reviewerName": "Personalabteilung"})

# Documents and announcements
def doc(emp_id, title, name, text):
    post(admin, "/api/documents", {"employeeId": emp_id, "title": title, "fileName": name, "mimeType": "text/plain", "fileData": base64.b64encode(text.encode()).decode()})
doc(1, "Arbeitsvertrag", "Arbeitsvertrag_Mustermann.txt", "Arbeitsvertrag (Beispiel)")
doc(1, "Datenschutzerklärung 2026", "Datenschutz.txt", "Bestätigung der Datenschutzerklärung (Beispiel)")
doc(emps["julia"], "Arbeitsvertrag", "Arbeitsvertrag_Berger.txt", "Arbeitsvertrag (Beispiel)")
post(admin, "/api/announcements", {"title": "Betriebsferien über Weihnachten", "body": "Der Betrieb ist vom 24. Dezember bis 2. Januar geschlossen. Dringende Anliegen bitte per E-Mail."})
post(admin, "/api/announcements", {"title": "Neue Regelung für Homeoffice", "body": "Ab November gilt eine neue Regelung für Homeoffice. Details erhalten Sie von Ihrer Vorgesetzten oder Ihrem Vorgesetzten."})
print("SEED OK", emps)
