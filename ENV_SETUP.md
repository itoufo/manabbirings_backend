# ManabiLink Backend 環境変数設定ガイド

## 必要な環境変数

### 1. 基本設定
```bash
NODE_ENV=development          # 開発環境の場合
PORT=3001                     # APIサーバーのポート
JWT_SECRET=your-secret-key    # JWT認証用のシークレットキー
CLIENT_URL=http://localhost:3000  # フロントエンドのURL
```

### 2. データベース設定
```bash
# ローカル開発環境
DB_NAME=manabilink
DB_USER=root
DB_PASSWORD=
DB_HOST=localhost
DB_PORT=3306

# 本番環境（Heroku）
JAWSDB_URL=mysql://username:password@hostname:3306/database_name
```

### 3. Cloudinary設定（画像アップロード）
```bash
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

Cloudinaryアカウントの作成:
1. https://cloudinary.com/ にアクセス
2. アカウントを作成
3. ダッシュボードから認証情報を取得

### 4. Stripe設定（決済処理）
```bash
STRIPE_SECRET_KEY=sk_test_xxxxx      # Stripeのシークレットキー
STRIPE_WEBHOOK_SECRET=whsec_xxxxx    # Webhookのシークレット
```

Stripeアカウントの作成:
1. https://stripe.com/ にアクセス
2. アカウントを作成
3. ダッシュボード > Developers > API keys から取得

### 5. PayPay設定（決済処理）
```bash
PAYPAY_CLIENT_ID=your-client-id
PAYPAY_CLIENT_SECRET=your-client-secret
PAYPAY_MERCHANT_ID=your-merchant-id
```

## ローカル開発環境での設定

1. `/backend/.env`ファイルを作成
2. 上記の環境変数を設定
3. 最低限必要な設定：
   - JWT_SECRET
   - データベース設定

## Heroku本番環境での設定

```bash
# 基本設定
heroku config:set JWT_SECRET=your-production-secret --app manabilink-api-20250721

# Cloudinary設定
heroku config:set CLOUDINARY_CLOUD_NAME=your-cloud-name --app manabilink-api-20250721
heroku config:set CLOUDINARY_API_KEY=your-api-key --app manabilink-api-20250721
heroku config:set CLOUDINARY_API_SECRET=your-api-secret --app manabilink-api-20250721

# Stripe設定
heroku config:set STRIPE_SECRET_KEY=sk_live_xxxxx --app manabilink-api-20250721
heroku config:set STRIPE_WEBHOOK_SECRET=whsec_xxxxx --app manabilink-api-20250721

# PayPay設定
heroku config:set PAYPAY_CLIENT_ID=your-client-id --app manabilink-api-20250721
heroku config:set PAYPAY_CLIENT_SECRET=your-client-secret --app manabilink-api-20250721
heroku config:set PAYPAY_MERCHANT_ID=your-merchant-id --app manabilink-api-20250721
```

## 注意事項

- Cloudinary、Stripe、PayPayの環境変数が設定されていない場合、それぞれの機能は自動的に無効化されます
- 本番環境では必ず本番用のAPIキーを使用してください
- シークレットキーは絶対に公開しないでください
- `.env`ファイルはGitにコミットしないでください（.gitignoreに追加済み）