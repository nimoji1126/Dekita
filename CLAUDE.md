# できた！（nimoji1126/Dekita）

自分専用のタスク管理PWA。`index.html` 1枚にアプリ全部が入っている。GitHub Pages（`gh-pages` ブランチ）で公開中：https://nimoji1126.github.io/Dekita/

- 変更したら `gh-pages` と `main` の両方にpushする：`git push origin gh-pages gh-pages:main`
- アプリを変えたら `index.html` の `APP_VERSION` と `sw.js` の `CACHE` の数字を上げる
- ユーザーはスマホで使う。説明は平易な日本語で、手順は1つずつ短く

## カレンダーの自動取り込み（毎朝の予約タスクで実行）

目的：仕事用Googleカレンダーの「埋まっている時間」だけを、暗号化してアプリに届ける。

1. Google Calendar コネクタの list_events で、primary カレンダーの予定を **今日の7日前 0:00〜60日後 0:00（Asia/Tokyo）** 取得する（pageSize 250、orderBy startTime。nextPageToken があれば最後のページまで）
2. 取得結果を `sync/raw-1.json`, `sync/raw-2.json` … に保存する（`sync/` はコミットしない）。結果がファイルに保存された場合はそのファイルを使えばよい
3. `python3 tools/build_events.py sync/raw-*.json > events.json`（予定名・場所・説明・参加者・URL・元のIDはここで全部消える。titleは全部「予定あり」）
4. 暗号化：`DEKITA_KEY='<合言葉>' node tools/encrypt.mjs events.json events.enc`
5. `events.json` と `sync/` を削除し、`events.enc` だけを `gh-pages` にコミットして `git push origin gh-pages gh-pages:main`
6. 合言葉はこのリポジトリには書かない（予約タスクの指示文の中にだけある）。予定の中身（名前など）は報告にも書かない。件数だけ報告する
