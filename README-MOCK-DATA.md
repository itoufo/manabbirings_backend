# モックデータ投入ガイド

## 概要
開発・テスト用のモックデータを投入するためのスクリプトです。

## 使用方法

### 1. ローカル環境での使用

#### フルモックデータ投入
```bash
npm run seed:mock
```

作成されるデータ:
- ユーザー: 5人（主催者3人、参加者2人）
- 組織: 3件
- ワークショップ: 8件
- 予約: 多数
- レビュー: 多数
- 通知: 多数

#### クイックシード（最小限）
```bash
npm run seed:quick
```

作成されるデータ:
- テスト主催者: organizer@test.com / password123
- テスト参加者: participant@test.com / password123
- サンプルワークショップ: 1件

### 2. Heroku環境での使用

```bash
# バックエンドアプリで実行
heroku run npm run seed:heroku --app manabilink-api-20250721

# または直接実行
heroku run node scripts/seed-mock-data.js --app manabilink-api-20250721
```

## テストアカウント

### 主催者アカウント
- yamada@example.com / password123 （料理教室）
- sato@example.com / password123 （ヨガ）
- takahashi@example.com / password123 （陶芸）

### 参加者アカウント
- suzuki@example.com / password123
- tanaka@example.com / password123

### 管理者アカウント（別途作成）
- admin@manabilink.com / c7edf298dd701831

## 注意事項

1. **本番環境での使用注意**
   - モックデータは開発・テスト用です
   - 本番環境で実行する場合は十分注意してください

2. **既存データの扱い**
   - スクリプトは既存データを削除しません
   - 重複するメールアドレスがある場合はエラーになります

3. **画像について**
   - プレースホルダー画像を使用しています
   - 本番環境では実際の画像をアップロードしてください

## トラブルシューティング

### データベース接続エラー
```bash
# 環境変数を確認
echo $DATABASE_URL

# Heroku環境の場合
heroku config --app manabilink-api-20250721
```

### 重複エラー
既存のデータと重複する場合は、先にデータベースをリセットしてください：
```bash
# ローカル環境
npm run db:reset

# Heroku環境（注意！全データが削除されます）
heroku run npm run db:reset --app manabilink-api-20250721
```