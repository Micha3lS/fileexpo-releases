# FileExpo für Windows 11

FileExpo ist ein Dateimanager für Windows 11 x64 mit Tabs, zwei Ordnern nebeneinander, lokaler Suche und Dateivorschau.

[Downloads und Versionshinweise](https://github.com/Micha3lS/fileexpo-releases/releases)

## Installieren

1. Im gewünschten Release das Paket `FileExpo-Setup-x64.zip` herunterladen und in einen leeren Ordner entpacken. Es enthält das Setup und die zugehörige Signaturdatei.
2. Laufende Dateiaktionen abschließen und FileExpo schließen. Beide Dateien im selben Ordner lassen und `FileExpo-Setup-x64.exe` öffnen. Die Installation gilt für das aktuelle Windows-Konto.
3. Über das Startmenü öffnen. Die Zuordnung von Ordnern und Win+E ist optional und lässt sich wieder zurücknehmen.

Falls noch keine Vorabversion angezeigt wird, steht gerade kein öffentlicher Download bereit. Die automatisch erzeugten Quellarchive dieses Verteilungsprojekts enthalten keine installierbare App.

## Updates

Unter **Strg+Komma → Updates → Check for updates** nach neuen Versionen suchen. **Download** lädt das Paket und prüft Version, Prüfsumme und Signatur. **Install and restart** übernimmt das Update nach dem Abschluss laufender Dateiaktionen. Dafür ist kein GitHub-Konto erforderlich.

Beim Wechsel von einer älteren Installation ohne öffentliche Updates das Setup-Paket einmal wie oben beschrieben manuell öffnen. Die portable Ausgabe lässt sich separat entpacken und wird manuell aktualisiert.

## Signaturen der Vorschau

Die Vorabversionen haben eine separate FileExpo-Signatur. Windows kann beim ersten Start einen unbekannten Herausgeber anzeigen, da diese Signatur kein Authenticode-Zertifikat ist. Nur Pakete aus einer vertrauenswürdigen Quelle verwenden. Für wichtige Daten unabhängige Sicherungen vorhalten.

Der [öffentliche Prüfschlüssel](FileExpo-Preview-Public.pem) ist im Programm hinterlegt. Sein SHA-256-Fingerabdruck im DER-Format (SubjectPublicKeyInfo) lautet

```text
6468d0faffe47ad644cd751c393636b72a66169f134ab827a40924102b7bdcb5
```
