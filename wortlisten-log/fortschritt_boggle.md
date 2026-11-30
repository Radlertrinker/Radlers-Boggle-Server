# Fortschritt Wortliste „Radlers Boggle“

**Wortlisten-Datei:** `woerter.txt` (geladen von `index.html`)

## Regeln (Kurzfassung)
- nur deutsche Wörter, Kleinbuchstaben, 3–16 Buchstaben, ß → ss, Umlaute bleiben
- keine Vornamen, Eigennamen, Abkürzungen; Städte und Länder erlaubt
- alle Beugungsformen erlaubt; kein Dialekt, keine Umgangssprache
- `woerter_nsfw.txt` wird NIE angefasst

## Paketgrenzen (festgelegt am 2026-11-29, unverändert verwenden)
Sortierung: Kleinschreibung, ä/ö/ü wie a/o/u einsortiert (nach dem Grundbuchstaben), ß wie ss.

**A-M** (137672 Wörter beim Festlegen)

- Paket 1: Aachen – Basics (19667 Wörter)
- Paket 2: Basie – Defekten (19667 Wörter)
- Paket 3: defekter – fand (19668 Wörter)
- Paket 4: Fandango – geweihten (19667 Wörter)
- Paket 5: Geweine – Infrastrukturen (19668 Wörter)
- Paket 6: Infrastrukturinvestition – Küstenverteidigung (19667 Wörter)
- Paket 7: Küstenvolk – Música (19668 Wörter)

**N-Z** (101958 Wörter beim Festlegen)

- Paket 1: na – Platzgeld (14565 Wörter)
- Paket 2: Platzgestaltung – Rpf (14565 Wörter)
- Paket 3: rtr – Siederei (14566 Wörter)
- Paket 4: Siedesalz – Switch (14565 Wörter)
- Paket 5: switchen – Ursulinen (14566 Wörter)
- Paket 6: Ursuppe – Wasserpegel (14565 Wörter)
- Paket 7: Wasserperle – Zé (14566 Wörter)

Nicht A–Z (z. B. Å/É am Anfang): other initial: 16 ['Åland', 'Århus', 'École', 'Édouard', 'Éireann', 'Émile', 'Équipe', 'Étang', 'Étienne', 'Étoile']

Hinweis: Ein Paket ist größer als 2.000 Wörter. Jeder Lauf prüft maximal 2.000 Wörter seines Pakets, beginnend mit dem ersten noch nicht geprüften Wort (siehe „Geprüft bis“ unten).

## Läufe

### 2026-11-29 – BEREINIGEN – Testlauf (Tag 0, behandelt als Tag 1 / Paket 1 A–M)
- Paket 1 (A–M), geprüft: `Aachen` – `Abschirmdienst` (2.000 Wörter)
- **Geprüft bis:** `Abschirmdienst` (nächster Lauf für Paket 1 A–M setzt danach fort)
- Entfernt: 203
- Hinzugefügt: 0 · In Kleinschreibung/ß→ss umgeschrieben: 952
- Unsichere Fälle (drin gelassen):
  - `Aare` – Flussname (Eigenname) oder Plural von Aar
  - `Aargau` – Kanton, kein Land/keine Stadt
  - `Abbasiden` – Dynastiename
  - `Abenaki` – Volksname
  - `abbussen` – evtl. Tippfehler für abbüssen
  - `abecelich` – unbekannt
  - `abeggen` – selten
  - `abgeizen` – evtl. Tippfehler
  - `abklieren` – unbekannt
  - `abliebeln` – unbekannt
  - `Abschach` – unbekannt
  - `Abschein` – unbekannt
  - `Abgablung` – seltene Variante
  - `abmarachen` – regional/umgangssprachlich
  - `Abschiebeknast` – umgangssprachlich
  - `abnibbeln` – salopp
  - `abmurksen` – salopp
  - `Abi` – Kurzwort (Schülersprache)

### 2026-11-30 – ERGAENZEN – Tag 1 / Paket 1 (A–M: Aachen – Basics)
- Bearbeiteter Bereich: `Aachen` – `Abschirmdienst` (der bereits bereinigte Teil von Paket 1; der Rest des Pakets ist noch nicht bereinigt und gemischt geschrieben, daher dort noch nichts ergänzt)
- **Ergänzt bis:** `Abschirmdienst` (der nächste ERGAENZEN-Lauf für Paket 1 A–M setzt danach fort)
- **Geprüft bis** (BEREINIGEN) bleibt unverändert: `Abschirmdienst`
- Entfernt: 0 · Hinzugefügt: 131
- Ergänzt wurden fehlende Beugungsformen: Adjektivendungen (-e/-en/-er/-es/-em, z. B. abartig, abbaubar, abfällig, abergläubisch, aberwitzig, abermalig, abscheulich, abschätzig, abgründig, abgöttisch, abrufbar, ablesbar), Pluralformen auf -ungen (z. B. abänderungen, abbuchungen, abdichtungen, abgrenzungen, ablehnungen, abschaffungen) und weibliche Pluralformen auf -innen (abiturientinnen, abonnentinnen, abenteurerinnen, abfahrerinnen). Alle gegen die Entfernt-Datei abgeglichen.
- Sortierung: Neue Wörter wurden in den bereinigten, sortierten Bereich einsortiert (ä/ö/ü wie a/o/u, ß wie ss). Der unbereinigte Rest der Datei wurde nicht umsortiert, damit die Paketgrenzen stabil bleiben. Keine Duplikate.
- Unsichere Fälle: keine neuen. Bewusst nicht ergänzt wurden Beugungsformen zu unsicheren oder seltenen Grundwörtern (z. B. aalig, aasig, abecelich, abdachig, abgünstig, abgablung) und Plurale, die kaum gebräuchlich sind (z. B. abendkleidungen, abfalltrennungen).
