# Canal+ (décodeur)

Steuern Sie Ihren Canal+ UHD / G9 Decoder in Gladys über das lokale Netz (ohne Cloud).

## Installation

Öffnen Sie in Gladys **Integrationen** und den Store für externe Integrationen, suchen Sie **Canal+ (décodeur)** und klicken Sie auf **Installieren**.

## Konfiguration

Tragen Sie die **Adresse des Decoders** ein (IP-Adresse in Ihrem Netz; im Router reservieren, damit sie sich nicht ändert). Port und Befehlspfad müssen nur geändert werden, wenn Ihr Gerät andere nutzt. Klicken Sie auf **Verbindung testen**.

> Wichtig: Canal+ veröffentlicht keine offizielle lokale API. Diese Integration sendet die Fernbedienungstasten per HTTP nach dem Muster französischer Provider-Boxen. Sie wurde nicht an einem echten G9 geprüft: Schlägt der Test fehl, passen Sie Port und Pfad an und berichten Sie in einem Issue.

## Nutzung

Das Gerät **Canal+ decoder** bietet einen Ein/Standby-Schalter (Status minütlich gelesen) und einen Sensor „erreichbar“.

## Szenen und Dashboards

- **Auslöser**: Decoder ein- oder ausgeschaltet (Filter nach neuem Zustand), Decoder nicht erreichbar.
- **Aktionen**: Fernbedienungstaste drücken (Ein/Aus, Lautstärke, Kanäle, Pfeile, OK, Zurück, Menü, Wiedergabe/Pause) und Decoder ein- oder ausschalten (prüft das Ergebnis).
- **Widget** „Canal+ Decoder“: Live-Status, Adresse und Tasten für Ein/Aus, Stumm und Lautstärke.

## Hilfe

Fragen oder Probleme? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder öffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-canal-decodeur/issues).
