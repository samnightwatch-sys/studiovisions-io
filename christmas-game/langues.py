#!/usr/bin/env python3
"""Construit le jeu en néerlandais, espagnol et japonais à partir de la version anglaise.
   python3 christmas-game/langues.py  ->  christmas-game/nl, es, ja
   Les phrases : christmas-game/textes.txt. Tout ce qui diffère entre index.html (français) et en/index.html est un texte à traduire ;
   s'il manque une traduction, le script s'arrête et dit laquelle."""
import re, sys, pathlib
H = pathlib.Path(__file__).resolve().parent
D = {}
for n, l in enumerate((H / 'textes.txt').read_text(encoding='utf8').split('\n'), 1):
    if not l or l.startswith('#'): continue
    p = l.split(' ¦ ') if ' ¦ ' in l else [l]
    if len(p) != 4: sys.exit(f'textes.txt ligne {n} : {len(p)} langues au lieu de 4')
    D[p[0]] = p[1:]
tok = lambda s: re.findall(r"'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\"[^\"]*\"|>[^<>{}]+<|[^'\"`<>]+|[<>'\"`]", s)
FR = (H / 'index.html').read_text(encoding='utf8').split('\n')
EN = (H / 'en/index.html').read_text(encoding='utf8').split('\n')
assert len(FR) == len(EN), 'les deux versions n’ont plus le même nombre de lignes'
# les mots identiques en français et en anglais, à traduire quand même : (texte exact du code, nl, es, ja)
COMMUN = [("' points'", "' punten'", "' puntos'", "' 点'"), ("<h1>PAUSE</h1>", "<h1>PAUZE</h1>", "<h1>PAUSA</h1>", "<h1>一時停止</h1>"), ("Ⅱ PAUSE", "Ⅱ PAUZE", "Ⅱ PAUSA", "Ⅱ 一時停止"),
 ("pause:'PAUSE'", "pause:'PAUZE'", "pause:'PAUSA'", "pause:'一時停止'"), ("vibrate:'Vibration'", "vibrate:'Trillen'", "vibrate:'Vibración'", "vibrate:'振動'"), ("score:'SCORE'", "score:'SCORE'", "score:'PUNTOS'", "score:'スコア'"),
 ("'PIXEL','CLIENT'", "'PIXEL','KLANT'", "'PÍXEL','CLIENTE'", "'ピクセル','クライアント'"), ("'TEMPLATE','GRINCH'", "'TEMPLATE','GRINCH'", "'PLANTILLA','GRINCH'", "'テンプレート','グリンチ'"),
 ("'SABOTAGE':", "'SABOTAGE':", "'SABOTAJE':", "'妨害':"), ("<b>DUEL</b>", "<b>DUEL</b>", "<b>DUELO</b>", "<b>対戦</b>"), ("'DUEL 2P'", "'DUEL 2P'", "'DUELO 2J'", "'二人対戦'"), ("'ARCADE'", "'ARCADE'", "'ARCADE'", "'アーケード'"),
 ("<span>SCORE <b>", "<span>SCORE <b>", "<span>PUNTOS <b>", "<span>スコア <b>"), ("PERFECT ×", "PERFECT ×", "PERFECTO ×", "パーフェクト ×"), ("Combo ×", "Combo ×", "Combo ×", "コンボ ×"), ("'NEW BEST':'BEST'", "'NIEUW RECORD':'RECORD'", "'NUEVO RÉCORD':'RÉCORD'", "'自己ベスト更新':'自己ベスト'"),
 ("<p>Question '", "<p>Vraag '", "<p>Pregunta '", "<p>質問 '"), ("'Pause'", "'Pauze'", "'Pausa'", "'一時停止'"), ("'PHASE 1'", "'FASE 1'", "'FASE 1'", "'フェーズ1'"), ("'PHASE 2'", "'FASE 2'", "'FASE 2'", "'フェーズ2'"), ("'SECRET / +100 POW'", "'GEHEIM / +100 POW'", "'SECRETO / +100 POW'", "'シークレット / +100 POW'"),
 ("'HAPPY NEW YEAR!'", "'GELUKKIG NIEUWJAAR!'", "'¡FELIZ AÑO NUEVO!'", "'HAPPY NEW YEAR!'"), ("ink('RANK '", "ink('RANG '", "ink('RANGO '", "ink('ランク '"), ('aria-label="Pause"', 'aria-label="Pauze"', 'aria-label="Pausa"', 'aria-label="一時停止"')]
manque = []
def mot(t, ligne, i, fr):
    """un morceau de texte sans balise"""
    k = t.replace("\\'", "'")
    d = D.get(f'{ligne}:{k}') or D.get(k)
    if d: return d[i]
    if not re.search(r'[A-Za-z]{2}|^[!,]$', k) or t in fr: return t
    manque.append(f'{ligne}: {t}'); return t
def morceau(q, p, ligne, i, code):
    if 'christmas-game/en/share.jpg' in q or q.strip('\'"') == '../art/' or 'cover.webp' in q: return q
    if 'christmas-game/en/' in q: return q.replace('christmas-game/en/', f'christmas-game/{code}/')
    if q in ('"en"',): return f'"{code}"'
    g = q[0] if q[0] in '\'"`>' else ''; f = '<' if g == '>' else g; c = q[len(g):len(q) - len(f)] if g else q
    if '<' in c or '>' in c or '="' in c:      # du code HTML : seuls les textes et les attributs parlants changent
        out = []
        for x in re.split(r"(<[^>]*>|^[^<>]*\">|<[^>]*$|\"[^\"<>]*=\"$|'[^']*')", c):
            if not x: continue
            m = re.match(r"^'(.*)'$", x, re.S)
            if m: x = "'" + mot(m.group(1), ligne, i, p).replace("'", "\\'") + "'"
            elif x[0] == '<' or x.endswith('">') or x.endswith('="'): x = re.sub(r'((?:aria-label|placeholder|alt)=")([^"]*)', lambda m: m.group(1) + mot(m.group(2), ligne, i, p), x)
            else: x = mot(x, ligne, i, p)
            out.append(x)
        c = ''.join(out)
    elif g == '>' and "'" in c and re.search(r"\?'", c): c = re.sub(r"'([^']*)'", lambda m: "'" + mot(m.group(1), ligne, i, p) + "'", c)
    else: c = mot(c, ligne, i, p)
    if g == "'" : c = re.sub(r"(?<!\\)'", "\\'", c)
    return g + c + f
for i, code in enumerate(('nl', 'es', 'ja')):
    R = []
    for n, (x, y) in enumerate(zip(FR, EN), 1):
        if x == y: R.append(y); continue
        if n == 2:
            y = y.replace('<html lang="en">', f'<html lang="{code}">').replace('christmas-game/en/">', f'christmas-game/{code}/">')
            m = re.search(r'og:description" content="([^"]*)"', y); y = y.replace(m.group(1), D[m.group(1)][i])
            R.append(y); continue
        if "case'lang'" in y: R.append(y.replace("'fr'", "'en'").replace("location.href='../'", "location.href='../en/'")); continue
        X, Y = tok(x), tok(y); assert len(X) == len(Y), n
        R.append(''.join(q if p == q else morceau(q, p, n, i, code) for p, q in zip(X, Y)))
    T = '\n'.join(R)
    for a in COMMUN: T = T.replace(a[0], a[i + 1])
    (H / code).mkdir(exist_ok=True); (H / code / 'index.html').write_text(T, encoding='utf8')
if manque: sys.exit('Il manque :\n' + '\n'.join(sorted(set(manque))))
print('nl, es, ja : ok')
