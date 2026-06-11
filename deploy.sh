#!/usr/bin/env bash
# Deployt dist/ha-mass-card.js per docker cp in den HA-Container.
# Umgebungsvariablen (alle optional, Defaults für lokales Setup):
#   HA_HOST       SSH-Ziel, z.B. "user@192.168.1.100"  (default: ingo@192.168.2.102)
#   HA_CONTAINER  Docker-Containername                  (default: homeassistant)
#   HA_WWW        Pfad im Container zum www-Verzeichnis (default: /config/www)
#
# Nutzung: ./deploy.sh

set -e

HA_HOST="${HA_HOST:-ingo@192.168.2.102}"
HA_CONTAINER="${HA_CONTAINER:-homeassistant}"
HA_WWW="${HA_WWW:-/config/www}"

echo "▶ Build..."
npm run build

echo "▶ Kopiere dist/ha-mass-card.js zum Server..."
scp dist/ha-mass-card.js "${HA_HOST}:/tmp/ha-mass-card.js"

echo "▶ docker cp in Container ${HA_CONTAINER}:${HA_WWW}/..."
ssh "$HA_HOST" "docker cp /tmp/ha-mass-card.js ${HA_CONTAINER}:${HA_WWW}/ha-mass-card.js && rm /tmp/ha-mass-card.js"

echo "✓ Fertig. Browser-Cache leeren (Strg+Shift+R)."
echo "  Lovelace-Ressource: /local/ha-mass-card.js (Typ: JavaScript-Modul)"
