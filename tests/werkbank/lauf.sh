#!/bin/bash
# lauf.sh NAME [breite höhe spalten bildhöhe]: spielt werkbank/NAME.js und legt den Bogen nach tests/ausgabe/bogen_NAME.jpg
cd "$(dirname "$0")/.."; mkdir -p ausgabe
cat werkbank/kopf.js "werkbank/$1.js" > "ausgabe/$1_ganz.js"
timeout ${ZEIT:-600} node szenen.js "$1" "ausgabe/$1_ganz.js" ${2:-480} ${3:-320}
python3 werkbank/bogen.py "$1" ${4:-3} ${5:-500}
