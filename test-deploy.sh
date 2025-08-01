#!/bin/bash

# 色の定義
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

if [ -z "$1" ]; then
    echo "Usage: ./test-deploy.sh <heroku-app-name>"
    exit 1
fi

APP_NAME=$1
BASE_URL="https://${APP_NAME}.herokuapp.com"

echo "ManabiLink API デプロイテスト"
echo "=============================="
echo "App Name: $APP_NAME"
echo "Base URL: $BASE_URL"
echo ""

# 1. ヘルスチェック
echo -e "${YELLOW}1. ヘルスチェック${NC}"
HEALTH_RESPONSE=$(curl -s "${BASE_URL}/api/health")
if echo "$HEALTH_RESPONSE" | grep -q "OK"; then
    echo -e "${GREEN}✓ ヘルスチェック成功${NC}"
    echo "Response: $HEALTH_RESPONSE"
else
    echo -e "${RED}✗ ヘルスチェック失敗${NC}"
    exit 1
fi

# 2. ルートエンドポイント
echo -e "\n${YELLOW}2. ルートエンドポイント${NC}"
ROOT_RESPONSE=$(curl -s "${BASE_URL}/")
if echo "$ROOT_RESPONSE" | grep -q "Welcome to ManabiLink API"; then
    echo -e "${GREEN}✓ ルートエンドポイント成功${NC}"
    echo "Response: $ROOT_RESPONSE"
else
    echo -e "${RED}✗ ルートエンドポイント失敗${NC}"
fi

# 3. ワークショップ一覧（認証不要）
echo -e "\n${YELLOW}3. ワークショップ一覧取得${NC}"
WORKSHOPS_RESPONSE=$(curl -s "${BASE_URL}/api/workshops")
echo "Response: $WORKSHOPS_RESPONSE"

# 4. 環境変数の確認
echo -e "\n${YELLOW}4. 環境変数の確認${NC}"
heroku config --app $APP_NAME

# 5. ログの最新10行
echo -e "\n${YELLOW}5. アプリケーションログ（最新10行）${NC}"
heroku logs -n 10 --app $APP_NAME

echo -e "\n${GREEN}テスト完了！${NC}"
echo ""
echo "次のステップ:"
echo "1. 管理者アカウントの作成:"
echo "   heroku run npm run admin:create --app $APP_NAME"
echo ""
echo "2. フロントエンドURLの更新:"
echo "   heroku config:set FRONTEND_URL=<your-frontend-url> --app $APP_NAME"
echo ""
echo "3. リアルタイムログの確認:"
echo "   heroku logs --tail --app $APP_NAME"