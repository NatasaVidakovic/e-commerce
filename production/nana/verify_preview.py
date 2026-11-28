"""Read-only catalogue checks against the running local preview (no browser automation)."""
import json
import hashlib
import math
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import HTTPError

ROOT = Path(__file__).resolve().parents[2]
BASE = 'http://localhost:4200'
catalogue = json.loads((ROOT / 'production/nana/catalog.json').read_text(encoding='utf-8'))
active = [p for p in catalogue if p['isActive']]


def request(path, body=None):
    payload = None if body is None else json.dumps(body).encode()
    req = Request(BASE + path, data=payload, headers={'Content-Type': 'application/json'})
    with urlopen(req, timeout=45) as response:
        return json.load(response)


def condition(prop, value, operation='Equal', level='', data_type='String'):
    return dict(propertyName=prop, firstLevel=level, secondLevel='', operationType=operation,
                dataType=data_type, value=value, defaultFilter=False, multipleValues=False)


def products(extra=(), page=1, size=100, column='Id', descending=False):
    return request('/api/products/filter', dict(currentPage=page, pageSize=size, column=column,
        accessor='', ascending=not descending, descending=descending,
        filters=[[condition('Brand', brand, 'NotEqual')] for brand in ['noli', 'nana arhiva']]
                + [[item] for item in extra]))


all_result = products()
rows = all_result['data']
assert all_result['dataCount'] == len(rows) == len(active)
assert len({p['id'] for p in rows}) == len(active)
assert {p['name'] for p in rows} == {p['name'] for p in active}
expected = {p['name']: p for p in active}
counts = Counter(p['productType']['name'] for p in rows)
assert counts == Counter(p['category'] for p in active)
for category, count in counts.items():
    result = products([condition('ProductType', category, level='Name')])
    assert result['dataCount'] == count, category
    assert all(p['productType']['name'] == category for p in result['data']), category

pages = [products(page=n, size=20) for n in range(1, math.ceil(len(active)/20)+1)]
page_ids = [p['id'] for page in pages for p in page['data']]
assert len(page_ids) == len(set(page_ids)) == len(active)
assert set(page_ids) == {p['id'] for p in rows}
for descending in [False, True]:
    prices = [p['price'] for p in products(column='Price', descending=descending)['data']]
    assert prices == sorted(prices, reverse=descending)
search_term = active[0]['name'].split()[0].lower() if active else '__no_products__'
search = products([condition('Name', search_term, 'Contains')])
assert search['dataCount'] == sum(search_term in p['name'].lower() for p in rows)
ceiling = max((p['price'] for p in active), default=0)
budget = products([condition('Price', str(ceiling), 'LessThanOrEqual', data_type='Decimal')])
assert budget['dataCount'] == len(active) and all(p['price'] <= ceiling for p in budget['data'])


def check_piece(piece):
    original = expected[piece['name']]
    assert piece['pictureUrl'].endswith('/' + original['primaryImage']), piece['name']
    assert piece['price'] == original['price'], piece['name']
    with urlopen(BASE + piece['pictureUrl'], timeout=45) as response:
        assert response.status == 200 and response.headers['Content-Type'].startswith('image/')
        assert len(response.read()) > 1000, piece['name']
    detail = request('/api/products/' + str(piece['id']))
    assert detail['name'] == piece['name']
    assert detail['pictureUrl'] == piece['pictureUrl']
    return piece['name']


with ThreadPoolExecutor(max_workers=3) as pool:
    checked = list(pool.map(check_piece, rows))

before_path = ROOT / '.local/catalog-research/before-print-audit.json'
before = json.loads(before_path.read_text(encoding='utf-8'))['data'] if before_path.exists() else []
before_by_name = {p['name']: p for p in before}
for piece in rows:
    if piece['name'] in before_by_name:
        assert piece['id'] == before_by_name[piece['name']]['id'], piece['name']
        assert piece['quantityInStock'] == before_by_name[piece['name']]['quantityInStock'], piece['name']
groups = Counter(p['homeSize'] for p in active)
assert set(groups) == {'large', 'medium', 'small'}
inactive_names = {p['name'] for p in catalogue if not p['isActive']}
withdrawn = [p for p in before if p['name'] in inactive_names]


def check_withdrawn(piece):
    for suffix in ['', '/images']:
        try:
            request('/api/products/' + str(piece['id']) + suffix)
        except HTTPError as error:
            assert error.code == 404, (piece['id'], error.code)
        else:
            raise AssertionError('Archived product is still public: ' + str(piece['id']))
    return piece['id']


with ThreadPoolExecutor(max_workers=3) as pool:
    blocked = list(pool.map(check_withdrawn, withdrawn))
if withdrawn:
    assert 158 in blocked

export_file = ROOT / '.local/catalog-research/downloads-export.json'
export = json.loads(export_file.read_text(encoding='utf-8'))
for package in export['packages']:
    delivered = Path(export['destination']) / package['printable']
    assert hashlib.sha256(delivered.read_bytes()).hexdigest() == package['sha256']

report = dict(products=len(checked), archivedFromPreviousCatalogue=len(catalogue)-len(active),
              categories=dict(counts), pagination='all active products, no duplicates',
              categoryFilters='passed', priceSort='both directions passed', search='passed',
              priceFilter='passed', primaryImages='all HTTP 200; match restored catalogue',
              productDetails='passed', archivedDetailsAndImagesBlocked=len(blocked),
              restoredIdsAndStock='passed', homepageGroups=dict(groups),
              downloadsFolder=export['destination'], verifiedDownloadPackages=len(export['packages']))
destination = ROOT / '.local/catalog-research/preview-qa.json'
destination.parent.mkdir(parents=True, exist_ok=True)
destination.write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(json.dumps(report, ensure_ascii=True, indent=2))
