// Tell Bing (and the other IndexNow search engines: Yandex, Seznam, Naver)
// that the site's pages are new or changed, so they crawl them within days
// instead of weeks. Bing's index also feeds ChatGPT search and Copilot.
//
// Run after a deploy:  node scripts/indexnow.mjs
// Or for a few pages:  node scripts/indexnow.mjs https://www.alfaair.net/areas/ain-shams
//
// The key file public/<KEY>.txt proves to the search engines that we own the site.
const HOST = 'www.alfaair.net';
const KEY = '8a53a41a44756a8a41caa31e1d06727c';

async function sitemapUrls() {
  const res = await fetch(`https://${HOST}/sitemap.xml`);
  if (!res.ok) throw new Error(`sitemap.xml: HTTP ${res.status}`);
  const xml = await res.text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
}

const urls = process.argv.length > 2 ? process.argv.slice(2) : await sitemapUrls();
const extra = [`https://${HOST}/llms.txt`];
const urlList = [...new Set([...urls, ...(process.argv.length > 2 ? [] : extra)])].filter((u) => new URL(u).host === HOST);

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList }),
});
console.log(`IndexNow: sent ${urlList.length} URLs -> HTTP ${res.status} ${res.statusText}`);
const body = await res.text();
if (body) console.log(body.slice(0, 500));
// 200 = received, 202 = received and the key is being checked. Anything else is a problem.
if (res.status !== 200 && res.status !== 202) process.exit(1);
