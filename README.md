# Quiz Arena

大型モニターと参加者のスマートフォンで実施する、リアルタイム参加型クイズ Web アプリです。

## 技術スタック

- Next.js (App Router) / React / TypeScript
- Tailwind CSS
- クイズ構成データ: ブラウザ `localStorage`（永続）+ JSON エクスポート／インポート
- サーバーに常駐するクイズ: ビルトインの **サンプルクイズ 1件のみ**
- ユーザーが作成したクイズ: 開催中のみサーバーに一時保持（`runtimeQuizzes` + セッション内スナップショット）。カタログ API には出さない
- リアルタイム開催: ローカルで `npm run dev` 実行時の API（セッション・参加者は開発時 `.data` に保存されることがあります）

## セットアップ

```bash
npm install
npm run dev
```

ブラウザで http://localhost:3000 を開きます（編集画面は `/admin/quiz` にリダイレクト）。

## クイズデータの保存

| 保存先 | 内容 |
|--------|------|
| **ブラウザ `localStorage`** | あなたが作ったクイズ一覧（編集の本体）。消えないよう **エクスポート** を推奨 |
| **サーバー** | サンプルクイズ 1件のみ永続。開催開始時にクライズ本体を送り、**メモリ上だけ**一時保持 |
| **エクスポート JSON** | 機種変更・別ブラウザ用のバックアップ |

GitHub Pages など静的ホスティングでも、**クイズ構成の作成・編集**は利用できます。

1. サイトでクイズを作成・編集（ブラウザに自動保存）
2. **エクスポート**で `クイズ構成名-YYYY-MM-DD.json` をダウンロード
3. 次回は **インポート**で同じファイルを読み込んで編集・開催の準備

### イベント当日（推奨: インターネット参加・同一 Wi‑Fi 不要）

会場に Wi‑Fi がなくても、参加者は **スマホのモバイル回線（4G/5G）** から QR で参加できます。

```bash
npm run online
```

1. 上記をノート PC で実行（初回は `npm install` 済みであること）
2. ターミナルに表示される **参加者用 URL**（`https://….trycloudflare.com`）が QR に使われます
3. ブラウザで http://localhost:3000 を開き、クイズ編集 → **このクイズを開始する**
4. 司会画面・メインモニターは **localhost のまま** で OK。プロジェクターに QR を映す
5. 参加者は QR をスキャン（主催 PC と同じ Wi‑Fi は不要）

開発中は `npm run online:dev`（ホットリロード付き）も使えます。

| コマンド | 用途 |
|----------|------|
| `npm run online` | 本番ビルド + サーバー + Cloudflare トンネル |
| `npm run online:dev` | 開発サーバー + トンネル |

トンネル URL は `.data/public-url.txt` に保存されます。固定 URL が必要な場合は Vercel 等へデプロイし、環境変数 `NEXT_PUBLIC_PUBLIC_URL` を設定してください。

#### 代替: Railway に常設（推奨・ターミナル不要）

会場で `npm run online` を使わない場合は **Railway** へのデプロイが向いています。  
**手順の全文**: [docs/DEPLOY-RAILWAY.md](docs/DEPLOY-RAILWAY.md)（GitHub / Railway アカウント作成から記載）

要点:

1. GitHub にコードを push  
2. Railway で「Deploy from GitHub」  
3. **Generate Domain** で `https://….up.railway.app` を発行  
4. 環境変数 `QUIZ_PUBLIC_URL` と `NEXT_PUBLIC_PUBLIC_URL` にその URL、`QUIZ_STORE_PERSIST=1`  
5. 当日はノート PC のブラウザでその URL を開いて司会（同一 Wi‑Fi 不要）

## GitHub で公開する場合

**ソースを GitHub に置くこと**と、**どこでサイトを動かすか**は別です。

| ホスティング | クイズ編集 | リアルタイム開催（QR・参加・司会） |
|--------------|------------|--------------------------------------|
| **GitHub Pages**（静的のみ） | ○ | ×（API がないため） |
| **Node サーバー**（Vercel / VPS / 自宅 PC など） | ○ | ○ |

### 本番（フル機能）について

GitHub に公開したあとも、**Node.js が動く環境にデプロイすれば本番運用できます**。例:

```bash
npm run build
npm run start
```

- **ノート PC + インターネット**: `npm run online`（推奨・上記）
- **クラウド常設**: Vercel 等 + `NEXT_PUBLIC_PUBLIC_URL`

`npm run online` 実行時は `QUIZ_STORE_PERSIST=1` によりセッションを `.data/` に保存します。クラウド本番のみの場合はメモリのみのため、再起動でセッションが消えます。

### GitHub Pages だけ使う場合

編集・エクスポート／インポート・法務ページのみ利用できます。開催には Node サーバーが別途必要です。

## ロゴの差し替え

1. 画像を `public/images/logo.png` に配置
2. 別パスにする場合は `src/config/appConfig.ts` の `logoPath` を変更

## 初期値

| 項目 | 値 |
|------|-----|
| 管理PIN | `961112` |
| 参加コード | `DEMO2026` |
| 景品対象人数 | 20 |

## 主な画面

| パス | 用途 |
|------|------|
| `/admin/quiz` | クイズ編集（トップ） |
| `/admin/login` | `/admin/quiz` へリダイレクト（旧URL互換） |
| `/host/[sessionId]` | 司会者：進行操作 |
| `/display/[sessionId]` | メインモニター |
| `/join/[sessionId]` | 参加者登録 |
| `/help` ほか | 使い方・法務など（日英中） |

## 法務

メニューから利用規約・プライバシーポリシー（日本語／English／中文）を参照できます。  
運営者の責任範囲・将来の広告表示について記載しています。

## お問い合わせ URL

`src/config/appConfig.ts` の `contactUrl` を GitHub Issues 等に変更してください。

## Supabase 接続（今後）

`src/lib/storage/repository.ts` を Supabase 用に差し替えると、サーバー常時稼働でのマルチ端末同期が可能になります。
