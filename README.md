# 📐 Lernplattform: Funktionsuntersuchung Grundkurs

Interaktive Web-App für Mathematik-Grundkurs Q1 (NRW) - 6 Lernstunden zur Funktionsuntersuchung

---

## 🚀 SCHNELLSTART

### Option 1: Lokal öffnen (Sofort)

1. **Alle Dateien in einen Ordner kopieren**
2. **`index.html` im Browser öffnen** (Doppelklick)
3. **Fertig!** 🎉

### Option 2: Mit lokalem Server (Empfohlen)

```bash
# Im Projektordner:
python -m http.server 8000

# Dann im Browser öffnen:
http://localhost:8000
```

**Warum Server?** Manche Browser blockieren localStorage bei `file://` URLs.

---

## 📁 DATEISTRUKTUR

```
lernplattform-web/
│
├── index.html                 # Landing Page - HIER STARTEN
├── style.css                  # Globales Styling
├── script.js                  # Haupt-JavaScript
│
├── stunden/
│   └── stunde-1.html         # Stunde 1: Bestand & Änderung
│       (stunde-2.html bis stunde-6.html kommen später)
│
├── js/
│   ├── storage.js            # LocalStorage Manager
│   ├── quiz.js               # Quiz-System
│   ├── flashcards.js         # Flash-Cards mit Spaced Repetition
│   └── progress.js           # Fortschritts-Tracking
│
└── README.md                 # Diese Datei
```

---

## ✨ FEATURES

### ✅ Kern-Features (Phase 1 - FERTIG!)

- ✅ **Responsive Landing Page** mit Fortschrittsübersicht
- ✅ **Stunde 1 komplett** mit interaktiven Elementen
- ✅ **Quiz-System** mit sofortigem Feedback
- ✅ **Fortschritts-Tracking** (localStorage)
  - Lernziele abhaken
  - Quiz-Ergebnisse speichern
  - Zeiterfassung
  - Streak-System
- ✅ **Desmos-Integration** (interaktive Graphen)
- ✅ **Mathematische Formeln** mit KaTeX

### 🎉 Erweiterte Features (FERTIG!)

- ✅ **Flash-Card-System** mit Leitner-Algorithmus (Spaced Repetition)
- ✅ **Speed-Challenge** (10 Aufgaben gegen die Zeit)
- ✅ **Dark Mode** (Toggle in Einstellungen)
- ✅ **Progressive Unlock** (Stunden freischalten nach Abschluss)

---

## 🎯 WIE ES FUNKTIONIERT

### 1. Landing Page (`index.html`)

- Zeigt alle 6 Stunden
- Fortschrittsanzeige
- Streak-Tracking
- Zugriff auf Tools (Flash-Cards, Speed-Challenge)

### 2. Lern-Stunden (`stunden/stunde-X.html`)

Jede Stunde enthält:
- **Lernziele** (abhakbare Checkliste)
- **4-6 Hauptteile** mit Erklärungen
- **Interaktive Elemente** (Desmos-Graphen, etc.)
- **Übungsaufgaben** mit Lösungen
- **Quiz** am Ende (4-5 Fragen)

### 3. Fortschritts-System

**Automatisch gespeichert:**
- Welche Lernziele abgehakt wurden
- Quiz-Antworten (richtig/falsch)
- Zeitaufwand pro Stunde
- Streak (Tage in Folge gelernt)

**Fortschritt berechnet sich aus:**
- 50% Lernziele abgehakt
- 50% Quiz richtig beantwortet

**Unlock-System:**
- Stunde 2 öffnet sich nach 75% in Stunde 1
- Stunde 3 nach Stunde 2, etc.

---

## 🎓 PÄDAGOGISCHES KONZEPT

### Didaktik

- **Vom Konkreten zum Abstrakten** (erst Beispiele, dann Formeln)
- **Multiple Repräsentationen** (Graphen, Formeln, Text, Tabellen)
- **Interaktive Elemente** (nicht nur lesen!)
- **Sofortiges Feedback** (Quiz, Checklisten)
- **Spaced Repetition** (Flash-Cards)

### Lernpsychologie

- **Cognitive Load Theory:** Nicht zu viel auf einmal
- **Growth Mindset:** Fehler als Lernchancen
- **Interleaving:** Gemischte Aufgabentypen
- **Retrieval Practice:** Aktives Abrufen (Quiz)

---

## 🛠️ TECHNOLOGIE

- **Vanilla JavaScript** (keine Frameworks nötig!)
- **KaTeX** für mathematische Formeln
- **Desmos API** für interaktive Graphen
- **LocalStorage** für Fortschritt
- **Responsive CSS** (Mobile-First)

**Keine Installation nötig!** Alles läuft im Browser.

---

## 🌐 HOSTING - 3 EINFACHE OPTIONEN

### Option 1: **Netlify** (Empfohlen - Am einfachsten)

1. **Account erstellen:** https://netlify.com (kostenlos)
2. **Drag & Drop:** Gesamten Ordner auf Netlify ziehen
3. **Fertig!** URL: `deine-app.netlify.app`

**Vorteile:**
- ✅ 100% kostenlos
- ✅ Automatisches HTTPS
- ✅ Globales CDN (schnell weltweit)
- ✅ Keine Konfiguration nötig

**Anleitung:**
```
1. https://app.netlify.com/drop
2. Ordner "lernplattform-web" ziehen
3. Warten (30 Sekunden)
4. Link teilen!
```

---

### Option 2: **Vercel** (Auch sehr einfach)

1. **Account erstellen:** https://vercel.com (kostenlos)
2. **"New Project"** → Ordner hochladen
3. **Deploy** → Fertig!

**Vorteile:**
- ✅ Kostenlos
- ✅ Sehr schnell
- ✅ Gute Performance

---

### Option 3: **GitHub Pages** (Für Entwickler)

```bash
# 1. GitHub Repository erstellen
# 2. Code pushen
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/DEIN-USERNAME/lernplattform.git
git push -u origin main

# 3. In Repository Settings:
# Settings → Pages → Source: main branch
# Fertig! URL: https://DEIN-USERNAME.github.io/lernplattform
```

**Vorteile:**
- ✅ Kostenlos
- ✅ Versionskontrolle
- ✅ Einfache Updates

---

## 🔧 ANPASSUNGEN & ERWEITERUNGEN

### Neue Stunde hinzufügen

1. Kopiere `stunden/stunde-1.html`
2. Benenne um zu `stunde-X.html`
3. Ändere Inhalt
4. Füge in `index.html` Card hinzu

### Eigene Flash-Cards hinzufügen

In `js/flashcards.js` → `loadDefaultCards()`:

```javascript
{ front: 'Deine Frage', back: 'Deine Antwort' }
```

### Design anpassen

In `style.css` → `:root`:

```css
--primary: #DEINE-FARBE;
```

---

## 📊 FORTSCHRITT VERWALTEN

### Fortschritt zurücksetzen

Landing Page → Tool-Card "Fortschritt zurücksetzen"

### Fortschritt exportieren

```javascript
// In Browser-Konsole (F12):
storage.exportData();
```

Lädt JSON-Datei mit allen Daten herunter.

### Fortschritt importieren

```javascript
// In Browser-Konsole:
// (Datei wird per Dialog ausgewählt)
const input = document.createElement('input');
input.type = 'file';
input.onchange = (e) => storage.importData(e.target.files[0]);
input.click();
```

---

## 🐛 TROUBLESHOOTING

### Problem: Fortschritt wird nicht gespeichert

**Lösung:** 
- Öffne mit lokalem Server (nicht `file://`)
- Oder: Andere Browser versuchen
- Prüfe: Cookies/LocalStorage erlaubt?

### Problem: Desmos-Graphen laden nicht

**Lösung:**
- Internet-Verbindung prüfen
- Desmos API lädt von CDN

### Problem: Formeln werden nicht angezeigt

**Lösung:**
- KaTeX lädt von CDN
- Internet-Verbindung prüfen

---

## 📚 NÄCHSTE SCHRITTE

### Ausbau der Plattform

- [ ] **Stunden 2-6** implementieren
- [ ] Mehr interaktive Elemente
- [ ] Video-Integrationen
- [ ] Übungsaufgaben-Generator
- [ ] Lehrer-Dashboard

### Content-Erweiterung

- [ ] Funktionsscharen
- [ ] Extremwertprobleme
- [ ] Kurvendiskussion komplett
- [ ] Abitur-Aufgaben

---

## ✅ CHECKLISTE: WAS IST FERTIG?

### Phase 1: MVP ✅

- [x] Landing Page mit Progress-Tracking
- [x] Stunde 1 komplett mit Inhalt
- [x] Quiz-System mit Feedback
- [x] LocalStorage-Integration
- [x] Desmos-Graph-Integration
- [x] Responsive Design

### Phase 2: Features ✅

- [x] Flash-Card-System (Leitner)
- [x] Speed-Challenge
- [x] Dark Mode
- [x] Streak-System
- [x] Progressive Unlock

### Phase 3: Content 🚧

- [ ] Stunde 2: Momentane Änderungsrate
- [ ] Stunde 3: h-Methode
- [ ] Stunde 4: Ableitungsfunktion
- [ ] Stunde 5: Ableitungsregeln
- [ ] Stunde 6: f und f' verstehen

---

## 💬 SUPPORT & FEEDBACK

**Fragen?** Öffne ein Issue auf GitHub oder kontaktiere mich direkt.

**Verbesserungsvorschläge?** Sehr gerne! Pull Requests willkommen.

---

## 📜 LIZENZ

Erstellt 2025 für Bildungszwecke.
Frei verwendbar für nicht-kommerzielle Zwecke.

---

## 🎉 VIEL ERFOLG BEIM LERNEN!

Die Plattform ist bereit. Jetzt liegt es an dir! 🚀

**Erste Schritte:**
1. `index.html` öffnen
2. Stunde 1 starten
3. Quiz abschließen
4. Stunde 2 freischalten!

**Tipp:** Aktiviere Dark Mode für spätes Lernen! 🌙
