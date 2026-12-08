"""Check published dimensions against the saved original STL geometry and evidence."""
import hashlib
import json
import math
import struct
from pathlib import Path

HERE = Path(__file__).resolve().parent
rows = json.loads((HERE / 'catalog.json').read_text(encoding='utf-8'))
active = [r for r in rows if r['isActive']]
checked = 0
for row in active:
    dimensions = row.get('dimensions')
    if not dimensions:
        continue
    assert dimensions['scalePercent'] == 100
    evidence = dimensions['evidence']
    assert evidence['sourceUrl'] == row['sourceUrl']
    measurements = {m['kind']: m['millimetres'] for m in dimensions['measurements']}
    assert len(measurements) == len(dimensions['measurements'])
    assert all(math.isfinite(v) and v > 0 for v in measurements.values())
    if dimensions['status'] == 'complete':
        assert 'height' in measurements
        assert 'diameter' in measurements or 'baseDiameter' in measurements or {'width','depth'} <= measurements.keys()
    if evidence['method'] == 'mesh-bounds':
        data = (HERE / evidence['file']).read_bytes()
        assert hashlib.sha256(data).hexdigest() == evidence['sha256'], row['slug']
        count, = struct.unpack_from('<I', data, 80)
        assert len(data) == 84 + 50 * count
        low, high = [math.inf]*3, [-math.inf]*3
        for i in range(count):
            for j, value in enumerate(struct.unpack_from('<9f', data, 84+50*i+12)):
                axis = j % 3
                low[axis] = min(low[axis], value)
                high[axis] = max(high[axis], value)
        bounds = [round(high[i]-low[i], 2) for i in range(3)]
        assert bounds == evidence['boundsMm'], (row['slug'], bounds)
        expected = {'diameter': max(bounds[:2]), 'height': bounds[2]} if 'diameter' in measurements else dict(zip(['width','depth','height'], bounds))
        assert measurements == expected, row['slug']
    else:
        assert evidence['method'] == 'author-specification' and evidence['quote']
    checked += 1
print(f'Checked {checked} products with sourced measurements; {len(active)-checked} still need originals/specifications.')
