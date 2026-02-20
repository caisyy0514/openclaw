# Zeabur Deployment Configuration

## 环境变量设置
在 Zeabur 控制面板中，请务必设置以下环境变量：
- `GEMINI_API_KEY`: 您的 Google Gemini API 密钥。
- `NODE_ENV`: 设置为 `production`。

## 部署步骤
1. 将此代码推送到您的 GitHub 仓库。
2. 在 Zeabur 中点击 "Deploy Service" -> "GitHub"。
3. 选择该仓库。
4. Zeabur 会自动识别 `Dockerfile` 并开始构建。
5. 部署完成后，您可以通过 Zeabur 提供的域名访问 OpenClaw 模拟器。
