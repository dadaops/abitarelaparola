#!/usr/bin/env bash
# Prepara l'intero sito per l'anteprima riservata: si carica a mano (FileZilla) nella cartella segreta
# prova-… su Tophost, senza passare da GitHub. Rispetto al sito vero: non indicizzabile, senza Analytics,
# archivio dei contatti separato (dati-iscrizioni-prova), niente foglio Google, brochure presa dal sito vero.
# Uso: scripts/prepara-anteprima.sh [cartella-di-uscita]
set -euo pipefail

out="${1:-/tmp/alp/anteprima}"
root="$(cd "$(dirname "$0")/.." && pwd)"
sito="https://www.abitarelaparola.it"

RECAPTCHA_SITE_KEY="" "$root/scripts/build.sh" "$sito" "$out" >/dev/null
rm -f "$out"/assets/*.pdf "$out/sitemap.xml" "$out/robots.txt" "$out/404.html"

find "$out" -name '*.html' | while read -r f; do
  sed -i.bak \
    -e 's|<meta name="robots" content="[^"]*">|<meta name="robots" content="noindex, nofollow">|' \
    -e 's|"\.\./assets/\([^"/]*\.pdf\)"|"/assets/\1"|g' \
    "$f"
  rm "$f.bak"
done
sed -i.bak -e "s|var GA = 'G-[A-Z0-9]*';|var GA = 'G-ANTEPRIMA';|" "$out/assets/js/sito.js"
sed -i.bak -e '/^ErrorDocument/d' -e 's|^<IfModule mod_headers.c>|<IfModule mod_headers.c>\
Header set X-Robots-Tag "noindex, nofollow"|' "$out/.htaccess"
rm "$out/assets/js/sito.js.bak" "$out/.htaccess.bak"

env -u GOOGLE_SCRIPT_URL -u RECAPTCHA_SECRET "$root/scripts/config-modulo.sh" "$out/api/config.php" "$sito" dati-iscrizioni-prova >/dev/null

# Controlli: se qualcosa non è come previsto, meglio fermarsi che caricare
if grep -L 'content="noindex, nofollow"' $(find "$out" -name '*.html') | grep .; then echo "Pagine indicizzabili" >&2; exit 1; fi
grep -q "'dati-iscrizioni-prova'" "$out/api/config.php"
! grep -rq 'G-LQWW7TVVDQ' "$out"
echo "Anteprima pronta in $out: carica il CONTENUTO della cartella dentro la cartella prova-… sul server."
