# Still & Stark

Lokale Vue-3-App für Tai-Chi-, Tai-Chi-Walking-, Stuhl-Yoga- und Yoga-Einheiten. Tai Chi, Walking und Yoga bieten je 30, Stuhl Yoga 26 Bewegungen; jede dauert eine Minute. Das Yoga-Programm enthält sitzende und liegende Mattenhaltungen wie Katze-Kuh, Kindhaltung, Kobra, Brücke und Savasana. In der Übungsvorschau lässt sich das vereinfachte 3D-Modell per Mausziehen oder Wischen drehen; Schaltflächen und Pfeiltasten bieten eine Alternative. Die Darstellung zeigt Grundhaltungen und ersetzt keine fachliche Anleitung. Eine gewählte Minutenzahl markiert die ersten Bewegungen. Unter „Bewegungen auswählen“ lassen sich einzelne Bewegungen hinzu- und abwählen; die Dauer entspricht der Anzahl. Ein Klick auf einen Bewegungsnamen zeigt vor dem Start eine Vorschau, ohne Auswahl oder Fortschritt zu ändern. Die gewählten Bewegungen laufen in der angezeigten Reihenfolge. Nach dem Start wechseln sie automatisch; nach Ablauf wird die Einheit gespeichert. Pause und Fortsetzen sind jederzeit möglich.

Alle Bewegungsarten sind in Aufwärmen, Training und Cooldown gegliedert (Stuhl Yoga mit angepassten Abschnittsnamen). Leichte, mittlere und schwere Übungen sind gekennzeichnet; Aufwärmen und Cooldown bleiben bewusst sanfter, schwere Varianten liegen im Trainingsblock. Die Intensität ist eine Orientierung und hängt von der Person ab. Stelle selbst Aufwärmen und Abschluss zusammen. Für Yoga-Bodenübungen eine rutschfeste Matte und bei Bedarf ein Kissen verwenden; nur dann auf den Boden gehen und aufstehen, wenn das sicher möglich ist. Eine sitzende Alternative und Pausen sind jederzeit in Ordnung. Für Standübungen einen stabilen Stuhl ohne Rollen verwenden, möglichst mit der Lehne an einer Wand. Atme natürlich weiter und unterbrich bei Schmerzen, Schwindel oder Unsicherheit.

Die Bewegungen sind auf Deutsch und in chinesischen Schriftzeichen benannt. Traditionelle Tai-Chi-Formen wie Wolkenhände werden hier vereinfacht und nicht als vollständige Form vermittelt. Die Namen anderer Bewegungen sind beschreibende chinesische Übersetzungen. Yoga stammt aus Indien; die chinesischen Namen der Yoga-Haltungen sind Übersetzungen, keine chinesischen Originalnamen.

Vor dem Start die Bewegungen und eine Wiederholungszahl zwischen 2 und 12 festlegen. Sie ist eine Orientierung, keine Messung: Die App zählt oder kontrolliert Bewegungen nicht. Bei Schmerzen, Schwindel oder Unsicherheit pausieren. Die letzte Auswahl jeder Bewegungsart wird pro Konto gespeichert. Während einer Einheit ist die Auswahl gesperrt; zum Ändern die Einheit verlassen. Beim Verlassen oder Neuladen wird der laufende Abschnitt angehalten; abgeschlossene Abschnitte bleiben für genau diese Zusammenstellung gespeichert, der aktuelle beginnt beim nächsten Start wieder mit 60 Sekunden. Wird eine frühere Zusammenstellung wieder gewählt, kann deren Fortschritt fortgesetzt werden. Bisherige Fortschritte der vorgegebenen 5-, 10- und 15-Minuten-Einheiten bleiben erhalten, wenn die jeweils ersten Bewegungen gewählt sind. Den Tab während der Einheit geöffnet lassen; Browser oder Betriebssystem können Timer und Stimmen im Hintergrund verzögern.

## Tagesübersicht

Die Navigation befindet sich oben. Auf großen Bildschirmen stehen links die aufklappbaren Eingaben, in der Mitte die Übungen und rechts die Ergebnisse; auf schmalen Bildschirmen werden die Bereiche untereinander angeordnet. Schritte werden als tägliche Gesamtzahl eingegeben und bei erneuter Eingabe ersetzt. Trainings können mit Namen und Dauer eingetragen werden; heute in der App abgeschlossene Einheiten erscheinen zusätzlich automatisch. Das eingegebene Gewicht aktualisiert das Profil. Frei formulierte Ziele bleiben bestehen, bis sie gelöscht werden, und können selbst als erledigt markiert werden.

Eine Mahlzeit kann mehrere Zutaten enthalten. Die App berechnet aus Gewicht und Energiegehalt die geschätzten Kalorien. Die lokalen Beispielwerte stammen aus konkreten Einträgen von `MY_APP/windows_app/app.py`; sie können je nach Produkt und Zubereitung abweichen. „Eigenes Lebensmittel“ erlaubt die Eingabe des Verpackungswerts in kcal pro 100 g für eine Zutat. Die Werte werden mit der Mahlzeit gespeichert, aber nicht der Lebensmittelliste hinzugefügt. Aus MY_APP werden weder Tagebucheinträge noch persönliche Daten übernommen. Die Anzeige ist keine Ernährungsempfehlung.

Schritte, manuelle Trainings und Mahlzeiten beziehen sich auf das heutige lokale Datum des Computers; Ziele und das aktuelle Profilgewicht sind nicht tagesgebunden. Einträge sind für jedes Konto getrennt und werden zusammen mit den anderen Kontodaten lokal unverschlüsselt gespeichert.

## Start

Voraussetzung ist Node.js 24 oder neuer. Im Ordner `ThaiChi`:

```powershell
npm install
npm run build
npm start
```

Danach `http://127.0.0.1:5190` öffnen und ein lokales Konto erstellen. Zum Vorlesen vor dem Start **Vorlesen einschalten** wählen. Über **Deutsche Stimme** und **Sprechtempo** kann man die auf dem Gerät verfügbaren Stimmen ausprobieren. Ob männliche und weibliche Stimmen angeboten werden und wie natürlich sie klingen, hängt vom Browser und den installierten Stimmen ab. Der Text bleibt immer sichtbar.

## Deployment (GitHub + Render)

Für den Zugriff vom Handy kann die App als Web Service bei Render betrieben werden:

1. Repository zu GitHub pushen.
2. In Render: **New +** → **Web Service** → GitHub-Repo verbinden.
3. Einstellungen:
   - Runtime: `Node`
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start`
4. Umgebungsvariablen setzen:
   - `NODE_ENV=production`
   - optional `ALLOWED_HOSTS=<deine-render-domain>`
5. Deploy starten und anschließend die erzeugte `https://...onrender.com`-URL am Handy öffnen.

Hinweis: Die SQLite-Daten liegen auf dem Server-Dateisystem. Ohne persistentes Volume können Daten bei Neustarts verloren gehen.

Alternativ kann **Still & Stark** im Projektstarter gestartet und geöffnet werden. Vorherige Installation und Build sind weiterhin nötig. Läuft die App bereits separat, muss sie vor dem Start über den Projektstarter beendet werden, da beide denselben Port 5190 verwenden.

## Daten und Datenschutz

Der Server lauscht nur auf diesem Computer. Name, E-Mail, freiwillige Körperdaten und Übungsfortschritt liegen in `data/taichi.sqlite`; diese Datenbank ist **nicht verschlüsselt**. Passwörter werden mit zufälligem Salt und scrypt gehasht, Sitzungen beim Serverneustart beendet. Schütze den Computerzugang und sichere den Datenordner privat. Ohne Sicherung gehen die Daten beim Löschen des Ordners verloren. Es gibt keinen Passwort-Zurücksetzen-Dienst.

Die App ist nur für lokale Nutzung gedacht: GitHub Pages kann das statische Frontend ausliefern, aber weder diesen Server noch die Datenbank betreiben. Ein späterer Onlinebetrieb benötigt einen separaten sicheren Backend-Dienst, HTTPS, Datenschutz- und Sicherheitskonzept und eine neue Bereitstellung. Daten und `data/` nicht auf GitHub veröffentlichen.

Die Übungen erfolgen freiwillig und ersetzen keine medizinische Beratung. Bei Schmerzen, Schwindel oder Unwohlsein pausieren; bei gesundheitlichen Fragen vorher ärztlichen Rat einholen.
