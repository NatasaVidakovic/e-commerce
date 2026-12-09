"""Regenerate the runtime catalogue, public credits and private costing report.

catalog.json is the editable source of truth. This script uses only the standard library.
"""
import json
from collections import Counter
from html import escape
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
rows = json.loads((HERE / 'catalog.json').read_text(encoding='utf-8'))
assert len(rows) <= 150 and len({r['slug'] for r in rows}) == len(rows)
active = [r for r in rows if r['isActive']]

for row in rows:
    images = ROOT / 'client/public/brand/nana/products/decor'
    if row['isActive']:
        assert (images / row['primaryImage']).is_file(), row['primaryImage']

(HERE / 'catalog.json').write_text(json.dumps(rows, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
seed_keys = ['name', 'description', 'price', 'category', 'slug', 'imageCount', 'primaryImage', 'personalizable', 'suggested', 'bestSelling', 'isActive', 'restoreQuantityInStock']
seed = []
for row in rows:
    piece = {k:row[k] for k in seed_keys}
    piece['previousNames'] = row.get('previousNames', [])
    gallery = row.get('galleryImages', [f"{row['slug']}-{n}.jpg" for n in range(1,row['imageCount']+1)])
    piece['galleryImages'] = list(dict.fromkeys([row['primaryImage'], *gallery]))
    if row['isActive']:
        assert all((images / filename).is_file() for filename in piece['galleryImages']), row['slug']
    seed.append(piece)
(ROOT / 'Infrastructure/Data/SeedData/nana-catalog.json').write_text(json.dumps(seed, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
assert sorted(r['homeOrder'] for r in rows) == list(range(len(rows)))
private_keys = ['sourceUrl', 'originalDesign', 'designer', 'license', 'material']
(ROOT / 'Infrastructure/Data/SeedData/nana-print-models.json').write_text(
    json.dumps({r['name']:{k:r[k] for k in private_keys} for r in rows}, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
public_keys = ['originalDesign', 'designer', 'license', 'material', 'imageKind', 'homeOrder', 'homeSize', 'homeGallery']
public = {r['name']:{k:r[k] for k in public_keys} for r in active}
dimension_labels = json.loads((ROOT / 'client/src/assets/i18n/sr.json').read_text(encoding='utf-8'))['NANA']['DIMENSIONS']
dimension_kinds = {'width', 'depth', 'height', 'diameter', 'baseDiameter', 'shadeDiameter', 'shadeHeight', 'shadeWidth', 'openingDiameter', 'openingDepth'}
for row in active:
    dimensions = row.get('dimensions')
    if not dimensions:
        continue
    assert dimensions['scalePercent'] == 100 and dimensions['status'] in {'complete', 'partial'}, row['slug']
    measurements = dimensions['measurements']
    assert measurements and len({m['kind'] for m in measurements}) == len(measurements), row['slug']
    assert all(m['kind'] in dimension_kinds and m['millimetres'] > 0 for m in measurements), row['slug']
    assert dimensions['evidence']['sourceUrl'] == row['sourceUrl'], row['slug']
    public[row['name']]['dimensions'] = {k:v for k,v in dimensions.items() if k != 'evidence'}
(ROOT / 'client/src/app/features/nana/nana-product-data.ts').write_text(
    "export interface NanaProductDimensions { status: 'complete' | 'partial'; scalePercent: number; measurements: readonly { kind: string; millimetres: number }[]; noteKey?: string; }\n\n"
    + "export interface NanaProductData { originalDesign: string; designer: string; license: string; material: string; imageKind: string; homeOrder: number; homeSize: 'large' | 'medium' | 'small'; homeGallery: boolean; dimensions?: NanaProductDimensions; }\n\n"
    + 'export const NANA_PRODUCT_DATA: Readonly<Record<string, NanaProductData>> = '
    + json.dumps(public, ensure_ascii=False, indent=2) + ';\n', encoding='utf-8')

for r in rows:
    folder = HERE / 'products' / r['slug']
    folder.mkdir(parents=True, exist_ok=True)
    (folder / 'Source.url').write_text('[InternetShortcut]\nURL=' + r['sourceUrl'] + '\n', encoding='utf-8')
    lines = [f"# {r['name']}", '', 'Status u prodavnici: ' + ('aktivan' if r['isActive'] else 'povučen — ' + r['archivalReason']), '', f"Dizajn: {r['originalDesign']} — {r['designer']}",
             f"Izvor: {r['sourceUrl']}", f"Licenca: {r['license']}", '', '## Štampa', '', r['printNotes'], '',
             f"Materijal: {r['material']}. Ploča: 220 × 220 mm.",
             f"Plan: {r['grams']:g} g, {r['hours']:g} h. Procjene za planiranje, nisu rezultat slicera za vaš štampač.",
             '', f"Status originala: {r['fileStatus']}", f"Provjera dimenzija: {r['bedVerification']}"]
    if r.get('localModelFolder'):
        lines += ['', 'Sačuvane datoteke: ../../' + r['localModelFolder']]
        if r.get('selectedFile'): lines += ['Odabrani STL: ' + r['selectedFile']]
    else:
        lines += ['', 'Originalni STL/3MF još nije lokalno preuzet. Link nije zamjena za datoteku.',
                  'Prije štampe: preuzeti original, izabrati odgovarajuću varijantu i provjeriti dimenzije, slojeve i potrošnju u sliceru.',
                  'MakerWorld traži prijavljen račun za preuzimanje; prijava se ne zaobilazi.']
    lines += ['', 'Izvorne napomene autora:', r['sourcePrintNotes'], '',
              r.get('licenseNotes', 'Postojeće komercijalne dozvole vlasnik je potvrdio 27.11.2026; dokumenti dozvola nisu pregledani.'),
              'Za nove CC modele: sačuvati navedene kredite i poštovati ShareAlike kada je primjenjivo.']
    if r.get('dimensions'):
        dimensions = r['dimensions']
        lines += ['', '## Potvrđene dimenzije pri 100% veličine', '']
        lines += [f"- {dimension_labels[m['kind']]}: {m['millimetres']:g} mm." for m in dimensions['measurements']]
        if dimensions.get('noteKey'): lines += ['', dimension_labels[dimensions['noteKey']]]
        if dimensions['status'] == 'partial': lines += ['', dimension_labels['PARTIAL']]
        evidence = dimensions['evidence']
        lines += ['', 'Provjera: ' + evidence['method'] + ', ' + evidence['checkedOn'] + '.', 'Izvor mjera: ' + evidence['sourceUrl']]
    if r.get('freeDownload'):
        lines += ['', f"Datoteka za štampu: besplatna. Izvor i profil provjereni {r['sourceVerifiedOn']}. Preuzimanje zahtijeva prijavljen MakerWorld račun.",
                  f"Profil: {r['sourceUrl'].split('#')[0]}#profileId-{r['profileEvidence']['id']}",
                  '', 'Fotografija: ' + r['imageNotes']]
    (folder / 'PRINT.md').write_text('\n'.join(lines) + '\n', encoding='utf-8')

data = json.dumps(rows, ensure_ascii=False).replace('<', '\\u003c')
html = '''<!doctype html><html lang="sr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Nana · Kalkulacija i priprema štampe</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#faf9f7;color:#343431;font:15px/1.55 system-ui,sans-serif}main{max-width:1600px;margin:auto;padding:40px 24px}h1{font:36px/1.2 Georgia,serif;margin:8px 0 16px}h2{font:24px Georgia,serif;margin-top:36px}p{max-width:100ch;color:#686761}.eyebrow{text-transform:uppercase;letter-spacing:.2em;font-size:12px}.controls{display:flex;flex-wrap:wrap;gap:16px;padding:24px 0}.controls label{display:grid;gap:6px}input,select{font:inherit;padding:9px 12px;border:1px solid #d8d5d0;border-radius:8px;background:white;color:inherit}input[type=number]{width:130px}#search{min-width:250px}.summary{display:flex;gap:16px;flex-wrap:wrap}.summary div{border:1px solid #dfddd8;border-radius:12px;padding:16px 24px;min-width:180px;background:white}.summary b{display:block;font:28px Georgia,serif}.table-wrap{overflow:auto;border:1px solid #dfddd8;border-radius:12px}table{border-collapse:collapse;width:100%;background:white;white-space:nowrap;font-size:14px}td,th{padding:12px 14px;border-bottom:1px solid #eeece8;text-align:right}td:first-child,th:first-child{text-align:left;position:sticky;left:0;background:white;max-width:270px;white-space:normal;min-width:230px}th{background:#f2f0ec;font-weight:500;position:sticky;top:0}td small{display:block;color:#7a7770;font-size:12px}.ok{color:#47765a}.pending{color:#8b682e}a{color:inherit;text-underline-offset:3px}.notes{font-size:14px}button{border:1px solid #ccc;border-radius:8px;padding:10px 18px;background:white;cursor:pointer}@media print{.controls,button{display:none}main{padding:0}.table-wrap{overflow:visible;border:0}table{font-size:10px}td,th{padding:5px}td:first-child,th:first-child{position:static;min-width:120px}.summary{display:none}}
</style><main>
<div class="eyebrow">Nana · Radna kalkulacija · 09.12.2026.</div><h1>Lijepi predmeti. Održiva cijena.</h1>
<p>Proizvodi u prodavnici: __ACTIVE_COUNT__. Arhivirani zapisi: __ARCHIVED_COUNT__. Preuzeti originalni paketi: __DOWNLOADED_COUNT__. Sve gramaže i vremena su <strong>planske procjene</strong>; potvrdi ih u sliceru za svoj štampač 220 × 220 mm. Link na model nije preuzeta datoteka.</p>
<div class="controls">
<label>Filament, KM/kg<input id="kg" type="number" min="1" step="1" value="45"></label>
<label>Štampač + struja, KM/h<input id="machine" type="number" min="0" step=".05" value=".55"></label>
<label>Ručni rad, KM/h<input id="labour" type="number" min="0" step="1" value="10"></label>
<label>Neuspjele štampe, %<input id="failure" type="number" min="0" max="50" step="1" value="10"></label>
<label>Naknada prodaje, %<input id="fee" type="number" min="0" max="30" step=".5" value="3"></label>
<label>Pretraga<input id="search" type="search" placeholder="Naziv proizvoda"></label>
<label>Prikaz<select id="visibility"><option value="active">Aktivni katalog</option><option value="archived">Arhiva</option><option value="">Svi zapisi</option></select></label>
<label>Kategorija<select id="category"><option value="">Sve kategorije</option></select></label>
<label>Datoteke<select id="status"><option value="">Svi proizvodi</option><option value="downloaded">Original sačuvan</option><option value="pending">Čeka preuzimanje</option></select></label>
</div><div class="summary"><div>Prikazano<b id="count"></b></div><div>Originali lokalno<b id="saved"></b></div><div>Cijene, KM<b id="range"></b></div></div>
<h2>Trošak i preostali iznos po prodaji</h2>
<p class="notes">Pakovanje uključuje malu kutiju/kesicu, papirnu zaštitu i naljepnicu (1,20–3,50 KM). Dodaci za lampe su procjena LED kompleta i kabla. Rezerva za greške = (filament + štampač) × p/(1−p). Naknada je 3% prodajne cijene. <strong>Preostaje prije poreza</strong> nije neto zarada: nisu uključeni dostava, porezi, doprinosi, povrati i eventualne mjesečne licence. Cijene u radnji računaju filament po 45 KM/kg i najmanje 30% doprinosa poslije prikazanih troškova.</p>
<div class="table-wrap"><table><thead><tr><th>Proizvod / priprema</th><th>Materijal</th><th>g / h</th><th>Filament</th><th>Štampač</th><th>Rad</th><th>Pakovanje</th><th>Dodaci</th><th>Greške</th><th>Ukupno</th><th>Cijena</th><th>Naknada</th><th>Preostaje prije poreza</th></tr></thead><tbody id="body"></tbody></table></div>
<p class="notes">Za postojeće modele vlasnik je potvrdio komercijalne dozvole. Povučeni su proizvod 158 i figurice bez funkcije; 26 dizajna dodanih 27.11.2026. ima licence za ličnu upotrebu ili CC BY-ND, pa za prodaju treba provjeriti dozvolu autora. Status preuzimanja originala iskazan je odvojeno. Sačuvani modeli imaju LICENSE.txt i upute autora.</p><button onclick="window.print()">Štampaj kalkulaciju</button></main>
<script>const rows=__DATA__;
const byId=id=>document.getElementById(id);const money=x=>Number(x).toFixed(2);const escape=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
for(const value of [...new Set(rows.map(r=>r.category))]){const option=document.createElement('option');option.value=value;option.textContent=value;byId('category').append(option)}
function render(){const kg=+byId('kg').value,rate=+byId('machine').value,wage=+byId('labour').value,p=Math.min(.5,Math.max(0,+byId('failure').value/100)),fee=+byId('fee').value/100;const search=byId('search').value.toLocaleLowerCase();const selected=rows.filter(r=>(!byId('category').value||r.category===byId('category').value)&&r.name.toLocaleLowerCase().includes(search)&&(!byId('status').value||(byId('status').value==='downloaded'?r.fileStatus==='downloaded':r.fileStatus!=='downloaded')));byId('count').textContent=selected.length;byId('saved').textContent=rows.filter(r=>r.fileStatus==='downloaded').length+' / '+rows.length;byId('range').textContent=Math.min(...rows.map(r=>r.price))+'–'+Math.max(...rows.map(r=>r.price));byId('body').innerHTML=selected.map(r=>{const filament=r.grams*kg/1000,machine=r.hours*rate,labour=r.cost.labourMinutes*wage/60,fail=(filament+machine)*p/(1-p),total=filament+machine+labour+r.cost.packagingKm+r.componentsKm+fail,profit=r.price*(1-fee)-total;const status=r.fileStatus==='downloaded'?'<span class="ok">Original sačuvan</span>':'<span class="pending">Preuzimanje nije završeno</span>';return '<tr><td><a href="'+escape('products/'+r.slug+'/PRINT.md')+'">'+escape(r.name)+'</a><small>'+escape(r.category)+' · '+status+'</small><small><a href="'+escape(r.sourceUrl)+'" target="_blank" rel="noopener noreferrer">Originalni dizajn · '+escape(r.designer)+'</a></small></td><td>'+r.material+'</td><td>'+r.grams+' / '+r.hours+'</td>'+[filament,machine,labour,r.cost.packagingKm,r.componentsKm,fail,total,r.price,r.price*fee].map(x=>'<td>'+money(x)+'</td>').join('')+'<td class="'+(profit>=0?'ok':'pending')+'">'+money(profit)+'<small>'+money(profit/r.price*100)+'%</small></td></tr>'}).join('')}
document.querySelectorAll('input,select').forEach(x=>x.addEventListener('input',render));render();</script></html>'''
html = html.replace("const selected=rows.filter(r=>", "const selected=rows.filter(r=>(!byId('visibility').value||(byId('visibility').value==='active'?r.isActive:!r.isActive))&&")
html = html.replace("Math.min(...rows.map(r=>r.price))+'–'+Math.max(...rows.map(r=>r.price))", "selected.length?Math.min(...selected.map(r=>r.price))+'–'+Math.max(...selected.map(r=>r.price)):'—'")
html = html.replace('__ACTIVE_COUNT__', str(len(active))).replace('__ARCHIVED_COUNT__', str(len(rows)-len(active))).replace('__DOWNLOADED_COUNT__', str(sum(r['fileStatus']=='downloaded' for r in rows)))
(HERE / 'Kalkulacija.html').write_text(html.replace('__DATA__', data), encoding='utf-8')

doc = ['# Nana katalog', '', f"Ažurirano 09.12.2026. Aktivnih proizvoda: {len(active)}. Povučenih zapisa iz prethodne kolekcije: {len(rows)-len(active)}.", '',
       'Po ispravci vlasnika vraćena je prethodna kolekcija, fotografije i cijene. Povučen je proizvod 158 — Rebrasta klizna kutija. Vlasnik je 27.11.2026. uklonio i figurice bez funkcije (Polarni medvjed, Mali meda, Flusso skulptura, Jelen, Orašar, Meda s kapom, Anđeo svijećnjak); one su arhivirane, ne obrisane. ID-jevi i istorijske reference su sačuvani.', '',
       'Vlasnik je potvrdio da posjeduje komercijalne dozvole za sve postojeće modele. Te dozvole nisu nezavisno pregledane. Šest novih dizajna ima CC licence uz kredite autora. Za 26 jednobojnih MakerWorld dizajna dodanih 27.11.2026. (zidne saksije, kuhinja i kupatilo, pladnjevi, svijećnjaci, organizacija) dozvola za prodaju nije potvrđena; tri imaju CC BY-ND, ostali licencu za ličnu upotrebu.', '',
       '## Troškovi i priprema', '', 'Interaktivna kalkulacija: [Kalkulacija.html](../production/nana/Kalkulacija.html). Izvorni podaci: [catalog.json](../production/nana/catalog.json).', '',
       'Računato je 32–45 KM/kg filamenta, cijene u radnji na osnovu 45 KM/kg, 0,55 KM/h za štampač i struju, 10 KM/h ručnog rada, 10% rizika neuspjele štampe i 3% naknade prodaje. Pakovanje i LED dodaci su posebno iskazani. Preostali doprinos nije neto dobit i ne uključuje poreze, dostavu, povrate i eventualnu mjesečnu licencu.', '',
       'Sve gramaže i vremena su procjene dok se ne uradi slicer za konkretan štampač. Viševarijantni profili se ne sabiraju kao jedan proizvod. Za 26 novih dizajna gramaža i vrijeme su preuzeti iz autorovog podrazumijevanog MakerWorld profila, koji ponekad štampa više komada odjednom; gdje je preostali iznos negativan, provjeriti profil i cijenu prije prodaje.', '',
       '## Datoteke', '', f"Lokalno je preuzeto {sum(r['fileStatus']=='downloaded' for r in rows)} od {len(rows)} originalnih paketa. Status datoteke ne mijenja vlasnikov odabir proizvoda za katalog. Pojedinačni PRINT.md i Source.url čuvaju trag izvora; nisu zamjena za STL/3MF.", '',
       'Za šest novih komada odabrani su zatvoreni STL-ovi koji staju na 220 × 220 mm. Izbjegnuti su 3MF profili s više primjeraka na velikoj ploči. To nije fizički test štampe.', '',
       '## Katalog i arhiva', '', '| Proizvod | Status | Kategorija | KM | Plan g / h | Autor i izvor | Original lokalno |', '|---|---|---|---:|---:|---|---|']
for r in rows:
    doc.append(f"| {r['name']} | {'Aktivan' if r['isActive'] else 'Povučen'} | {r['category']} | {r['price']} | {r['grams']:g} / {r['hours']:g} | [{r['designer']}]({r['sourceUrl']}) | {'Da' if r['fileStatus']=='downloaded' else 'Nije preuzet'} |")
doc += ['', '## Naslovna i slike', '', 'Naslovna prikazuje sve proizvode u jednoj galeriji, bez podjele po veličini. Redoslijed prati kategorije (lampe, vaze, saksije, zidne saksije, svijećnjaci, odlaganje, organizacija, kuhinja i kupatilo, podmetači, okviri, novogodišnji ukrasi, straničnici, s imenom), a unutar kategorije homeOrder. Stranica O nama i traka ispod galerije koriste stvarne fotografije odštampanih predmeta.']
photo_holders = [r for r in active if r.get('freeDownload') and r['category'] == 'Okviri za slike']
if photo_holders:
    doc += ['', '## Mali držači za fotografije · 08.12.2026.', '',
            'Četiri nova proizvoda su u kategoriji Okviri za slike. Profili za štampu su besplatni; preuzimanje traži MakerWorld prijavu i originali još nisu lokalno preuzeti. Besplatna datoteka i komercijalna dozvola su odvojene stvari.', '',
            'Naslovne slike su AI obrade autorovih fotografija u krem, bež i blagim ružičastim tonovima. Nisu fotografije naših fizičkih otisaka. Izvorne fotografije slijede u galeriji srca, cvijeta i mašne; duga ima samo naslovnu da galerija ne miješa različite oblike iz izvornog kompleta. Upute za slike i puni promptovi su u [photo-holder-images.json](../production/nana/photo-holder-images.json).', '',
            '| Proizvod | Besplatan profil | Licenca i prodaja |', '|---|---|---|']
    for r in photo_holders:
        doc.append(f"| {r['name']} | [{r['designer']}]({r['sourceUrl']}) | {r['licenseNotes']} |")
    doc += ['', 'Duga koristi procjenu 12 g / 0,7 h po malom držaču. Autorovih 75 g / 3,44 h odnosi se na komplet s dvije ploče i više oblika. Ne koristiti zbir kompleta kao potrošnju jednog proizvoda. Sve dimenzije i stabilnost potvrditi u sliceru i probnom štampom.']
    doc += ['', 'Za postojeću SQL Server prodavnicu: [2026-12-08-photo-holders.sql](../production/nana/sql/2026-12-08-photo-holders.sql) dodaje samo četiri nova Nana proizvoda i njihove slike, bez izmjene šeme, postojećih ID-jeva ili zaliha. Prvo isporučiti prateće slike. Pri ponavljanju skripta ne duplira zapise. Razvojni Nana seed uključuje iste proizvode.']
small_accessories = [r for r in active if r.get('collection') == 'slatke-sitnice-2026-12-08']
if small_accessories:
    links = ['# Slatke sitnice · besplatni modeli za štampu', '',
             'Provjereno 08.12.2026. Svaki link otvara konkretan besplatni profil. Za preuzimanje STL/3MF potreban je MakerWorld račun; originalni modeli još nisu lokalno preuzeti.', '',
             'Besplatno preuzimanje ne potvrđuje komercijalnu dozvolu. Licence i krediti autora su navedeni ispod i u pojedinačnim PRINT.md uputama. Sve gramaže i vremena su planske procjene do provjere u sliceru.', '',
             '| Proizvod | Profil za štampu | Licenca | Plan za jedan komad |', '|---|---|---|---|']
    for r in small_accessories:
        links.append(f"| {r['name']} | [{r['designer']}]({r['sourceUrl']}) | {r['license']} | {r['grams']:g} g / {r['hours']:g} h |")
    links += ['', 'Vazica: magnet 10 × 3 mm; zbir profila je za četiri različite vazice. Makaron: PLA školjka i PETG osovina, štampani odvojeno, bez AMS-a. Spajalice: svaki profil sadrži osam komada; plan u tabeli je za jedan komad.', '',
              'Cvjetna futrola za balzam ima CC BY-ND oznaku autora; sačuvati kredite i izvorni oblik. Tačna verzija licence i uslovi prodaje otisaka nisu nezavisno potvrđeni. Ostali modeli imaju MakerWorld licence za ličnu upotrebu; komercijalne dozvole za ove dodatke nisu potvrđene.', '',
              'Fotografije su AI obrade autorovih izvornih fotografija u bijeloj, bež, nježno roze i maslinastoj paleti. Nisu fotografije naših fizičkih otisaka. Puni promptovi, izvori i putanje slika su u [small-accessory-images.json](small-accessory-images.json).', '',
              'Za postojeću SQL Server prodavnicu, nakon isporuke slika koristiti [2026-12-08-small-accessories.sql](sql/2026-12-08-small-accessories.sql). Skript dodaje samo nove proizvode i slike; ponovno pokretanje čuva ID-jeve i zalihe.']
    (HERE / 'Slatke-sitnice-stampa.md').write_text('\n'.join(links) + '\n', encoding='utf-8')
    doc += ['', '## Slatke sitnice · 08.12.2026.', '',
            f"Dodano je {len(small_accessories)} malih proizvoda: mini vaza magnet, makaron kutijica za kabl, cvjetna futrola za balzam, baletanke privjesak, cvjetna kutijica za prsten i dvije spajalice. Slike koriste bijelu, bež, nježno roze i maslinastu paletu.", '',
            'Svi direktni linkovi za besplatnu štampu, licence i planovi po komadu: [Slatke-sitnice-stampa.md](../production/nana/Slatke-sitnice-stampa.md).']
withdrawn = [r for r in rows if r.get('withdrawnOn') in {'2026-12-08', '2026-12-09'}]
if withdrawn:
    doc += ['', '## Povučeno po odabiru i odobrenom pregledu · 08–09.12.2026.', '',
            f"Povučeno je {len(withdrawn)} odabranih proizvoda. Ostaju sačuvani ID-jevi, slike i istorija narudžbi; javni katalog, detalji i galerije ih ne prikazuju.", '',
            '| ID na sajtu | Proizvod |', '|---|---|']
    for r in sorted(withdrawn, key=lambda r: r['withdrawnStorefrontId']):
        doc.append(f"| {r['withdrawnStorefrontId']} | {r['name']} |")
    doc += ['', 'Izvorni odabir: [withdrawn-2026-12-08.json](../production/nana/withdrawn-2026-12-08.json). Za postojeću SQL Server prodavnicu primijeniti [2026-12-08-withdraw-selected.sql](../production/nana/sql/2026-12-08-withdraw-selected.sql), koji provjerava ID, naziv i putanju slike iz Nana kataloga prije arhiviranja.']
    if (HERE / 'reviewed-withdrawals-2026-12-08.json').exists():
        doc += ['', 'Dodatnih sedam proizvoda povučeno je nakon odobrenog pregleda slika i složenosti: [odabir i razlozi](../production/nana/reviewed-withdrawals-2026-12-08.json). Za njih koristiti zaseban [SQL skript pregleda](../production/nana/sql/2026-12-08-reviewed-withdrawals.sql).']
if (HERE / 'withdrawn-from-screenshots-2026-12-09.json').exists():
    selected = json.loads((HERE / 'withdrawn-from-screenshots-2026-12-09.json').read_text(encoding='utf-8'))
    doc += ['', '## Izbor s poslatih slika · 09.12.2026.', '',
            f"Povučeno je {len(selected)} različitih proizvoda koje je vlasnica označila na slikama. [Odabir](../production/nana/withdrawn-from-screenshots-2026-12-09.json) čuva nazive, lokalne ID-jeve i izvorne oznake proizvoda.", '',
            'Poslije skripta za tekstove i slike primijeniti [2026-12-09-withdraw-screenshots.sql](../production/nana/sql/2026-12-09-withdraw-screenshots.sql). Javni katalog ne prikazuje ove proizvode; istorija narudžbi i datoteke su sačuvani.']
if (HERE / 'withdrawn-dark-products-2026-12-09.json').exists():
    dark = json.loads((HERE / 'withdrawn-dark-products-2026-12-09.json').read_text(encoding='utf-8'))
    doc += ['', '## Crni i tamni proizvodi · 09.12.2026.', '',
            f"Dodatno je povučeno {len(dark)} proizvoda u crnoj ili vrlo tamnoj boji na naslovnim fotografijama. [Odabir i razlozi](../production/nana/withdrawn-dark-products-2026-12-09.json).", '',
            'Poslije prethodnih povlačenja primijeniti [2026-12-09-withdraw-dark-products.sql](../production/nana/sql/2026-12-09-withdraw-dark-products.sql). ID-jevi, datoteke i istorija narudžbi ostaju sačuvani.']
if (HERE / 'withdrawn-similar-products-2026-12-09.json').exists():
    similar = json.loads((HERE / 'withdrawn-similar-products-2026-12-09.json').read_text(encoding='utf-8'))
    doc += ['', '## Vizuelno slični proizvodi · 09.12.2026.', '',
            f"Povučeno je {len(similar)} sličnih modela, uz zadržavanje svjetlijih i lakših alternativa prema postojećim procjenama materijala. Držači za fotografije nisu mijenjani. [Poređenje i zadržani proizvodi](../production/nana/withdrawn-similar-products-2026-12-09.json).", '',
            'Nakon prethodnih povlačenja primijeniti [2026-12-09-withdraw-similar-products.sql](../production/nana/sql/2026-12-09-withdraw-similar-products.sql). Skript izričito štiti kategoriju okvira i držača za slike.']
if (HERE / 'withdrawn-final-selection-2026-12-09.json').exists():
    final_selection = json.loads((HERE / 'withdrawn-final-selection-2026-12-09.json').read_text(encoding='utf-8'))
    doc += ['', '## Dodatno povučeno · 09.12.2026.', '',
            f"Još {len(final_selection)} proizvoda povučeno je po dodatnom izričitom odabiru vlasnice. [Spisak](../production/nana/withdrawn-final-selection-2026-12-09.json). Svih pet držača za fotografije ostaje sačuvano. Nova revizija automatski se primjenjuje pri objavi API-ja."]
doc += ['', '## Automatsko usklađivanje pri objavi', '',
        'API automatski primjenjuje novu reviziju ovog kataloga na postojeću Nana prodavnicu, uz očuvane ID-jeve, cijene i zalihe zadržanih proizvoda. Revizija i promjene čuvaju se u jednoj transakciji; pri narednim pokretanjima ista revizija se preskače. Raniji SQL skripti su istorija i ručna alternativa za stariji API. [Postupak i provjere](qa/2026-12-09-production-catalog.md).']
doc += ['', '## Jezik i fotografije · 09.12.2026.', '',
        'Pregledane su fotografije i tekstovi kataloga. [Pregled uklonjenih slika](../production/nana/image-quality-review-2026-12-09.json) navodi odabir. [SQL skript](../production/nana/sql/2026-12-09-copy-and-images.sql) osvježava nazive, opise i odabrane galerije te arhivira zidnu kuku, uz očuvanje ID-jeva, cijena, zaliha aktivnih proizvoda i administratorskih fotografija izvan izvorne kolekcije.']
(ROOT / 'docs/nana-decor-katalog.md').write_text('\n'.join(doc) + '\n', encoding='utf-8')
dimension_report = ['# Dimenzije proizvoda', '',
    'Provjereno 08.12.2026. Vlasnik je potvrdio štampu u originalnoj veličini autora, pri 100% skale. Jedinica je milimetar (mm). STL granice opisuju geometriju modela, a ne mjerenje gotovog fizičkog otiska.', '',
    'Unose se samo potvrđene mjere. Prečnik magneta i format kompatibilne fotografije nisu spoljašnje mjere proizvoda. Djelimične mjere jasno su označene i na sajtu.', '',
    '| Proizvod | Potvrđene mjere | Obuhvat | Izvor |', '|---|---|---|---|']
for row in active:
    dimensions = row.get('dimensions')
    if not dimensions: continue
    values = '; '.join(f"{dimension_labels[m['kind']]}: {m['millimetres']:g} mm" for m in dimensions['measurements'])
    note = dimension_labels.get(dimensions.get('noteKey', ''), '')
    scope = 'Spoljašnje mjere' if dimensions['status'] == 'complete' else 'Djelimično potvrđeno'
    source = 'STL geometrija' if dimensions['evidence']['method'] == 'mesh-bounds' else 'Specifikacija autora'
    dimension_report.append(f"| {row['name']} | {values}. {note} | {scope} | [{source}]({row['sourceUrl']}) |")
unverified = [r for r in active if not r.get('dimensions')]
dimension_report += ['', f"Bez potvrđenih mjera: {len(unverified)} proizvoda. Za njih su potrebni originalni STL/3MF fajlovi ili jasna specifikacija autora za izabranu varijantu. Na sajtu je status vidljiv; brojke nisu procijenjene iz fotografija.", '', '| Proizvod | Original za provjeru |', '|---|---|']
dimension_report += [f"| {r['name']} | [{r['slug']}]({r['sourceUrl']}) |" for r in unverified]
(HERE / 'Dimenzije-proizvoda.md').write_text('\n'.join(dimension_report) + '\n', encoding='utf-8')
print(f"Generated {len(rows)} products; {Counter(r['fileStatus'] for r in rows)}")
