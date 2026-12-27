#!/usr/bin/env python3
"""Écrit v2/js/i18n.js à partir de v2/outils/langues.txt (français ¦ anglais ¦ néerlandais ¦ espagnol ¦ japonais)."""
import json, re, sys, pathlib
ici = pathlib.Path(__file__).resolve().parent
js = ici.parent / "js" / "i18n.js"
cle = lambda t: t.replace("\u00a0", " ").replace("’", "'")
D = {}
for n, l in enumerate((ici / "langues.txt").read_text(encoding="utf8").split("\n"), 1):
    if not l.strip() or l.startswith("#"): continue
    p = l.split(" ¦ ")
    if len(p) != 5: sys.exit(f"ligne {n} : il faut 5 langues, il y en a {len(p)}")
    if cle(p[0]) in D and D[cle(p[0])] != p[1:]: sys.exit(f"ligne {n} : phrase déjà traduite autrement : {p[0]}")
    D[cle(p[0])] = p[1:]
s = js.read_text(encoding="utf8")
bloc = "{\n" + ",\n".join(json.dumps(k, ensure_ascii=False) + ": " + json.dumps(v, ensure_ascii=False) for k, v in D.items()) + "\n}"
s = re.sub(r"/\*DICO\*/\{.*?\n?\};", lambda m: "/*DICO*/" + bloc + ";", s, count=1, flags=re.S)
js.write_text(s, encoding="utf8")
print(len(D), "phrases")
