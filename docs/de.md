# Element Call

Videoanruf von der Türklingel öffnen: Die Integration erstellt einen privaten Jitsi-Meet- oder Element-Call-Raum und liefert den Link.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **Element Call** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container startet: Die Integration erscheint in der Liste.

## Konfiguration

Wählen Sie den **Videodienst** (Jitsi Meet oder Element Call) und die Adresse Ihres Servers. Die Standardwerte verweisen auf öffentliche Server; für eine rein lokale Lösung hosten Sie Jitsi Meet oder Element Call im eigenen Netz und tragen dessen Adresse (http oder https) ein. Jedem Raumnamen wird ein Zufallssuffix angehängt, ein Link ist also nicht zu erraten. Die Integration ruft selbst kein Netzwerk auf, sie baut nur Links. Die Schaltfläche **Testlink erzeugen** zeigt einen.

## Verwendung

Fügen Sie das Gerät **Video intercom** im Tab Erkennung hinzu. Einschalten öffnet einen Anruf und veröffentlicht den Link im Text **Call link**; Ausschalten beendet den Anruf.

## Szenen und Dashboards

- **Auslöser** _Videoanruf gestartet_: wird ausgelöst, wenn eine Person über den Schalter oder das Widget einen Anruf öffnet (Variablen: `url`, `room`, `provider`).
- **Aktion** _Videoanruf starten_: erstellt einen Raum und liefert `url`, `room` und `provider`, die Sie per Nachrichten-Aktion an Telefone senden. Typische Szene: Klingeltaste gedrückt, Videoanruf starten, Link senden. Sie löst keinen Auslöser aus, um Schleifen zu vermeiden.
- **Aktion** _Videoanruf beenden_: vergisst den aktuellen Link (Ausgabe `ended`).
- **Widget** _Video-Gegensprechanlage_: Anrufstatus, Link und Schaltflächen zum Starten oder Beenden. Die Schaltfläche _Beitreten_ braucht einen https-Server; sonst den angezeigten Link kopieren.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder öffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-element-call-jitsi-interphone-video/issues).
