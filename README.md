# Web Proxy Server

A simple proxy server that fetches any website and returns it, bypassing school/network filters.

## Deploy for FREE on Render.com

1. Push this folder to a GitHub repo
2. Go to https://render.com and sign up (free)
3. Click "New" → "Web Service"
4. Connect your GitHub repo
5. It auto-detects settings from render.yaml
6. Click "Deploy" — you'll get a URL like `https://your-proxy.onrender.com`

## Deploy on Railway.app

1. Push to GitHub
2. Go to https://railway.app and sign up
3. Click "New Project" → "Deploy from GitHub"
4. Select your repo → it deploys automatically

## Usage

Once deployed, browse any site:
```
https://your-proxy-url.onrender.com/proxy?url=https://youtube.com
```

## Use in your app

Set the `VITE_PROXY_URL` environment variable in your Lovable project to your deployed proxy URL, then the Web Proxy page will use it automatically.
