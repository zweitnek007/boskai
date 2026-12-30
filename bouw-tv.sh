#!/bin/bash
# Maakt web/tv-klaar.js en .css voor de tv-pagina. Draaien na elke wijziging in toernooi*.js, qr.js, tv*.js of stijl.css
set -e;cd "$(dirname "$0")/web";ES=${ESBUILD:-$(command -v esbuild||ls /opt/npm-tools/node_modules/esbuild/bin/esbuild)}
(for f in tv-oud qr toernooi-motor toernooi koning tv;do cat $f.js;echo;echo ';';done)|"$ES" --loader=js --target=chrome58 --minify-whitespace --minify-syntax --log-level=error>tv-klaar.js
"$ES" stijl.css --target=chrome58 --minify --log-level=error>tv-klaar.css
