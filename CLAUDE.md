# できた！（nimoji1126/Dekita）

自分専用のタスク管理PWA。`index.html` 1枚にアプリ全部が入っている。GitHub Pages（`gh-pages` ブランチ）で公開中：https://nimoji1126.github.io/Dekita/

- 変更したら `gh-pages` と `main` の両方にpushする：`git push origin gh-pages gh-pages:main`
- アプリを変えたら `index.html` の `APP_VERSION` と `sw.js` の `CACHE` の数字を上げる
- ユーザーはスマホで使う。説明は平易な日本語で、手順は1つずつ短く

## カレンダーの自動取り込み（毎朝の予約タスクで実行）

目的：仕事用Googleカレンダーの「埋まっている時間」だけを、暗号化してアプリに届ける。

1. Google Calendar コネクタの list_events で、primary カレンダーの予定を **今日 0:00〜60日後 0:00（Asia/Tokyo）**（過去の日付は取り込まない。本人の希望） 取得する（pageSize 250、orderBy startTime。nextPageToken があれば最後のページまで）
2. 取得結果を `sync/raw-1.json`, `sync/raw-2.json` … に保存する（`sync/` はコミットしない）。結果がファイルに保存された場合はそのファイルを使えばよい
3. `python3 tools/build_events.py sync/raw-*.json > events.json`（予定名・場所・説明・参加者・URL・元のIDはここで全部消える。titleは会議っぽいもの（MTG・定例・会議・Meet など）だけ「MTG」、ほかは全部「予定あり」。名前に「NG」が入った4時間以上のブロックは本人の希望で入れない）
4. 暗号化：`DEKITA_KEY='<合言葉>' node tools/encrypt.mjs events.json events.enc`
5. `events.json` と `sync/` を削除し、`events.enc` だけを `gh-pages` にコミットして `git push origin gh-pages gh-pages:main`
6. 合言葉はこのリポジトリには書かない（予約タスクの指示文の中にだけある）。予定の中身（名前など）は報告にも書かない。件数だけ報告する

## 手帳などの予定を登録する（inbox.enc）

ユーザーが「この予定を登録して」と頼んだときの方法。アプリは合言葉で `inbox.enc` を開き、まだ取り込んでいないIDの予定を「📅 予定」（タスクではない。XPなし。チェックで「済み」にはできる）として1回だけ取り込む。`"kind": "task"` を付けたものはタスク（start/end があれば時間つきタスク）として取り込む。取り込んだ後はアプリ内で自由に編集・削除でき、編集画面の「どう登録する？」でタスク／時間つき／予定／移動を切りかえられる。

1. `inbox.json` を作る：`{"generatedAt": "...", "items": [{"id": "一意のID", "title": "名前", "due": "2026-12-05", "start": 1140, "end": 1320, "note": ""}]}`（start/end は0時からの分。終日なら省く）
2. 今ある inbox.enc の中身を残したい場合は、復号して items を足す（IDが同じものは二重に入らない）
3. `DEKITA_KEY='<合言葉>' node tools/encrypt.mjs inbox.json inbox.enc` → `inbox.json` は削除して、`inbox.enc` だけコミット
4. 予定の名前はコミットメッセージや報告に書かない（リポジトリは公開なので）
5. 取り込み済みの予定を直すとき：同じIDのまま `"rev": 2`（前より大きい数）と `"changed": ["start","end"]` のように直した項目名を付け、その項目の値を新しくする。アプリは rev が新しいときだけ changed の項目だけ上書きする（本人が消したものは戻さない、本人が直したほかの項目はそのまま）。値を null にするとその項目を消す（例：start/end を消すと終日）
6. `"kind": "move"` は移動（title が表示名＝メモの1行目）
7. 何日かにまたがる終日の予定（泊まりなど）は、start/end を付けずに `"until": "2026-12-06"`（最終日）を付ける。カレンダーの上に帯で出る
8. 本人がアプリで消した予定は戻さない（本人の希望）。アプリは取り込み済みIDと、消した予定の「日付｜名前」を覚えていて、同じものが届いても入れない。登録し直すときも既存の予定は同じIDのまま使い、新しいIDで出し直さない

## つかむ！（/tsukamu/）

アニメの役をつかむための目標管理ページ。`tsukamu/index.html` 1枚に全部入っている。公開URL：https://nimoji1126.github.io/Dekita/tsukamu/

- データはスマホの localStorage（キー `tsukamu-v1`）だけ。オーデの中身は守秘の可能性があるので、リポジトリには絶対に書かない
- オーデは事務所経由のみ（事務所の方針で自分からの応募は不可）。「オーデを探す」系の機能やタスクは入れない
- 木曜午後はりあら、土日はベイブレード → その曜日はおすすめモードを軽め（ミニ）にしてある
- ADHDに配慮した作り：開いたら「いまやる1つ」だけ大きく出す／ごほうびは即時（紙ふぶき・音・XP・カプセル）／休んでもリセットされない（週スタンプ＋おかえりボーナス）／タイマーで時間を見える化
- 見た目は彩度高め（ピンク×バイオレット×レモン）。チンチラはレベルで成長（あかちゃん→こども→おとな→スター）、着せかえはカプセルから出る
- 変えたら `tsukamu/index.html` の `APP_VERSION` と `sw.js` の `CACHE` を上げて、`gh-pages` と `main` の両方にpush
