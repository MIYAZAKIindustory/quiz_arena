# Railway への公開手順（GitHub・Railway 初めての方向け）

Quiz Arena を Railway に載せると、**固定の https URL** でクイズを開催できます。  
会場の Wi‑Fi がなくても、参加者はスマホの 4G/5G から QR で参加できます。  
当日、ノート PC で `npm run online` を実行する必要はありません。

---

## 完成イメージ

```
https://あなたのアプリ.up.railway.app  ← サーバー（Railway）
        ↑                    ↑
   主催PC（ブラウザ）      各スマホ（4G/5G）
```

---

## 事前に用意するもの

| もの | 説明 |
|------|------|
| このプロジェクトのフォルダ | 例: `quizapp` |
| メールアドレス | GitHub / Railway 登録用 |
| クレジットカード（任意） | Railway は無料試用クレジット後、従量課金。試用だけならカード不要のこともあります（時期により変動） |
| ブラウザ | Chrome 推奨 |

所要時間の目安: **60〜90 分**（初回）

---

## 第1部: GitHub アカウントとコードの公開

### 1-1. GitHub アカウント作成

1. https://github.com/ を開く  
2. **Sign up** をクリック  
3. メール・パスワード・ユーザー名を登録  
4. メール認証を完了  

### 1-2. 新しいリポジトリ（倉庫）を作る

1. GitHub にログイン  
2. 右上 **+** → **New repository**  
3. 設定例:
   - **Repository name**: `quiz-arena`（任意）
   - **Public** を選択（無料・Railway から読み込みやすい）
   - **Add a README** は **オフ**（手元にコードがあるため）
4. **Create repository**  

作成後、表示される URL をメモ（例: `https://github.com/あなたのユーザー名/quiz-arena`）

### 1-3. 手元の Mac で Git を確認

ターミナルを開き:

```bash
git --version
```

`git version 2.x` と出れば OK。出なければ Xcode コマンドラインツールまたは https://git-scm.com/ からインストール。

### 1-4. プロジェクトを GitHub に送る

ターミナルで、プロジェクトフォルダへ移動（パスは環境に合わせて変更）:

```bash
cd "/Volumes/My Passport/system development/quizapp"
```

初回だけ Git を初期化:

```bash
git init
git branch -M main
```

**送ってはいけないもの**（`.gitignore` に含まれています）:

- `node_modules/`
- `.data/`
- `.env` / `.env.local`

コミット:

```bash
git add .
git status
```

`node_modules` や `.env` が含まれていないことを確認してから:

```bash
git commit -m "Initial commit: Quiz Arena"
```

GitHub へ接続（URL は自分のリポジトリに置き換え）:

```bash
git remote add origin https://github.com/あなたのユーザー名/quiz-arena.git
git push -u origin main
```

ユーザー名とパスワードを聞かれたら、GitHub の **Personal Access Token** を使います（パスワード認証は廃止されています）。

#### Personal Access Token の作り方（初回 push で必要）

1. GitHub → 右上アイコン → **Settings**  
2. 左下 **Developer settings** → **Personal access tokens** → **Tokens (classic)**  
3. **Generate new token (classic)**  
4. Note: `quiz-arena-push`、Scope: **repo** にチェック  
5. 生成された文字列をコピー（再表示されません）  
6. `git push` でパスワードを聞かれたら、**トークンを貼り付け**

---

## 第2部: Railway アカウントとデプロイ

### 2-1. Railway アカウント作成

1. https://railway.com/ を開く  
2. **Login** → **Login with GitHub**  
3. GitHub で Railway にアクセスを **Authorize**  

### 2-2. 新規プロジェクト

1. Railway ダッシュボード → **New Project**  
2. **Deploy from GitHub repo** を選択  
3. 初回は **Configure GitHub App** でリポジトリへのアクセスを許可  
4. 一覧から `quiz-arena`（作った名前）を選択  

自動でビルドが始まります（数分かかります）。

### 2-3. 公開 URL（ドメイン）を発行

1. プロジェクト内のサービス（Web）をクリック  
2. **Settings** タブ → **Networking**（または **Public Networking**）  
3. **Generate Domain** をクリック  
4. 表示された URL をメモ（例: `https://quiz-arena-production-xxxx.up.railway.app`）

### 2-4. 環境変数を設定（重要）

サービス → **Variables** タブで **Add Variable**:

| 変数名 | 値 | 説明 |
|--------|-----|------|
| `QUIZ_PUBLIC_URL` | `https://（2-3でメモしたドメイン）` | QR・参加 URL の本体（末尾スラッシュなし） |
| `NEXT_PUBLIC_PUBLIC_URL` | 同上 | ビルド・一部クライアント用（同じ URL） |
| `QUIZ_STORE_PERSIST` | `1` | セッションをディスクにも保存（推奨） |
| `NODE_ENV` | `production` | 通常 Railway が自動設定（無ければ追加） |

例:

```
QUIZ_PUBLIC_URL=https://quiz-arena-production-a1b2.up.railway.app
NEXT_PUBLIC_PUBLIC_URL=https://quiz-arena-production-a1b2.up.railway.app
QUIZ_STORE_PERSIST=1
```

保存すると **自動で再デプロイ** されます。完了まで 2〜5 分待ちます。

### 2-5. ビルド設定の確認（うまくいかないとき）

**Settings** → **Deploy**:

| 項目 | 値 |
|------|-----|
| Build Command | `npm run build` |
| Start Command | `npm run start` |

Root Directory は空欄（リポジトリ直下）で OK。

---

## 第3部: 動作確認

### 3-1. サイトを開く

ブラウザで Railway の URL を開く（例: `https://….up.railway.app`）。

- クイズ編集画面（`/admin/quiz`）が表示されれば成功  

### 3-2. インターネット参加の確認

編集画面上部のバナーが **「インターネット参加：準備完了」**（緑）になっているか確認。

### 3-3. テスト開催

1. サンプルクイズまたは自作クイズで **このクイズを開始する**  
2. 司会画面が開く → 上部バナーが緑か確認  
3. **QR** を表示  
4. スマホを **Wi‑Fi オフ・4G/5G のみ** にして QR を読み取り  
5. 名前を入力して参加できるか確認  

---

## 第4部: イベント当日の運用

1. ノート PC のブラウザで **Railway の URL** を開く（`npm run online` は不要）  
2. 事前に **エクスポート** した JSON があれば **インポート**  
3. **このクイズを開始する** → 司会・メインモニター  
4. プロジェクターに QR を映す  
5. 参加者はスマホで QR → 参加  

クイズの**問題データ**は引き続きブラウザの localStorage に保存されます。  
別 PC から編集する場合は **エクスポート / インポート** を使ってください。

---

## コードを更新したとき

手元で変更後:

```bash
cd "/Volumes/My Passport/system development/quizapp"
git add .
git commit -m "説明メッセージ"
git push
```

Railway が自動で再ビルド・再デプロイします。

---

## 2-6. レプリカを 1 台に固定（必須に近い）

Quiz Arena はセッションをサーバー内メモリに保持します。**Railway で複数台に増えると**、参加は成功しても回答時に **「クイズが見つかりません」** になることがあります。

1. `quiz_arena` サービス → **Settings** → **Scale**（または Deploy のスケール設定）
2. **Replicas（レプリカ数）を 1** に設定
3. オートスケールがあれば **オフ**

保存後、**新しいセッション**で再テストしてください。

---

## よくあるトラブル

| 症状 | 対処 |
|------|------|
| **回答時「クイズが見つかりません」** | 上記 **レプリカ 1 台**。司会で **新規セッション** を開始し直す |
| ビルド失敗 | Railway の **Deployments** → ログを確認。`npm run build` がローカルで通るか試す |
| QR が localhost のまま | `QUIZ_PUBLIC_URL` を設定し、再デプロイ後にブラウザを再読み込み |
| スマホから参加できない | URL が `https://` か、Railway のサービスが **Running** か確認 |
| 参加者数が増えない | 再デプロイ直後はセッションがリセットされる。新しく「開始」し直す |
| `git push` できない | Personal Access Token を使う。リモート URL が正しいか確認 |

---

## 費用の目安

- Railway は **従量課金**（無料試用クレジットあり）  
- 小規模なクイズイベント程度なら、月 **数ドル〜十数ドル程度** のことが多い（利用時間・人数による）  
- 使わないときは Railway でサービスを **Stop** すると課金を抑えられます  

---

## お問い合わせ URL の変更（任意）

`src/config/appConfig.ts` の `contactUrl` を GitHub Issues などに変更し、push すると本番にも反映されます。

---

## 補足: GitHub Pages との違い

| | GitHub Pages | Railway |
|--|--------------|---------|
| 役割 | 静的サイトのみ | Node サーバー（API 動作） |
| クイズ開催 | × | ○ |

Quiz Arena のリアルタイム開催には **Railway（などの Node ホスティング）** が必要です。
