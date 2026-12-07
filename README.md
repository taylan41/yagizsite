# Yağız Yaman sitesi

Pazarlama ve yapay zekâ görünürlük danışmanlığı sitesi. Düz HTML, CSS ve JavaScript; derleme adımı yok.

Canlı adres: https://yagiz-yaman.taylan-ef7.workers.dev/

## Klasörler

- `public/` sitenin tamamı. Her sayfa kendi klasöründe bir `index.html` dosyasıdır.
  - `index.html` ana sayfa
  - `danisanprime/`, `prime-ai/`, `gizlilik/` sayfalar
  - `blog/` blog listesi ve yazılar
  - `assets/site.css`, `assets/site.js` ortak stil ve betik
  - `404.html`, `sitemap.xml`, `robots.txt`, `og.png`, `favicon.svg`
- `wrangler.jsonc` Cloudflare Workers yayın ayarı

## Bilgisayarda açmak

```
npx wrangler dev
```

ya da `public` klasöründe herhangi bir statik sunucu (örnek: `python -m http.server`).

## Yayınlamak

```
npx wrangler deploy
```

Yeni sayfa ya da blog yazısı eklenince `public/sitemap.xml` dosyasına da satırı eklenir.

## Not

Bu depo 07.12.2026'da canlı sitedeki dosyalardan oluşturuldu.
