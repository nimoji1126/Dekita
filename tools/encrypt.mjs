// 予定データ（events.json）に鍵をかけて events.enc を作る道具
// 使い方:  DEKITA_KEY='合言葉' node tools/encrypt.mjs events.json events.enc
// しくみ: 合言葉から PBKDF2(SHA-256, 200000回) で鍵を作り、AES-GCM で暗号化（アプリ側で同じ手順で復号）
import { webcrypto as c } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
const pass = process.env.DEKITA_KEY;
const [src, dst] = process.argv.slice(2);
if (!pass || !src || !dst) { console.error('DEKITA_KEY と 入力/出力ファイル を指定してね'); process.exit(1); }
const plain = readFileSync(src, 'utf8');
const data = JSON.parse(plain);
const list = data.events || data.items; // events.json（カレンダー）でも inbox.json（手帳の予定）でもOK
if (!Array.isArray(list)) { console.error('events か items の配列がない'); process.exit(1); }
const enc = new TextEncoder();
const salt = c.getRandomValues(new Uint8Array(16)), iv = c.getRandomValues(new Uint8Array(12));
const base = await c.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveKey']);
const key = await c.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 200000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const ct = new Uint8Array(await c.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(data))));
const b64 = u => Buffer.from(u).toString('base64');
writeFileSync(dst, JSON.stringify({ v: 1, salt: b64(salt), iv: b64(iv), data: b64(ct) }));
console.log(`ok: ${list.length}件を暗号化して ${dst} に保存`);
