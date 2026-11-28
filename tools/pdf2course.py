#!/usr/bin/env python3
"""Ski game – PDF FIS « Results » (course à 2 manches, géant/slalom) → course.json pour tools/results.js.
Usage : python3 tools/pdf2course.py W04 results.pdf > /tmp/course.json
Le départ (start1) vient de data/startlists.json (liste de la manche 1 : à récupérer AVANT). Vérifie les effectifs (classés + DNF2 + DNQ + DNF1 = partants).
Pour un super-G/descente (1 manche) le PDF a d'autres colonnes : adapter les regex (pas de DNQ, pas de DNF1)."""
import re, json, subprocess, sys, os
rid, pdf = sys.argv[1], sys.argv[2]
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
fis = json.load(open(os.path.join(root, 'data', 'fis-races.json')))[rid]
sl = json.load(open(os.path.join(root, 'data', 'startlists.json')))['races'][rid]['start']
txt = subprocess.run(['pdftotext', '-layout', pdf, '-'], capture_output=True, text=True).stdout
ranked, dnf2, dnq, dnqt, dnf1, mode = [], [], [], {}, [], 'rank'
for l in txt.splitlines():
    if 'DID NOT FINISH RUN 2' in l: mode = 'dnf2'; continue
    if 'DID NOT QUALIFY' in l: mode = 'dnq'; continue
    if 'DID NOT FINISH RUN 1' in l: mode = 'dnf1'; continue
    if mode == 'rank':
        m = re.match(r'\s*(\d+)\s+(\d+)\s+(\d+)\s+(.+?)\s+(\d{4})\s+([A-Z]{3})\s+\S+ \(\d+\)\s+\S+ \(\d+\)\s+(\d:\d\d\.\d\d)', l)
        if m: ranked.append(f"{m[1]} {m[2]} {m[3]} {m[4].strip()} {m[7]}")
    else:
        m = re.match(r'\s*(\d+)\s+(\d+)\s+(.+?)\s+(\d{4})\s+([A-Z]{3})\s*(\d:\d\d\.\d\d)?', l)
        if m and not l.strip().startswith('Rank'):
            b = int(m[1])
            if mode == 'dnf2': dnf2.append(b)
            elif mode == 'dnq': dnq.append(b); dnqt[str(b)] = m[6]
            else: dnf1.append(b)
n = len(ranked) + len(dnf2) + len(dnq) + len(dnf1)
if n != len(sl): sys.exit(f'Effectifs incohérents : {n} lignes pour {len(sl)} partants (DNS/DSQ à traiter à la main ?)')
print(json.dumps({'race': rid, 'fisRaceId': fis['raceid'], 'source': f"https://www.fis-ski.com/DB/general/results.html?sectorcode=AL&raceid={fis['raceid']}",
  'start1': '\n'.join(f"{r['bib']} {r['code']} {r['name']}" for r in sl), 'ranked': '\n'.join(ranked),
  'dnfBibs': dnf2 + dnf1, 'dnf1Bibs': dnf1, 'dnqBibs': dnq, 'dnqTimes': dnqt, 'dns': [], 'dsq': []}, ensure_ascii=False, indent=1))
