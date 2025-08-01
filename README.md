# ManabiLink Backend API

ワークショップ特化型プラットフォーム「ManabiLink」のバックエンドAPIサーバーです。

## 🚀 Heroku デプロイ

### 簡単デプロイ（推奨）

1. **Herokuにログイン**
   ```bash
   heroku login
   ```

2. **自動デプロイスクリプトを実行**
   ```bash
   ./deploy.sh
   ```
   このスクリプトは以下を自動で行います：
   - Herokuアプリケーションの作成
   - MySQLデータベースの設定
   - 環境変数の設定
   - アプリケーションのデプロイ

3. **デプロイ完了後のテスト**
   ```bash
   ./test-deploy.sh <your-app-name>
   ```

### 手動デプロイ

詳細な手順は [MANUAL_DEPLOY.md](MANUAL_DEPLOY.md) を参照してください。

### デプロイ後の設定

1. **管理者アカウントの作成**
   ```bash
   heroku run npm run admin:create --app <your-app-name>
   ```

2. **フロントエンドURLの更新**
   ```bash
   heroku config:set FRONTEND_URL=https://your-frontend-url.com --app <your-app-name>
   ```

---

## Database Connection

AWS RDS MySQL connection details:
```bash
mysql -u ruitan -h ruitan.czfveommr6yd.ap-northeast-1.rds.amazonaws.com -p
# Password: c5RHcuyEVAYT
# Database: manabilink
```

## Setup

1. Install dependencies:
```bash
npm install
```

2. Setup database:
```bash
npm run db:setup  # This runs create, migrate, and seed
```

3. Start development server:
```bash
npm run dev
```

## Database Commands

### `npm run db:create`
データベースを作成します。すでに存在する場合はスキップされます。
- `manabilink`データベースを作成

### `npm run db:migrate`
データベースのマイグレーションを実行します。
- 全テーブルの作成・更新
- モデル定義に基づいてテーブル構造を同期
- 実行されるテーブル:
  - `users` - ユーザー情報
  - `workshops` - ワークショップ情報
  - `bookings` - 予約情報
  - `reviews` - レビュー情報

### `npm run db:seed`
テスト用のシードデータを投入します。
- テストユーザーアカウント:
  - 参加者: `participant@example.com` / `password123`
  - 主催者: `organizer@example.com` / `password123`
- サンプルワークショップ3件
  - 陶芸体験ワークショップ
  - 親子パン作り教室
  - 水彩画入門

### `npm run db:reset`
データベースを完全にリセットします。
- **警告**: 全てのテーブルとデータが削除されます
- 全テーブルを削除後、再作成
- データは空の状態になります

### `npm run db:setup`
初期セットアップを一括実行します。
- 以下のコマンドを順番に実行:
  1. `db:create` - データベース作成
  2. `db:migrate` - テーブル作成
  3. `db:seed` - サンプルデータ投入

## Environment Variables

Create a `.env` file with:
```
PORT=3001
NODE_ENV=development
DB_HOST=ruitan.czfveommr6yd.ap-northeast-1.rds.amazonaws.com
DB_USER=ruitan
DB_PASSWORD=c5RHcuyEVAYT
DB_NAME=manabilink
JWT_SECRET=your-secret-key-change-this-in-production
```

## Admin Management

### Create Admin User
```bash
npm run admin:create -- --username <username> --email <email> --name <name> [--role <role>]

# Example:
npm run admin:create -- --username admin --email admin@example.com --name "Admin User" --role super_admin
```

Available roles:
- `super_admin` - Full system access
- `admin` - User and workshop management
- `moderator` - Content moderation only

### Admin API Endpoints

#### Authentication
- `POST /api/admin/login` - Admin login
  ```json
  {
    "username": "admin",
    "password": "generated-password"
  }
  ```

#### Dashboard
- `GET /api/admin/dashboard/stats` - Get dashboard statistics

#### Management
- `GET /api/admin/users` - List all users
- `PUT /api/admin/users/:id/status` - Update user status
- `GET /api/admin/workshops` - List all workshops
- `PUT /api/admin/workshops/:id/status` - Update workshop status
- `GET /api/admin/admins` - List all admins (super_admin only)
- `PUT /api/admin/admins/:id/status` - Update admin status (super_admin only)

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile (protected)
- `PUT /api/auth/profile` - Update user profile (protected)

### Workshops
- `GET /api/workshops` - Get all workshops
- `GET /api/workshops/:id` - Get workshop by ID
- `POST /api/workshops` - Create workshop (organizer only)
- `PUT /api/workshops/:id` - Update workshop (organizer only)
- `DELETE /api/workshops/:id` - Delete workshop (organizer only)
- `GET /api/workshops/my-workshops` - Get organizer's workshops

### Bookings
- `POST /api/bookings` - Create booking
- `GET /api/bookings/my-bookings` - Get user's bookings
- `PUT /api/bookings/:id/cancel` - Cancel booking
- `GET /api/bookings/workshop/:workshopId` - Get workshop bookings (organizer only)