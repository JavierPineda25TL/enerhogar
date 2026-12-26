"""Genera public/mapa/*.json con las calles y direcciones de Valledupar.

Los datos salen de Overture Maps (bucket público, sin cuenta). Uso:
    pip install pyarrow shapely numpy
    python scripts/mapa_valledupar.py [version]      # por ejemplo 2026-12-16.0

Las coordenadas se guardan en decímetros desde ORIGEN (x al este, y al norte), y cada
punto después del primero como diferencia con el anterior, para que el archivo pese poco.
"""
import json
import math
import sys
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
import pyarrow as pa
import pyarrow.compute as pc
import pyarrow.fs as fs
import pyarrow.parquet as pq
import shapely

VERSION = sys.argv[1] if len(sys.argv) > 1 else '2026-12-16.0'
OESTE, SUR, ESTE, NORTE = -73.31, 10.40, -73.19, 10.53
ORIGEN = (-73.25, 10.465)
M_LAT = 110_607.0
M_LON = 111_320.0 * math.cos(math.radians(ORIGEN[1])) * 1.00022
SALIDA = Path(__file__).resolve().parent.parent / 'public' / 'mapa'
VIAS = {'motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'residential', 'unclassified',
        'living_street', 'pedestrian', 'service', 'unknown'}
PRINCIPALES = {'motorway', 'trunk', 'primary', 'secondary', 'tertiary'}
s3 = fs.S3FileSystem(anonymous=True, region='us-west-2')


def leer(tema, tipo, columnas):
    base = f'overturemaps-us-west-2/release/{VERSION}/theme={tema}/type={tipo}/'
    archivos = [f.path for f in s3.get_file_info(fs.FileSelector(base)) if f.path.endswith('.parquet')]

    def parte(ruta):
        f = pq.ParquetFile(ruta, filesystem=s3)
        grupos = []
        for i in range(f.metadata.num_row_groups):
            g = f.metadata.row_group(i)
            e = {}
            for c in range(g.num_columns):
                col = g.column(c)
                if col.path_in_schema.startswith('bbox.'):
                    e[col.path_in_schema[5:]] = col.statistics
            if e['xmin'].min <= ESTE and e['xmax'].max >= OESTE and e['ymin'].min <= NORTE and e['ymax'].max >= SUR:
                grupos.append(i)
        return f.read_row_groups(grupos, columns=[*columnas, 'geometry', 'bbox']) if grupos else None

    with ThreadPoolExecutor(24) as ex:
        t = pa.concat_tables([x for x in ex.map(parte, archivos) if x is not None], promote_options='permissive')
    b = {k: pc.struct_field(t['bbox'], k) for k in ('xmin', 'xmax', 'ymin', 'ymax')}
    dentro = pc.and_(pc.and_(pc.greater(b['xmin'], OESTE), pc.less(b['xmax'], ESTE)),
                     pc.and_(pc.greater(b['ymin'], SUR), pc.less(b['ymax'], NORTE)))
    return t.filter(dentro).drop(['bbox']).to_pylist()


def a_metros(g):
    return shapely.transform(g, lambda p: np.column_stack(((p[:, 0] - ORIGEN[0]) * M_LON, (p[:, 1] - ORIGEN[1]) * M_LAT)))


def en_decimetros(puntos):
    d = np.round(np.asarray(puntos) * 10).astype(int)
    return np.vstack((d[:1], np.diff(d, axis=0))).ravel().tolist()


def escribir(nombre, datos):
    SALIDA.mkdir(parents=True, exist_ok=True)
    ruta = SALIDA / nombre
    ruta.write_text(json.dumps({'version': VERSION, 'origen': ORIGEN, **datos}, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print(nombre, f'{ruta.stat().st_size / 1e6:.2f} MB')


# Calles: [índice del nombre (-1 sin nombre), principal 0/1, x, y, dx, dy, …]
nombres, vias = {}, []
for v in leer('transportation', 'segment', ['names', 'class', 'subtype']):
    if v['subtype'] != 'road' or v['class'] not in VIAS:
        continue
    nombre = (v['names'] or {}).get('primary')
    i = nombres.setdefault(nombre, len(nombres)) if nombre else -1
    linea = a_metros(shapely.from_wkb(v['geometry'])).simplify(0.5)
    vias.append([i, int(v['class'] in PRINCIPALES), *en_decimetros(linea.coords)])
escribir('calles.json', {'nombres': list(nombres), 'vias': vias})
print(len(vias), 'tramos de vía')

# Direcciones por calle: { "CL 9": ["19C 22", x, y, …] } en decímetros
calles = defaultdict(dict)
for d in leer('addresses', 'address', ['street', 'number']):
    if not d['street'] or not d['number']:
        continue
    x, y = en_decimetros(a_metros(shapely.from_wkb(d['geometry'])).coords)
    calles[' '.join(d['street'].split())].setdefault(' '.join(d['number'].split()), (x, y))
escribir('direcciones.json', {'calles': {
    k: [v for n in sorted(c) for v in (n, *c[n])] for k, c in sorted(calles.items())}})
print(sum(map(len, calles.values())), 'direcciones')
