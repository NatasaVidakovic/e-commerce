"""Copy real printable originals to Downloads, with geometry checks and a clear audit.

Run with the existing .local/catalog-tools directory on PYTHONPATH (trimesh).
"""
import argparse
import hashlib
import json
import shutil
from pathlib import Path

import trimesh

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
rows = json.loads((HERE / 'catalog.json').read_text(encoding='utf-8'))
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--destination', type=Path, required=True)
args = parser.parse_args()

# Validate every selected original before creating a delivery folder.
verified = []
for row in rows:
    if not row.get('localModelFolder') or not row.get('selectedFile'):
        continue
    source = (HERE / row['localModelFolder']).resolve()
    assert source.is_relative_to((HERE / 'models').resolve())
    selected = source / row['selectedFile']
    if not selected.is_file():
        continue
    mesh = trimesh.load_mesh(selected, process=True)
    bounds = [round(float(x), 3) for x in mesh.extents]
    assert mesh.is_watertight, row['slug']
    assert bounds[0] <= 220 and bounds[1] <= 220, (row['slug'], bounds)
    assert len(mesh.faces) > 0 and selected.stat().st_size > 84
    evidence = dict(boundsMm=bounds, watertight=True, triangles=len(mesh.faces),
                    sha256=hashlib.sha256(selected.read_bytes()).hexdigest())
    verified.append((row, source, selected, evidence))

assert len(verified) == sum(r['fileStatus'] == 'downloaded' for r in rows)
target = args.destination.resolve()
suffix = 2
while target.exists():
    target = args.destination.resolve().with_name(args.destination.name + '-' + str(suffix))
    suffix += 1
target.mkdir(parents=True)
packages = []
for row, source, selected, evidence in verified:
    section = '01-Aktivni-katalog' if row['isActive'] else '02-Povuceni-proizvodi'
    category = 'Vaze' if row['category'] == 'Vaze' else 'Odlaganje'
    folder = target / section / category / row['slug']
    originals = folder / 'Originalne-datoteke'
    originals.mkdir(parents=True)
    for item in source.iterdir():
        if item.is_file() and (item.suffix.lower() in {'.stl', '.3mf', '.blend'}
                               or item.name in {'LICENSE.txt', 'README.txt'}):
            shutil.copyfile(item, originals / item.name)
    printable = folder / ('ZA-STAMPU' + selected.suffix.lower())
    shutil.copyfile(selected, printable)
    assert hashlib.sha256(printable.read_bytes()).hexdigest() == evidence['sha256']
    (folder / 'Izvor.url').write_text('[InternetShortcut]\nURL=' + row['sourceUrl'] + '\n', encoding='utf-8')
    note = [f"# {row['name']}", '',
        'Status u prodavnici: ' + ('aktivan' if row['isActive'] else 'povučen — ' + row['archivalReason']), '',
        '## Datoteka za otvaranje u sliceru', '', printable.name,
        'Ovo je kopija stvarnog originalnog STL-a, bez izmjena geometrije.',
        'Originalni naziv: ' + selected.name,
        'Dimenzije X × Y × Z: ' + ' × '.join(str(x) for x in evidence['boundsMm']) + ' mm.',
        'Mreža je zatvorena (watertight) i X/Y staju na 220 × 220 mm.', '',
        '## Prije štampe', '',
        'Odaberi profil svog štampača i svoj PLA/PETG. Svaki dio se štampa jednom bojom; AMS nije potreban.',
        row['printNotes'],
        'Ovo nije G-code. Pregledaj slojeve, orijentaciju, vrijeme i potrošnju u svom sliceru.',
        'Dodatni 3MF-ovi u originalima mogu imati tuđe profile/više primjeraka; za svoj štampač kreni od ZA-STAMPU.stl.',
        'Geometrijska provjera nije fizički test štampe niti potvrda vodonepropusnosti.', '',
        '## Izvor i uslovi autora', '', row['sourceUrl'],
        'Autor: ' + row['designer'], 'Licenca: ' + row['license'],
        'Sačuvani su originalni LICENSE.txt i README.txt. Pročitaj ih prije izrade/prodaje.',
        'Dozvola za STL nije automatski dozvola za autorovu fotografiju.', '',
        'SHA-256 odabranog originala: ' + evidence['sha256']]
    if row['slug'] == 'curved-vaza':
        note += ['', 'Odabrana je varijanta sa zidom 2 mm: koristi običan način štampe.',
            'Spiral-Vase varijanta je alternativni puni oblik za spiral/vase način i nije provjereno vodonepropusna.',
            'Autor izričito traži vlastitu fotografiju otiska za prodaju; njegove fotografije nisu dio komercijalne licence.']
    (folder / 'UPUTSTVO.md').write_text('\n'.join(note) + '\n', encoding='utf-8')
    hashes = [hashlib.sha256(f.read_bytes()).hexdigest() + '  ' + str(f.relative_to(folder))
              for f in sorted(folder.rglob('*')) if f.is_file()]
    (folder / 'SHA256SUMS.txt').write_text('\n'.join(hashes) + '\n', encoding='utf-8')
    packages.append(dict(name=row['name'], slug=row['slug'], active=row['isActive'],
        folder=str(folder.relative_to(target)), printable=str(printable.relative_to(target)),
        sourceUrl=row['sourceUrl'], **evidence))

missing = [dict(name=r['name'], slug=r['slug'], sourceUrl=r['sourceUrl'],
                status=r['storefrontStatus'], reason=r['archivalReason'])
           for r in rows if r['fileStatus'] != 'downloaded']
(target / 'NEDOSTAJU-ORIGINALI.json').write_text(json.dumps(missing, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
(target / 'MANIFEST.json').write_text(json.dumps(packages, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
summary = ['# Nana — stvarni originali za 3D štampu', '',
    f"Preuzetih paketa: {len(packages)}. Bez lokalnog originala: {len(missing)}.", '',
    '01-Aktivni-katalog sadrži dostupne originalne modele aktivnih proizvoda.',
    '02-Povuceni-proizvodi sadrži sačuvani original povučenog proizvoda 158. Ostali proizvodi su vraćeni u katalog.',
    'U svakom folderu otvori ZA-STAMPU.stl i pročitaj UPUTSTVO.md. Sve izvorne varijante i licence su u Originalne-datoteke.',
    'Za 73 nedostajuća originala postoji samo popis NEDOSTAJU-ORIGINALI.json; linkovi nisu predstavljeni kao datoteke za štampu.',
    'Nema G-code datoteka ni tvrdnje da su komadi fizički testirani. Pripremi ih za svoj štampač 220 × 220 mm u sliceru.',
    'Autor vaze ne dozvoljava korištenje svojih fotografija za prodaju otisaka; napravi fotografiju vlastitog otiska prije objave prodajnih slika.', '',
    '## Sačuvani paketi', '']
summary += [f"- {p['name']} — {p['printable']}" for p in packages]
(target / 'PROCITAJ-PRVO.md').write_text('\n'.join(summary) + '\n', encoding='utf-8')
report = dict(destination=str(target), packages=packages, missingCount=len(missing))
(ROOT / '.local/catalog-research/downloads-export.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(json.dumps(dict(destination=str(target), packages=len(packages), missingOriginals=len(missing)), ensure_ascii=True))
