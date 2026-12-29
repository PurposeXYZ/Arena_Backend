import json
P=[[p['lon'],p['lat']] for p in json.load(open('web/ep_draft.json'))['pts'] for _ in range(p['n']) if p['s'] not in('Alaska','Hawaii')]
