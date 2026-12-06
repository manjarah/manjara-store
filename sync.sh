#!/bin/sh
# ينسخ ملفات المتجر من مجلد العمل إلى مجلد النشر
set -e
D=/home/claude/deploy/public; W=/home/claude/work
mkdir -p $D/photos/s
cp $W/og.jpg $W/index.html $W/app.js $W/engine.js $W/logo.png $W/mark.png $D/
cp $W/photos/*.jpg $D/photos/
cp $W/photos/s/*.jpg $D/photos/s/
cp /home/claude/deploy/admin/admin.html /home/claude/deploy/admin/logo-light.png /home/claude/deploy/admin/admin.webmanifest $D/
