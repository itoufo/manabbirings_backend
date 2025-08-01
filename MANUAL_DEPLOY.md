# ManabiLink Backend - Heroku手動デプロイ手順

## 事前準備

1. **Heroku CLIのインストール**
   ```bash
   # macOS
   brew tap heroku/brew && brew install heroku
   
   # その他のOS
   # https://devcenter.heroku.com/articles/heroku-cli
   ```

2. **Herokuにログイン**
   ```bash
   heroku login
   ```

## デプロイ手順

### ステップ1: Herokuアプリケーションの作成

```bash
# アプリケーション名は一意である必要があります
heroku create manabilink-api-[your-unique-id]

# 例:
heroku create manabilink-api-20240721
```

### ステップ2: ClearDB MySQLアドオンの追加

```bash
# 無料プランのClearDB MySQL
heroku addons:create cleardb:ignite
```

### ステップ3: 環境変数の設定

```bash
# JWT Secret（ランダムな文字列を生成）
heroku config:set JWT_SECRET=$(openssl rand -base64 32)

# Frontend URL（後で本番URLに更新）
heroku config:set FRONTEND_URL=http://localhost:3000

# Node環境
heroku config:set NODE_ENV=production
```

### ステップ4: デプロイ

```bash
# Gitリポジトリが初期化されていることを確認
git status

# Herokuリモートを追加（自動で追加されない場合）
heroku git:remote -a your-app-name

# デプロイ
git push heroku main
```

### ステップ5: 動作確認

```bash
# アプリケーションを開く
heroku open

# ヘルスチェック
curl https://your-app-name.herokuapp.com/api/health

# ログを確認
heroku logs --tail
```

### ステップ6: 管理者アカウントの作成

```bash
heroku run npm run admin:create
```

プロンプトに従って管理者情報を入力:
- Username: admin
- Email: admin@example.com
- Password: [secure-password]
- Name: System Admin

### ステップ7: データベースの確認

```bash
# データベース情報を表示
heroku config | grep CLEARDB_DATABASE_URL

# データベースに接続（オプション）
heroku run npm run console
```

## トラブルシューティング

### 1. デプロイが失敗する場合

```bash
# ビルドログを確認
heroku logs --tail

# Node.jsバージョンを確認
heroku run node --version
```

### 2. データベース接続エラー

```bash
# 環境変数を確認
heroku config

# データベースマイグレーションを手動実行
heroku run npm run db:migrate
```

### 3. CORS エラー

```bash
# Frontend URLを正しく設定
heroku config:set FRONTEND_URL=https://your-frontend-domain.com
```

## 重要な注意事項

1. **JWT_SECRET**は必ず強力なランダム文字列を使用
2. **FRONTEND_URL**は本番環境のURLに更新する
3. デプロイ後は必ず動作確認を行う
4. 定期的にログを確認してエラーがないか監視する

## 次のステップ

1. フロントエンドのデプロイ
2. カスタムドメインの設定
3. SSL証明書の設定（Herokuは自動で提供）
4. モニタリングツールの設定

## 便利なコマンド

```bash
# アプリケーション情報
heroku info

# 環境変数一覧
heroku config

# プロセス状態
heroku ps

# データベースバックアップ
heroku pg:backups:capture

# アプリケーションの再起動
heroku restart
```