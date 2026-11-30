# Googleカレンダーの list_events の結果（JSONファイル）から、予定名などを消した events.json を作る
# 使い方: python3 tools/build_events.py 結果1.json [結果2.json ...] > events.json
# ・ファイルは「コネクタの結果そのまま（[{"type":"text","text":"{...}"}] 形式）」でも「APIのJSON」でもOK
# ・予定名・場所・説明・参加者・URL・元のIDは出力しない。時間と色だけ（会議っぽいものは名前を「MTG」、ほかは「予定あり」にする）
# ・名前に「NG」が入っていて4時間以上のブロックは入れない（その時間には本人が別の予定を入れることが多いので）
import json, sys, datetime, re
# 会議っぽい予定だけ「MTG」と表示する（本人の希望）。名前そのものは出さない
MTG = re.compile(r'MTG|ミーティング|会議|定例|朝礼|打ち?合わ?せ|面談|1on1|Meet', re.I)
PAL = {'1':'#7986cb','2':'#33b679','3':'#8e24aa','4':'#e67c73','5':'#f6c026','6':'#f5511d','7':'#039be5','8':'#616161','9':'#3f51b5','10':'#0b8043','11':'#d50000'}
def load(path):
    d = json.load(open(path, encoding='utf-8'))
    if isinstance(d, list) and d and isinstance(d[0], dict) and 'text' in d[0]:
        d = json.loads(d[0]['text'])
    return d.get('events', []) if isinstance(d, dict) else d
out, seen = [], set()
for path in sys.argv[1:]:
    for e in load(path):
        if e.get('status') == 'cancelled': continue
        if any(a.get('self') and a.get('responseStatus') == 'declined' for a in e.get('attendees', [])): continue
        allday = 'date' in e.get('start', {})
        s = e['start']['date'] if allday else e['start']['dateTime']
        en = e['end']['date'] if allday else e['end']['dateTime']
        if not allday and 'NG' in (e.get('summary') or '').upper():
            hours = (datetime.datetime.fromisoformat(en) - datetime.datetime.fromisoformat(s)).total_seconds() / 3600
            if hours >= 4: continue
        k = (e.get('id'), s)
        if k in seen: continue
        seen.add(k)
        out.append({'uid': f'b-{len(out)}', 'title': 'MTG' if MTG.search(e.get('summary') or '') else '予定あり', 'allDay': allday, 'start': s, 'end': en,
                    'color': PAL.get(str(e.get('colorId')), '#9fb1d6'), 'calName': '仕事'})
now = datetime.datetime.now(datetime.timezone.utc).isoformat().replace('+00:00', 'Z')
json.dump({'generatedAt': now, 'events': out}, sys.stdout, ensure_ascii=False)
print(f'{len(out)}件', file=sys.stderr)
