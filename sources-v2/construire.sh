#!/bin/sh
# Reconstruit assets/v2/idsr3d.js. Inutile pour publier le site : le fichier construit est dans le dépôt.
# Prérequis : npm install three@0 esbuild  (dans un dossier hors dépôt, indiqué par NODE_PATH)
cd "$(dirname "$0")" && NODE_PATH="${NODE_PATH:-./node_modules}" "${NODE_PATH:-./node_modules}/.bin/esbuild" index.js \
  --bundle --minify --format=iife --global-name=IDSR3D --target=es2019 --legal-comments=none --outfile=../assets/v2/idsr3d.js
