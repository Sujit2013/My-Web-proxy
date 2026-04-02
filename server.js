const express = require("express");
const cors = require("cors");
const fetch = require("node-fetch");
const { URL } = require("url");

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());

// Health check
app.get("/", (req, res) => {
  res.json({ status: "ok", usage: "GET /proxy?url=https://example.com" });
});

// Main proxy endpoint
app.get("/proxy", async (req, res) => {
  const targetUrl = req.query.url;
  if (!targetUrl) return res.status(400).json({ error: "Missing ?url= parameter" });

  try {
    new URL(targetUrl); // validate URL
  } catch {
    return res.status(400).json({ error: "Invalid URL" });
  }

  try {
    const response = await fetch(targetUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.5",
      },
      redirect: "follow",
    });

    const contentType = response.headers.get("content-type") || "text/html";

    // For HTML content, rewrite relative URLs to go through proxy
    if (contentType.includes("text/html")) {
      let html = await response.text();
      const base = new URL(targetUrl);

      // Inject a <base> tag so relative URLs resolve correctly
      html = html.replace(
        /<head([^>]*)>/i,
        `<head$1><base href="${base.origin}${base.pathname}">`
      );

      // Rewrite absolute links to go through the proxy
      // This handles src="//..." and href="//..."
      const proxyOrigin = `${req.protocol}://${req.get("host")}`;
      html = html.replace(
        /(src|href|action)=["'](https?:\/\/[^"']+)["']/gi,
        (match, attr, url) => `${attr}="${proxyOrigin}/proxy?url=${encodeURIComponent(url)}"`
      );

      res.set("Content-Type", "text/html; charset=utf-8");
      res.send(html);
    } else {
      // For non-HTML (CSS, JS, images, etc.), pipe through directly
      res.set("Content-Type", contentType);
      const buffer = await response.buffer();
      res.send(buffer);
    }
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch", details: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Proxy server running on port ${PORT}`);
});
