#!/usr/bin/env bash
# Rapatrie en local les visuels générés avec Higgsfield (modèle soul_location).
#
# Le site les charge par défaut depuis le CDN Higgsfield. Pour héberger les
# images avec le site — recommandé en production, le CDN n’ayant aucune
# garantie de durée :
#
#   1. bash assets/img/fetch-images.sh
#   2. dans assets/js/data.js, remplacer la constante CDN par '../img'
#
# (Ce script n’a pas pu être exécuté depuis l’environnement de développement :
#  sa politique réseau bloque le domaine du CDN.)

set -euo pipefail
cd "$(dirname "$0")"

CDN="https://d8j0ntlcm91z4.cloudfront.net/user_3H5fvobqtYumK8Ctvd5ZfFNWf0D"

declare -A FILES=(
  ["villa-oceane.png"]="hf_20260729_113722_f563b9b3-bb2d-4693-9adb-019c5574e61c.png"
  ["penthouse-corniche.png"]="hf_20260729_113725_425d3bdb-9ce0-4a2e-943b-4778d46a3259.png"
  ["villa-filaos.png"]="hf_20260729_113728_30b0767d-82a9-40fe-8e0b-6f9201d8be8b.png"
  ["duplex-plateau.png"]="hf_20260729_113731_a7179f97-4ff4-4281-ac82-059d49164eb2.png"
  ["residence-saly.png"]="hf_20260729_141546_533946e9-b57d-49aa-8def-6484cec74b2b.png"
  ["villa-mermoz.png"]="hf_20260729_113742_535cb65f-71a3-42be-bae1-3f689eee6a35.png"
  ["texture-marbre.png"]="hf_20260729_113744_35b6b4c1-196f-4a9e-81a6-d4dba3f942f7.png"
  ["suite-ngor.png"]="hf_20260729_113747_9bbb60de-3715-44a4-b663-1be3b839b497.png"
)

for local in "${!FILES[@]}"; do
  echo "→ $local"
  curl -sS -L --fail -o "$local" "$CDN/${FILES[$local]}"
done

echo
echo "✓ ${#FILES[@]} visuels téléchargés dans $(pwd)"
echo "  Pensez à convertir en WebP pour alléger la page :"
echo "  for f in *.png; do cwebp -q 82 \"\$f\" -o \"\${f%.png}.webp\"; done"
