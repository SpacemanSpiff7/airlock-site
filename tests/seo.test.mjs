import { createHash } from 'node:crypto';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { readFile, stat } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createServer } from 'vite';

const origin = 'https://airlockapp.org';
const pages = [
  ['/', 'index.html', [
    'Breathe before', 'App Blocking is optional:', 'The flower can change as the day goes.',
    'By default, 15 seconds of guided breathing in Airlock earns 5 minutes of Airtime.',
    'pause the session and tap <strong>End session</strong>',
    'Unlock for a few minutes.', 'Your breathing and blocking records stay on your iPhone.'
  ]],
  ['/privacy/', 'privacy/index.html', [
    'Last updated: 2026-11-24', 'Data stored on your device', 'Optional developer tips',
    'Optional Apple analytics and diagnostics', 'Live Activity timer',
    'Airlock automatically saves a local copy of its daily history in shared storage',
    'It does not include your Screen Time selections, PIN record, or Airlock settings.',
    'Settings → About → Export history', 'This copy is not uploaded to a server.',
    'A local shared-history copy can remain while another app that uses the shared storage is installed.',
    'Retention and deletion', 'contact@airlockapp.org'
  ]],
  ['/support/', 'support/index.html', ['Tell us what happened.', 'Why does Airlock need Screen Time permission?', 'Where is my data?', 'How do I report a bug?', 'Use Airtime opens Airlock directly', 'You can also open Airlock yourself.', 'Unlock for 5 min', 'contact@airlockapp.org']],
  ['/study/', 'study/index.html', ['Name one concrete task.', 'Your next block', 'Return at', 'Next action', 'iOS 26 or later', 'no subscription', 'not endorsements of Airlock']],
  ['/block-instagram/', 'block-instagram/index.html', ['Block Instagram.', 'Keep Messages.', 'Instagram DMs', 'Screen Time', 'Unlock for 5 min', 'Morning Lock', 'iOS 26 or later', 'no subscription']],
  ['/press/', 'press/index.html', ['Press kit', 'iOS 26 or later', 'contact@airlockapp.org', '15 minutes selected', 'Simulator captures use sample data.', 'Download press kit']]
];
const server = await createServer({ configLoader: 'runner', server: { middlewareMode: true, ws: false }, appType: 'custom' });
after(() => server.close());
const { render } = await server.ssrLoadModule('/src/entry-server.tsx');
const { CampaignLinks, campaignLinksForSource } = await server.ssrLoadModule('/src/attribution.ts');
const manifest = JSON.parse(await readFile('dist/.vite/manifest.json', 'utf8'));
const decode = value => value.replaceAll('&amp;', '&');

test('Latin fonts stay small and keep their full companions for other characters', async () => {
  for (const face of ['BagelFatOne-Regular', 'PlusJakartaSans-Regular', 'PlusJakartaSans-SemiBold', 'PlusJakartaSans-Bold']) {
    const full = manifest[`src/assets/fonts/${face}.ttf`];
    const latin = manifest[`src/assets/fonts/${face}-latin.ttf`];
    assert.ok(full && latin, `Missing full or Latin font for ${face}`);
    const bytes = (await stat('dist/' + latin.file)).size;
    assert.ok(bytes > 0 && bytes < (await stat('dist/' + full.file)).size / 2, face);
  }
  const license = await readFile('dist/fonts/OFL.txt', 'utf8');
  assert.ok(license.includes('The Bagel Fat Project Authors'));
  assert.ok(license.includes('The Plus Jakarta Sans Project Authors'));
});

for (const [route, file, content] of pages) {
  test(`${route} has complete static content, semantic landmarks and matching canonical`, async () => {
    const html = await readFile(`dist/${file}`, 'utf8');
    assert.equal((html.match(/rel="canonical"/g) ?? []).length, 1);
    assert.ok(html.includes(`<link rel="canonical" href="${origin}${route}"`));
    assert.equal((html.match(/<h1\b/g) ?? []).length, 1);
    assert.ok(html.includes('<main id="main"'));
    assert.ok(html.includes('<nav aria-label="Primary navigation"'));
    assert.ok(html.includes('<footer'));
    for (const text of content) assert.ok(html.includes(text), `Missing pre-JS content: ${text}`);
    // Compare the complete React render, not only a short list of SEO keywords.
    const rendered = render(route).replace(/\b(src|poster|href)="(\/src\/assets\/[^"?]+)"/g, (_, attribute, source) => {
      assert.ok(manifest[source.slice(1)], `Missing manifest asset: ${source}`);
      return `${attribute}="/${manifest[source.slice(1)].file}"`;
    });
    assert.ok(html.includes(`<div id="root">${rendered}</div>`));
    assert.ok(!html.includes('/src/'), 'Production HTML must not request source assets');
  });

  test(`${route} links, images, posters, scripts and styles resolve before JavaScript`, async () => {
    const html = await readFile(`dist/${file}`, 'utf8');
    for (const [, raw] of html.matchAll(/\b(?:src|poster|href)="([^"]+)"/g)) {
      const url = new URL(decode(raw), `${origin}${route}`);
      if (url.origin !== origin) continue;
      const target = url.pathname.endsWith('/') ? `${url.pathname}index.html` : url.pathname;
      const path = resolve('dist', `.${target}`);
      assert.ok((await stat(path)).size > 0, `Missing or empty local resource: ${raw}`);
      if (url.hash) {
        const targetHtml = await readFile(path, 'utf8');
        assert.ok(targetHtml.includes(`id="${url.hash.slice(1)}"`), `Missing link anchor: ${raw}`);
      }
    }
    const cssUrls = [...html.matchAll(/<link[^>]+href="([^"]+\.css)"/g)];
    assert.ok(cssUrls.length > 0, 'Static page must load styles');
    for (const [, cssUrl] of cssUrls) {
      const css = await readFile(resolve('dist', `.${cssUrl}`), 'utf8');
      for (const [, raw] of css.matchAll(/url\(["']?([^\)"']+)["']?\)/g)) {
        if (raw.startsWith('data:')) continue;
        const asset = new URL(raw, origin + cssUrl);
        assert.ok((await stat(resolve('dist', `.${asset.pathname}`))).size > 0, `Missing CSS asset: ${raw}`);
      }
    }
  });
}

test('privacy explains version-dependent features before the dated policy article', async () => {
  const html = await readFile('dist/privacy/index.html', 'utf8');
  const header = html.match(/<header class="document-heading">([\s\S]*?)<\/header>/)?.[1];
  assert.match(header, /Exporting your history, automatically sharing daily history with companion apps on your iPhone, and using the optional Live Activity timer require Airlock 1\.2 or later\./);
});

test('robots permits crawling and sitemap contains exactly the canonical pages', async () => {
  const robots = await readFile('dist/robots.txt', 'utf8');
  assert.match(robots, /User-agent: \*\s+Allow: \/\s+Sitemap: https:\/\/airlockapp\.org\/sitemap\.xml/);
  assert.ok(!robots.includes('Disallow:'));
  const sitemap = await readFile('dist/sitemap.xml', 'utf8');
  assert.ok(sitemap.includes('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"'));
  assert.deepEqual([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]), pages.map(([route]) => origin + route));
});

test('sitemap dates describe changed pages and use valid UTC calendar dates', async () => {
  const sitemap = await readFile('dist/sitemap.xml', 'utf8');
  const dated = new Set();
  for (const [, entry] of sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const dates = [...entry.matchAll(/<lastmod>([^<]*)<\/lastmod>/g)];
    if (dates.length === 0) continue;
    const url = entry.match(/<loc>([^<]+)<\/loc>/)[1];
    assert.equal(dates.length, 1, url);
    const day = dates[0][1];
    assert.match(day, /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(new Date(day).toISOString().slice(0, 10), day);
    assert.ok(day <= new Date().toISOString().slice(0, 10), url);
    dated.add(url);
  }
  for (const route of ['/', '/study/', '/block-instagram/', '/press/']) {
    assert.ok(dated.has(origin + route), route);
  }
});

test('the homepage title names the iPhone app and the description explains a manual unlock', async () => {
  const html = await readFile('dist/index.html', 'utf8');
  const head = html.slice(0, html.indexOf('</head>'));
  const titles = [...head.matchAll(/<title>([^<]+)<\/title>/g)];
  assert.deepEqual(titles.map(match => decode(match[1])), ['Airlock: Breathe & Focus | Free iPhone App Blocker']);
  const descriptions = [...head.matchAll(/<meta\s+name="description"\s+content="([^"]+)"/g)];
  assert.equal(descriptions.length, 1);
  assert.match(descriptions[0][1], /apps to block.*guided breathing.*tap Unlock.*iOS 26 or later/);
});

test('only the homepage offers the native Safari banner for Airlock', async () => {
  for (const [route, file] of pages) {
    const html = await readFile(`dist/${file}`, 'utf8');
    const tags = html.match(/<meta\b[^>]*name="apple-itunes-app"[^>]*>/gi) ?? [];
    assert.equal(tags.length, route === '/' ? 1 : 0, route);
    if (route === '/') {
      assert.ok(html.slice(0, html.indexOf('</head>')).includes(tags[0]));
      const content = tags[0].match(/\bcontent="([^"]+)"/)[1];
      assert.equal(decode(content), 'app-id=6808816509, affiliate-data=pt=128785261&ct=website_safari');
    }
  }
});

test('the public homepage identifies the same app and Instagram account as its visible links', async () => {
  const html = await readFile('dist/index.html', 'utf8');
  const head = html.slice(0, html.indexOf('</head>'));
  const records = [...head.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map(match => JSON.parse(match[1]))
    .filter(record => record['@type'] === 'MobileApplication');
  assert.equal(records.length, 1);
  const [app] = records;
  const store = 'https://apps.apple.com/us/app/airlock-breathe-focus/id6808816509';
  const instagram = 'https://www.instagram.com/airlockapp/';
  assert.equal(app['@context'], 'https://schema.org');
  assert.equal(app.name, 'Airlock: Breathe & Focus');
  assert.equal(app.url, origin + '/');
  assert.equal(app.identifier, '6808816509');
  assert.deepEqual(new Set(app.sameAs), new Set([store, instagram]));
  assert.ok(html.includes(`href="${instagram}"`));
  assert.ok(html.includes(`href="https://apps.apple.com/app/apple-store/id${app.identifier}?`));
});

test('a missing or denied WebGL 2 context skips the decorative renderer', async () => {
  const { createFiberRenderer } = await server.ssrLoadModule('/src/components/GhostFibers.tsx');
  for (const unavailable of [() => null, () => { throw new DOMException('Denied', 'SecurityError'); }]) {
    const requests = [];
    const canvas = { getContext(type) { requests.push(type); return unavailable(); } };
    assert.equal(createFiberRenderer(canvas, 1), null);
    assert.deepEqual(requests, ['webgl2']);
  }
});

test('the study recording link targets the playable video and identifies the earlier version', async () => {
  const home = await readFile('dist/index.html', 'utf8');
  const study = await readFile('dist/study/index.html', 'utf8');
  assert.match(study, /href="\.\.\/#session-video">Watch [^<]*earlier version of Airlock<\/a>/);
  assert.equal(home.split('id="session-video"').length - 1, 1);
  assert.match(home, /<video\b[^>]*\bid="session-video"[^>]*\bcontrols\b/);
  assert.match(home, /<h3 id="breathe">/);
});

test('the breathing demo exposes playback controls and starts with a static first frame', async () => {
  const html = await readFile('dist/index.html', 'utf8');
  const video = html.match(/<video\b[^>]*>/)?.[0];
  assert.ok(video, 'Missing homepage breathing demo');
  assert.match(video, /\bcontrols(?:=""|\s|>)/);
  assert.match(video, /poster="[^"]+"/);
  assert.match(video, /preload="none"/);
  assert.doesNotMatch(video, /\bautoplay\b/i);
});

test('step 01 shows the released Greenhouse setup before authorization and defers the image', async () => {
  const html = await readFile('dist/index.html', 'utf8');
  const asset = '/' + manifest['src/assets/screens/greenhouse.webp'].file;
  const tag = html.match(/<img\b[^>]+>/g).find(image => image.includes(`src="${asset}"`));
  assert.ok(tag);
  assert.match(tag, /loading="lazy"/);
  assert.match(tag, /width="1206"/);
  assert.match(tag, /height="2622"/);
  assert.match(tag, /alt="Set up App Blocking at the top of Greenhouse before Screen Time access is granted\."/);
  assert.ok(html.includes('Skipped setup? Open Greenhouse and tap <strong>Set up App Blocking</strong>.'));
  // Airlock 1.1 before authorization. The older Greenhouse image showed an obsolete Edit selection row.
  const webp = await readFile(resolve('dist', '.' + asset));
  assert.equal(createHash('sha256').update(webp).digest('hex'),
    '5ba26d4d61dd1853d369f671261f2871828a507564192a77e652b916d15094ee');
  assert.ok(!html.match(/<link\b[^>]+>/g).some(link => link.includes(`href="${asset}"`)));
});

test('the study guide offers both paper sizes as direct downloads before JavaScript', async () => {
  const html = await readFile('dist/study/index.html', 'utf8');
  for (const [size, label] of [['letter', 'US Letter'], ['a4', 'A4']]) {
    const href = `/study/airlock-study-guide-${size}.pdf`;
    assert.ok(html.includes(`<a href="${href}" download="">Download fillable ${label} PDF</a>`));
    const file = await readFile(resolve('dist', `.${href}`));
    assert.equal(file.toString('ascii', 0, 5), '%PDF-');
    assert.equal((file.toString('latin1').match(/\/FT \/Tx\b/g) ?? []).length, 4);
  }
});

test('default and Instagram attribution preserve the exact App Store destination and campaign', () => {
  for (const [source, campaign] of [[null, 'website'], ['', 'website'], ['other', 'website'], ['ig', 'instagram_bio'], ['instagram', 'instagram_bio'], [' IG ', 'instagram_bio']]) {
    const links = campaignLinksForSource(source);
    const url = new URL(links.appStoreUrl);
    assert.equal(links.siteSearch, campaign === 'instagram_bio' ? '?utm_source=ig' : '');
    assert.equal(url.origin + url.pathname, 'https://apps.apple.com/app/apple-store/id6808816509');
    assert.equal(url.searchParams.get('pt'), '128785261');
    assert.equal(url.searchParams.get('ct'), campaign);
    assert.equal(url.searchParams.get('mt'), '8');
  }
});

test('untagged visits from Instagram’s link redirect use the Instagram experience', () => {
  const instagram = campaignLinksForSource('ig');
  const website = campaignLinksForSource(null);
  const redirect = 'https://l.instagram.com/';
  assert.equal(campaignLinksForSource(null, redirect), instagram);
  assert.equal(campaignLinksForSource(null, redirect + '?u=example'), instagram);
  assert.equal(campaignLinksForSource('newsletter', redirect), website);
  assert.equal(campaignLinksForSource('', redirect), website);
  assert.equal(campaignLinksForSource(null, 'https://l.instagram.com.example.org/'), website);
  assert.equal(campaignLinksForSource(null, 'https://airlockapp.org/'), website);
  assert.equal(campaignLinksForSource(null, ''), website);
});

test('the homepage keeps the download first and offers Instagram visitors the one-app setup guide', async () => {
  const { HomePage } = await server.ssrLoadModule('/src/pages/HomePage.tsx');
  const exercise = 'https://www.instagram.com/airlockapp/reel/DfNU9EsAreW/';
  const setup = '/block-instagram/?utm_source=ig';
  for (const [source, expectedHref, label] of [
    [null, '#how-it-works', 'Meet Airlock'],
    ['newsletter', '#how-it-works', 'Meet Airlock'],
    ['ig', setup, 'How to block Instagram'],
    ['Instagram', setup, 'How to block Instagram']
  ]) {
    const value = campaignLinksForSource(source);
    const page = renderToStaticMarkup(createElement(CampaignLinks.Provider, { value }, createElement(HomePage)));
    const hero = decode(page.match(/<div class="hero-actions">(.*?)<\/div>/s)[1]);
    const links = [...hero.matchAll(/<a [^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/gs)];
    assert.deepEqual(links.map(link => link[1]), [value.appStoreUrl, expectedHref]);
    assert.ok(links[0][2].startsWith('Download Airlock free'));
    assert.ok(links[1][2].startsWith(label));
    assert.equal(page.split(exercise).length - 1, 1);
    assert.ok(page.indexOf(exercise) > page.indexOf('id="breathe"'));
  }
});

test('the demo caption offers the same App Store destination as the rest of the page', async () => {
  const { HomePage } = await server.ssrLoadModule('/src/pages/HomePage.tsx');
  for (const source of [null, 'ig']) {
    const value = campaignLinksForSource(source);
    const home = renderToStaticMarkup(createElement(CampaignLinks.Provider, { value }, createElement(HomePage)));
    const caption = decode(home.match(/<figure class="loop-story-media">.*?<figcaption>(.*?)<\/figcaption>/s)[1]);
    const links = [...caption.matchAll(/<a [^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/gs)];
    assert.deepEqual(links.map(link => link[1]), [value.appStoreUrl]);
    assert.match(links[0][0], /rel="noreferrer"/);
    assert.ok(links[0][2].startsWith('Download Airlock free'));
  }
});

test('an Instagram visitor can open the study guide and keep the same download campaign', async () => {
  const { HomePage } = await server.ssrLoadModule('/src/pages/HomePage.tsx');
  const { StudyPage } = await server.ssrLoadModule('/src/pages/StudyPage.tsx');
  const renderLinks = (Page, source) => {
    const value = campaignLinksForSource(source);
    const html = renderToStaticMarkup(createElement(CampaignLinks.Provider, { value }, createElement(Page)));
    return [...html.matchAll(/href="([^"]+)"/g)].map(match => match[1].replaceAll('&amp;', '&'));
  };
  const home = renderLinks(HomePage, 'Instagram');
  const guide = home.find(href => href.startsWith('./study/'));
  assert.equal(guide, './study/?utm_source=ig');
  const study = renderLinks(StudyPage, new URL(guide, origin).searchParams.get('utm_source'));
  assert.ok(study.includes('../?utm_source=ig#session-video'));
  assert.ok(renderLinks(StudyPage, null).includes('../#session-video'));
  assert.ok(study.includes(campaignLinksForSource('ig').appStoreUrl));
  assert.ok(study.includes('../?utm_source=ig'));
  assert.ok(study.filter(href => href.includes('cornell.edu') || href.includes('unc.edu')).every(href => !href.includes('utm_source')));
  assert.ok(renderLinks(StudyPage, 'other').includes(campaignLinksForSource(null).appStoreUrl));
});

test('Support explains when unused Airtime expires and which earnings a change affects', async () => {
  const html = await readFile('dist/support/index.html', 'utf8');
  const answers = [...html.matchAll(/<details>(.*?)<\/details>/gs)].map(match => match[1].replace(/<[^>]+>/g, ' '));
  const expiry = answers.find(text => text.includes('unused Airtime'));
  assert.ok(expiry);
  assert.match(expiry, /by default, unused Airtime expires four hours after you earn it/i);
  assert.match(expiry, /Breathe.*Unlock Settings.*Expires after.*Save.*only.*earn after/i);
});

test('Support offers one optional public review link after help, without any campaign data', async () => {
  const { SupportPage } = await server.ssrLoadModule('/src/pages/SupportPage.tsx');
  const checkReview = html => {
    const href = 'https://apps.apple.com/app/id6808816509?action=write-review';
    const links = [...html.matchAll(/<a [^>]*href="([^"]*write-review[^"]*)"[^>]*>(.*?)<\/a>/gs)];
    assert.deepEqual(links.map(link => link[1]), [href]);
    assert.match(links[0][2], /public.*App Store/i);
    assert.ok(links[0][0].includes('rel="noreferrer"'));
    assert.ok(html.includes('mailto:contact@airlockapp.org?subject=Airlock%20support'));
    assert.ok(links[0].index > html.lastIndexOf('</details>'));
  };
  checkReview(await readFile('dist/support/index.html', 'utf8'));
  for (const source of [null, 'ig']) {
    const value = campaignLinksForSource(source);
    checkReview(renderToStaticMarkup(createElement(CampaignLinks.Provider, { value }, createElement(SupportPage))));
  }
});

test('support and privacy footers lead to Airlock with the same download campaign', async () => {
  for (const [route, name, other] of [['support', 'SupportPage', 'privacy'], ['privacy', 'PrivacyPage', 'support']]) {
    const { [name]: Page } = await server.ssrLoadModule('/src/pages/' + name + '.tsx');
    const checkFooter = (html, value) => {
      const footer = decode(html.match(/<footer\b[^>]*>(.*?)<\/footer>/s)[1]);
      const links = [...footer.matchAll(/<a [^>]*href="([^"]+)"/g)].map(match => match[1]);
      assert.deepEqual(links, ['../study/' + value.siteSearch, '../' + other + '/' + value.siteSearch, value.appStoreUrl]);
      assert.ok(footer.includes('Airlock on the App Store'));
      assert.ok(html.includes('href="../' + route + '/' + value.siteSearch + '" aria-current="page"'));
    };
    checkFooter(await readFile('dist/' + route + '/index.html', 'utf8'), campaignLinksForSource(null));
    for (const source of [null, 'ig', 'instagram', 'other']) {
      const value = campaignLinksForSource(source);
      checkFooter(renderToStaticMarkup(createElement(CampaignLinks.Provider, { value }, createElement(Page))), value);
    }
  }
});

test('paper pages keep a light keyboard focus outline on the dark footer', async () => {
  const html = await readFile('dist/privacy/index.html', 'utf8');
  const [, stylesheet] = html.match(/<link[^>]+href="([^"]+\.css)"/);
  const css = await readFile(resolve('dist', '.' + stylesheet), 'utf8');
  assert.match(css, /\.tone-paper \.site-footer a:focus-visible\s*\{[^}]*outline-color:\s*var\(--gold\)/);
});

test('first render stays deterministic independently of the campaign query', () => {
  const baseline = render('/');
  assert.ok(baseline.includes(campaignLinksForSource(null).appStoreUrl.replaceAll('&', '&amp;')));
  // Reading the campaign waits for the effect, so initial hydration can match the static document.
  for (const search of ['', '?utm_source=ig', '?utm_source=instagram']) {
    globalThis.window = { location: { search } };
    try { assert.equal(render('/'), baseline); }
    finally { delete globalThis.window; }
  }
  const ids = [...baseline.matchAll(/id="(curve-[^"]+)"/g)].map(match => match[1]);
  assert.equal(ids.length, 1);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(ids[0].includes('airlock-'));
});

test('shared study guide uses a public worksheet image at its declared dimensions', async () => {
  const html = await readFile('dist/study/index.html', 'utf8');
  const imageUrl = origin + '/study/worksheet-preview.png';
  assert.ok(html.includes(`property="og:image" content="${imageUrl}"`));
  assert.ok(html.includes(`name="twitter:image" content="${imageUrl}"`));
  assert.ok(html.includes('name="twitter:card" content="summary_large_image"'));
  const png = await readFile('dist/study/worksheet-preview.png');
  assert.equal(png.toString('hex', 0, 8), '89504e470d0a1a0a');
  assert.ok(html.includes(`property="og:image:width" content="${png.readUInt32BE(16)}"`));
  assert.ok(html.includes(`property="og:image:height" content="${png.readUInt32BE(20)}"`));
  assert.match(html, /property="og:image:alt" content="[^"]*worksheet[^"]+"/i);
});

test('shared home links describe Airlock with a wide, accessible preview', async () => {
  const html = await readFile('dist/index.html', 'utf8');
  const imageUrl = origin + '/airlock-preview.png';
  const png = await readFile('dist/airlock-preview.png');
  assert.equal(png.toString('hex', 0, 8), '89504e470d0a1a0a');
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
  assert.ok(html.includes('property="og:image:type" content="image/png"'));
  assert.ok(html.includes('property="og:image:width" content="1200"'));
  assert.ok(html.includes('property="og:image:height" content="630"'));
  assert.ok(html.includes('name="twitter:card" content="summary_large_image"'));
  for (const key of ['image', 'image:alt', 'title', 'description']) {
    const values = ['property="og:', 'name="twitter:'].map(prefix => {
      const parts = html.split(`${prefix}${key}" content="`);
      assert.equal(parts.length, 2, `Expected one ${prefix}${key} tag`);
      return parts[1].split('"')[0];
    });
    assert.equal(values[0], values[1]);
    assert.ok(values[0].length > 0);
    if (key === 'image') assert.equal(values[0], imageUrl);
    if (key === 'image:alt') assert.match(values[0], /Breathe before you scroll.*flower/i);
  }
});

test('the blank plan matches the four worksheet lines and includes only the public guide URL', async () => {
  const { studyPlanText } = await server.ssrLoadModule('/src/pages/StudyPage.tsx');
  const html = await readFile('dist/study/index.html', 'utf8');
  const labels = [...html.matchAll(/<dt>([^<]+)<\/dt>/g)].map(match => match[1]);
  assert.deepEqual(labels, ['One task', 'Stop at', 'Return at', 'Next action']);
  assert.equal(studyPlanText, labels.map(label => label + ' ___').join('\n') + '\n\n' + origin + '/study/');
  assert.ok(html.includes('<p class="study-print-source">Get another copy at '));
  assert.doesNotMatch(html, /Copy blank plan|Copied\.|<textarea/);
});

test('the homepage and guide pair each desktop QR with the correct App Store link', async () => {
  const { HomePage } = await server.ssrLoadModule('/src/pages/HomePage.tsx');
  const { StudyPage } = await server.ssrLoadModule('/src/pages/StudyPage.tsx');
  // Decoded with Core Image. Re-scan the images before updating these fingerprints.
  const scans = new Map([
    ['website', '894197b0887b3448628c3537a0ea847fa214b70276f31c86216d3d3af15abf05'],
    ['instagram_bio', '181f2442a1ac7a6ecaa4d01f5f72f134fe071a3b75ef672c9f76f3d9c966c66e']
  ]);
  for (const [Page, block] of [
    [HomePage, /<article class="story-row story-unlock".*?<\/article>/s],
    [StudyPage, /<aside class="study-app".*?<\/aside>/s]
  ]) {
    for (const source of [null, 'ig']) {
      const value = campaignLinksForSource(source);
      const html = renderToStaticMarkup(createElement(CampaignLinks.Provider, { value }, createElement(Page)));
      const section = html.match(block)[0];
      const campaign = new URL(value.appStoreUrl).searchParams.get('ct');
      assert.equal(value.appStoreUrl, 'https://apps.apple.com/app/apple-store/id6808816509?pt=128785261&ct=' + campaign + '&mt=8');
      assert.ok(section.includes('href="' + value.appStoreUrl.replaceAll('&', '&amp;') + '"'));
      const codes = [...html.matchAll(/<img [^>]*src="(\/study\/app-store-[^"]+\.png)"/g)];
      assert.equal(codes.length, 1);
      assert.ok(section.includes(codes[0][0]));
      assert.match(section, /<figure [^>]*aria-hidden="true">\s*<img [^>]*alt=""[^>]*loading="lazy"/);
      const png = await readFile('dist' + codes[0][1]);
      assert.equal(createHash('sha256').update(png).digest('hex'), scans.get(campaign));
    }
  }
});

test('the press kit cites the public finalist entry without carrying over referral data', async () => {
  const { PressPage } = await server.ssrLoadModule('/src/pages/PressPage.tsx');
  const versions = [await readFile('dist/press/index.html', 'utf8')];
  for (const source of [null, 'ig']) {
    const value = campaignLinksForSource(source);
    versions.push(renderToStaticMarkup(createElement(CampaignLinks.Provider, { value }, createElement(PressPage))));
  }
  for (const page of versions) {
    assert.ok(page.includes('The Usefuls 2026'));
    assert.ok(page.includes('Airlock was a finalist for Best New App, Best No-Subscription App and Best Productivity App.'));
    assert.deepEqual([...page.matchAll(/<a [^>]*href="(https:\/\/theusefulmedia\.com[^"]*)"[^>]*>/g)].map(m => m[1]),
      ['https://theusefulmedia.com/apps/usefuls/2026/airlock/']);
    assert.match(page, /<a [^>]*href="https:\/\/theusefulmedia\.com[^"]*"[^>]*rel="noreferrer"/);
  }
});

test('press downloads match the reviewed 1.1 originals and keep campaign tags off the files', async () => {
  const { HomePage } = await server.ssrLoadModule('/src/pages/HomePage.tsx');
  const { PressPage } = await server.ssrLoadModule('/src/pages/PressPage.tsx');
  const assets = {
    'airlock-breathe.png': '04accf21730e2be84e1b087d26c8884a500a081a04ad58d89f3fcbfab67e78a4',
    'airlock-day.png': 'ea5bf4345855cb8853b10749a2c8bf63a4f80108979251f20f0a88d4625ac7a9',
    'airlock-icon.png': 'e79da5dc5bac56756c998d24a268f37f5b0506a4bb9a7d7caf4ed2c93965690d',
    'airlock-press-kit.zip': '7b9ced96e08120c39d478bc9903dc91534dbc64d9d3547befd84f7e52e738e2f',
    'airlock-setup.png': '00312c7c87a48db1ff979313d69b70bd3aaf299e2c2c57038c1a1f2f44b30276',
    'airlock-unlock.png': '537f2e862c5fd0dd3dd538e186239190df4394a175664e9268992be329bef483',
  };
  for (const [name, hash] of Object.entries(assets)) {
    const bytes = await readFile('dist/press/' + name);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), hash, name);
  }
  for (const source of [null, 'ig']) {
    const value = campaignLinksForSource(source);
    const html = Page => decode(renderToStaticMarkup(createElement(CampaignLinks.Provider, { value }, createElement(Page))));
    assert.ok(html(HomePage).includes('href="./press/' + value.siteSearch + '"'));
    const page = html(PressPage);
    assert.ok(page.includes('href="' + value.appStoreUrl + '"'));
    assert.ok(page.includes('href="https://www.instagram.com/airlockapp/"'));
    assert.ok(page.includes('href="mailto:contact@airlockapp.org"'));
    const links = [...page.matchAll(/<a [^>]*href="\/press\/([^"]+)"[^>]*download[^>]*>/g)];
    assert.deepEqual(links.map(m => m[1]).sort(), Object.keys(assets).sort());
  }
});

test('the Instagram setup guide keeps the original campaign and offers a clean link to share', async () => {
  const { StudyPage } = await server.ssrLoadModule('/src/pages/StudyPage.tsx');
  const { BlockInstagramPage } = await server.ssrLoadModule('/src/pages/BlockInstagramPage.tsx');
  const page = await readFile('dist/block-instagram/index.html', 'utf8');
  assert.ok(page.includes('property="og:url" content="' + origin + '/block-instagram/"'));
  const imageUrl = origin + '/block-instagram/guide-preview.png';
  for (const prefix of ['property="og:', 'name="twitter:']) {
    assert.ok(page.includes(`${prefix}image" content="${imageUrl}"`));
    const field = key => page.split(`${prefix}${key}" content="`)[1]?.split('"')[0];
    assert.match(field('image:alt'), /guide for iPhone.*Block Instagram.*Keep Messages.*Instagram DMs are blocked/i);
    assert.match(field('description'), /only Instagram.*including its DMs.*Apple Messages stays available/i);
  }
  const png = await readFile('dist/block-instagram/guide-preview.png');
  assert.equal(png.toString('hex', 0, 8), '89504e470d0a1a0a');
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
  assert.ok(page.includes('property="og:image:width" content="1200"'));
  assert.ok(page.includes('property="og:image:height" content="630"'));
  for (const source of [null, 'ig']) {
    const value = campaignLinksForSource(source);
    const html = Page => renderToStaticMarkup(createElement(CampaignLinks.Provider, { value }, createElement(Page)));
    assert.ok(html(StudyPage).includes('href="../block-instagram/' + value.siteSearch + '"'));
    const guide = html(BlockInstagramPage).replaceAll('&amp;', '&');
    for (const href of [value.appStoreUrl, '../study/' + value.siteSearch, '../support/' + value.siteSearch]) {
      assert.ok(guide.includes('href="' + href + '"'), href);
    }
    assert.ok(guide.includes('src="' + value.appStoreQr + '"'));
    assert.ok(!guide.includes('https://www.instagram.com/'));
  }
});

test('the guide offers the right download before asking for Screen Time access', async () => {
  const { BlockInstagramPage } = await server.ssrLoadModule('/src/pages/BlockInstagramPage.tsx');
  function check(markup, value) {
    const page = decode(markup);
    const step = page.match(/<li><h2>Pick one app\.<\/h2>(.*?)<\/li>/s)?.[1];
    assert.ok(step);
    const link = 'href="' + value.appStoreUrl + '"';
    assert.ok(step.includes(link) && step.indexOf(link) < step.indexOf('Follow Airlock'));
    assert.match(step, /Get Airlock free<\/a> for iPhone with iOS 26 or later/);
    assert.ok(page.split('<aside class="study-app"')[1].includes(link));
    assert.doesNotMatch(step, /<button/);
  }
  check(await readFile('dist/block-instagram/index.html', 'utf8'), campaignLinksForSource(null));
  for (const value of [
    campaignLinksForSource('ig'), campaignLinksForSource('instagram'),
    campaignLinksForSource(null, 'https://l.instagram.com/'), campaignLinksForSource('other')
  ]) {
    check(renderToStaticMarkup(createElement(CampaignLinks.Provider, { value }, createElement(BlockInstagramPage))), value);
  }
});

test('the first block works from a skipped setup and names the actual confirmation button', async () => {
  const page = await readFile('dist/block-instagram/index.html', 'utf8');
  const step = page.match(/<li><h2>Pick one app\.<\/h2>(.*?)<\/li>/s)?.[1];
  assert.ok(step);
  const text = decode(step.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');
  assert.match(text, /Instagram.*Safari.*Skipped setup.*Greenhouse.*Set up App Blocking.*Allow Screen Time/);
  assert.match(text, /Apps & websites.*Instagram.*Messages.*categories.*Done/);
  assert.doesNotMatch(text, /\bSave\b/);
});

test('the short practice explains how to finish, then unlock, and keeps feedback optional', async () => {
  const page = await readFile('dist/block-instagram/index.html', 'utf8');
  const step = page.match(/<li><h2>Need five minutes\?<\/h2>(.*?)<\/li>/s)?.[1];
  assert.ok(step);
  const text = step.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  assert.match(text, /Begin.*15 seconds.*Airtime.*5:00.*4:45.*pause.*End session.*Done.*Greenhouse.*Unlock for 5 min/i);
  assert.match(text, /whole selection.*automatically.*Morning Lock/i);
  const links = [...page.matchAll(/href="(mailto:[^"]+)"/g)].map(match => decode(match[1]));
  assert.deepEqual(links, ['mailto:contact@airlockapp.org?subject=Airlock%20Instagram%20guide']);
  assert.ok(page.indexOf('Get Airlock free') < page.indexOf(links[0]));
  assert.ok(page.includes('screenshots'));
});

for (const [item, expected] of [['guide', '/block-instagram/'], ['demo', '/#session-video']]) {
  test(`sharing the ${item} hands off only its canonical link`, async () => {
    const { shareLink } = await server.ssrLoadModule('/src/components/ShareLink.tsx');
    const url = new URL(expected, origin).href;
    const shared = [];
    const copied = [];
    const browser = {
      share: async data => shared.push(data),
      clipboard: { writeText: async text => copied.push(text) }
    };
    assert.equal(await shareLink(browser, item, 'share'), 'share');
    assert.deepEqual(shared, [{ url }]);
    assert.deepEqual(copied, []);
    assert.equal(await shareLink(browser, item, 'copy'), 'copied');
    assert.deepEqual(copied, [url]);
    assert.equal(shared.length, 1);
  });

  test(`closing the ${item} share sheet never copies, and unavailable tools allow manual copy`, async () => {
    const { shareLink } = await server.ssrLoadModule('/src/components/ShareLink.tsx');
    let writes = 0;
    const browser = {
      share: async () => { throw new DOMException('Closed', 'AbortError'); },
      clipboard: { writeText: async () => { writes++; throw new Error('Unavailable'); } }
    };
    assert.equal(await shareLink(browser, item, 'share'), 'share');
    browser.share = async () => { throw new DOMException('Denied', 'NotAllowedError'); };
    assert.equal(await shareLink(browser, item, 'share'), 'offerCopy');
    assert.equal(writes, 0);
    assert.equal(await shareLink(browser, item, 'copy'), 'manual');
    assert.equal(writes, 1);
    assert.equal(await shareLink({}, item, 'copy'), 'manual');
  });
}

test('the shared demo lands on a video with a visible earlier-version caption even without JavaScript', () => {
  const home = render('/');
  const demo = home.match(/<figure class="loop-story-media">(.*?)<\/figure>/s)?.[1];
  assert.ok(demo);
  assert.match(demo, /<video [^>]*id="session-video"/);
  assert.match(demo, /<figcaption>.*Recorded in an earlier version of Airlock\./s);
});
