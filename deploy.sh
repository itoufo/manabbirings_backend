#!/bin/bash

echo "ManabiLink Backend - Heroku デプロイスクリプト"
echo "============================================="

# 色の定義
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Herokuログイン確認
echo -e "${YELLOW}1. Herokuにログインしていることを確認してください${NC}"
heroku auth:whoami
if [ $? -ne 0 ]; then
    echo -e "${RED}Herokuにログインしていません。'heroku login' を実行してください。${NC}"
    exit 1
fi

# アプリケーション名の設定
APP_NAME="manabilink-api-$(date +%Y%m%d)"
echo -e "\n${YELLOW}2. Herokuアプリケーション名: ${APP_NAME}${NC}"

# Herokuアプリケーションの作成
echo -e "\n${YELLOW}3. Herokuアプリケーションを作成しています...${NC}"
heroku create $APP_NAME
if [ $? -ne 0 ]; then
    echo -e "${RED}アプリケーション作成に失敗しました${NC}"
    exit 1
fi

# ClearDB MySQLアドオンの追加
echo -e "\n${YELLOW}4. ClearDB MySQLアドオンを追加しています...${NC}"
heroku addons:create cleardb:ignite --app $APP_NAME

# 環境変数の設定
echo -e "\n${YELLOW}5. 環境変数を設定しています...${NC}"

# JWT Secret
JWT_SECRET=$(openssl rand -base64 32)
heroku config:set JWT_SECRET=$JWT_SECRET --app $APP_NAME

# Frontend URL (後で更新する必要があります)
heroku config:set FRONTEND_URL=http://localhost:3000 --app $APP_NAME

# Node環境
heroku config:set NODE_ENV=production --app $APP_NAME

# デプロイ
echo -e "\n${YELLOW}6. アプリケーションをデプロイしています...${NC}"
git push heroku main

# デプロイ成功確認
if [ $? -eq 0 ]; then
    echo -e "\n${GREEN}デプロイが成功しました！${NC}"
    
    # アプリケーションURL表示
    APP_URL="https://${APP_NAME}.herokuapp.com"
    echo -e "\n${GREEN}アプリケーションURL: ${APP_URL}${NC}"
    
    # 環境変数の確認
    echo -e "\n${YELLOW}7. 設定された環境変数:${NC}"
    heroku config --app $APP_NAME
    
    # 管理者アカウント作成の案内
    echo -e "\n${YELLOW}8. 管理者アカウントを作成するには、以下のコマンドを実行してください:${NC}"
    echo "heroku run npm run admin:create --app $APP_NAME"
    
    # ログ確認の案内
    echo -e "\n${YELLOW}9. ログを確認するには、以下のコマンドを実行してください:${NC}"
    echo "heroku logs --tail --app $APP_NAME"
    
    # 重要な情報の保存
    echo -e "\n${YELLOW}10. 重要: 以下の情報を安全に保管してください:${NC}"
    echo "App Name: $APP_NAME"
    echo "App URL: $APP_URL"
    echo "JWT Secret: $JWT_SECRET"
    
    # デプロイ情報をファイルに保存
    echo "Heroku App Name: $APP_NAME" > heroku-deploy-info.txt
    echo "Heroku App URL: $APP_URL" >> heroku-deploy-info.txt
    echo "Deploy Date: $(date)" >> heroku-deploy-info.txt
    echo -e "\n${GREEN}デプロイ情報が heroku-deploy-info.txt に保存されました${NC}"
    
else
    echo -e "\n${RED}デプロイに失敗しました${NC}"
    exit 1
fi
