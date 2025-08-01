# Heroku デプロイ手順

## 前提条件
- Heroku CLIがインストールされていること
- Herokuアカウントを持っていること

## デプロイ手順

### 1. Herokuにログイン
```bash
heroku login
```

### 2. Herokuアプリケーションを作成
```bash
heroku create manabilink-api
```

### 3. ClearDB MySQLアドオンを追加
```bash
heroku addons:create cleardb:ignite
```

### 4. 環境変数を設定
```bash
# JWT Secret
heroku config:set JWT_SECRET=your-super-secret-jwt-key-here

# Frontend URL (CORS設定用)
heroku config:set FRONTEND_URL=https://your-frontend-url.com

# Node環境
heroku config:set NODE_ENV=production
```

### 5. デプロイ
```bash
git add .
git commit -m "Prepare for Heroku deployment"
git push heroku main
```

### 6. 管理者アカウントを作成
```bash
heroku run npm run admin:create
```

### 7. ログを確認
```bash
heroku logs --tail
```

## 環境変数一覧

| 変数名 | 説明 | 必須 |
|--------|------|------|
| CLEARDB_DATABASE_URL | MySQL接続文字列（Herokuが自動設定） | ✓ |
| JWT_SECRET | JWT署名用の秘密鍵 | ✓ |
| FRONTEND_URL | フロントエンドのURL（CORS用） | ✓ |
| NODE_ENV | 実行環境（production） | ✓ |

## トラブルシューティング

### データベース接続エラー
- `heroku config`でCLEARDB_DATABASE_URLが設定されているか確認
- `heroku logs --tail`でエラーログを確認

### CORS エラー
- FRONTEND_URL環境変数が正しく設定されているか確認
- フロントエンドのURLが正しいか確認

### マイグレーションエラー
- `heroku run npm run db:migrate`を手動で実行
- データベース接続が正常か確認