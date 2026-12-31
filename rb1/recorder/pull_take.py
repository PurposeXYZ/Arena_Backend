"""Rebuild a take sent from the RB1 voice booth.
usage: python3 -I pull_take.py out.m4a parts1.txt [parts2.txt ...]
Input: files saved by db_list(as_file) on data/users/<id>/take-<n>/parts"""
import sys, json, base64
parts = {}
for f in sys.argv[2:]:
    for line in open(f, encoding='utf8'):
        i = line.find('{')
        if i < 0: continue
        try: d = json.loads(line[i:])
        except ValueError: continue
        if 'b' in (d.get('data') or {}): parts[d['id']] = base64.b64decode(d['data']['b'])
ids = sorted(parts)
assert ids == [f'{n:04d}' for n in range(len(ids))], f'missing parts: {ids}'
open(sys.argv[1], 'wb').write(b''.join(parts[i] for i in ids))
print(len(ids), 'parts', sum(map(len, parts.values())), 'bytes')
