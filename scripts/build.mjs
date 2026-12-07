import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST=path.join(ROOT,'public');
const SITE={name:'مواقيت الصلاة في ليبيا', base:'https://salah.ly', description:'دليلك اليومي لمواقيت الصلاة في ليبيا والعالم الإسلامي'};

function readJson(p){let s=fs.readFileSync(p,'utf8'); if(s.charCodeAt(0)===0xFEFF) s=s.slice(1); return JSON.parse(s);} 
function ensureDir(p){fs.mkdirSync(p,{recursive:true});}
function esc(s=''){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');}
function stripTags(html=''){return html.replace(/<script[\s\S]*?<\/script>/gi,' ').replace(/<style[\s\S]*?<\/style>/gi,' ').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/&#(\d+);/g,(_,n)=>String.fromCharCode(Number(n))).replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/\s+/g,' ').trim();}
function decodeEntities(s=''){return s.replace(/&#(\d+);/g,(_,n)=>String.fromCharCode(Number(n))).replace(/&#x([0-9a-f]+);/gi,(_,n)=>String.fromCharCode(parseInt(n,16))).replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&nbsp;/g,' ').replace(/&laquo;/g,'«').replace(/&raquo;/g,'»').replace(/&hellip;/g,'…').replace(/&ndash;/g,'–').replace(/&mdash;/g,'—');}
function routeFromLink(link){const u=new URL(link); let p=u.pathname; try{p=decodeURIComponent(p);}catch{} return p;}
function routeToFile(routePath){ if(routePath==='/' ) return path.join(DIST,'index.html'); const clean=routePath.replace(/^\/+|\/+$/g,''); return path.join(DIST,...clean.split('/'),'index.html');}
function writeRoute(routePath, html){ const f=routeToFile(routePath); ensureDir(path.dirname(f)); fs.writeFileSync(f,html,'utf8');}

const mediaMap = new Map();
function mediaLocalName(url){
  const u = new URL(url);
  const base = path.basename(u.pathname).replace(/[^a-zA-Z0-9._-]/g,'_') || 'file';
  const hash = crypto.createHash('sha1').update(url).digest('hex').slice(0,10);
  const ext = path.extname(base) || '.bin';
  const stem = path.basename(base, ext).slice(0,60) || 'file';
  return `${stem}-${hash}${ext}`;
}
async function downloadMedia(url){
  if(!url || !/^https?:/i.test(url)) return url;
  if(mediaMap.has(url)) return mediaMap.get(url);
  // only localize salah.ly uploads and common image assets
  const allow = url.startsWith('https://salah.ly/wp-content/uploads/') || url.startsWith('https://salah.ly/wp-content/') || url.includes('picsum.photos');
  if(!allow){ mediaMap.set(url,url); return url; }
  try{
    const r=await fetch(url,{headers:{'user-agent':'Mozilla/5.0'}});
    if(!r.ok) throw new Error(String(r.status));
    const buf=Buffer.from(await r.arrayBuffer());
    const ct=(r.headers.get('content-type')||'').split(';')[0].trim().toLowerCase();
    let name=mediaLocalName(url);
    if(name.endsWith('.bin')){
      const extMap={'image/jpeg':'.jpg','image/png':'.png','image/webp':'.webp','image/gif':'.gif','image/svg+xml':'.svg','image/avif':'.avif','video/mp4':'.mp4','application/pdf':'.pdf'};
      if(extMap[ct]) name=name.slice(0,-4)+extMap[ct];
    }
    const out=path.join(DIST,'assets','media',name);
    ensureDir(path.dirname(out));
    fs.writeFileSync(out, buf);
    const local='/assets/media/'+name;
    mediaMap.set(url,local);
    return local;
  }catch(e){
    console.warn('media fail', url, e.message);
    mediaMap.set(url,url);
    return url;
  }
}

async function localizeHtml(html){
  if(!html) return html;
  const urls = new Set();
  const re = /(?:src|href|poster)=["'](https?:\/\/[^"']+)["']/gi;
  let m; while((m=re.exec(html))) urls.add(m[1]);
  // also url(...) in style
  const re2 = /url\((['"]?)(https?:\/\/[^'"\)]+)\1\)/gi;
  while((m=re2.exec(html))) urls.add(m[2]);
  let out = html;
  for(const url of urls){
    const local = await downloadMedia(url);
    if(local !== url) out = out.split(url).join(local);
  }
  // rewrite internal absolute links to root-relative
  out = out.replace(/https:\/\/salah\.ly(\/[^"'\s<]*)/g, '$1');
  // fix accidental double-encoded issues not needed
  return out;
}

function makeDescription(html, fallback=''){
  const t = stripTags(html).replace(/\s+/g,' ').trim();
  const s = t || fallback || SITE.description;
  return s.length > 160 ? s.slice(0,157).trim()+'...' : s;
}

function nav(active=''){
  const items=[
    ['/', 'الرئيسية'],
    ['/blog/', 'المدونة'],
    ['/%D8%A3%D9%88%D9%82%D8%A7%D8%AA-%D8%A7%D9%84%D8%B5%D9%84%D8%A7%D8%A9/', 'أوقات الصلاة'],
    ['/about/', 'من نحن'],
    ['/contact/', 'اتصل بنا'],
  ];
  return `<header class="site-header">
  <div class="wrap nav">
    <a class="brand" href="/" aria-label="${esc(SITE.name)}">
      <span class="brand-mark">🕌</span>
      <span class="brand-name">${esc(SITE.name)}</span>
    </a>
    <button class="menu-toggle" aria-label="فتح القائمة" aria-expanded="false" onclick="document.querySelector('.menu').classList.toggle('open');this.setAttribute('aria-expanded',document.querySelector('.menu').classList.contains('open'))">☰</button>
    <nav class="menu" aria-label="القائمة الرئيسية">
      ${items.map(([href,label])=>`<a href="${href}"${active===href?' class="active"':''}>${esc(label)}</a>`).join('')}
    </nav>
  </div>
</header>`;
}

function shareBlock(url, title){
  const u=encodeURIComponent(url); const t=encodeURIComponent(title);
  return `<div class="share">
  <span class="share-label">مشاركة:</span>
  <a class="share-btn" href="https://wa.me/?text=${t}%20${u}" target="_blank" rel="noopener noreferrer">واتساب</a>
  <a class="share-btn" href="https://t.me/share/url?url=${u}&text=${t}" target="_blank" rel="noopener noreferrer">تيليجرام</a>
  <a class="share-btn" href="https://twitter.com/intent/tweet?url=${u}&text=${t}" target="_blank" rel="noopener noreferrer">X</a>
  <a class="share-btn" href="https://www.facebook.com/sharer/sharer.php?u=${u}" target="_blank" rel="noopener noreferrer">فيسبوك</a>
  <button class="share-btn copy" onclick="navigator.clipboard&&navigator.clipboard.writeText('${esc(url)}').then(()=>{this.textContent='تم النسخ';setTimeout(()=>this.textContent='نسخ الرابط',1500)})">نسخ الرابط</button>
</div>`;
}

function layout({title, description='', canonical, body, active='', type='website', image='', published='', modified='', jsonLd=null, extraHead=''}){
  const fullTitle = title === SITE.name ? SITE.name : `${title} | ${SITE.name}`;
  const desc = description || SITE.description;
  const ogImage = image || (SITE.base + '/assets/og-default.svg');
  const ld = jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>` : '';
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(fullTitle)}</title>
  <meta name="description" content="${esc(desc)}">
  ${canonical?`<link rel="canonical" href="${esc(canonical)}">`:''}
  <meta property="og:locale" content="ar_AR">
  <meta property="og:type" content="${esc(type)}">
  <meta property="og:site_name" content="${esc(SITE.name)}">
  <meta property="og:title" content="${esc(fullTitle)}">
  <meta property="og:description" content="${esc(desc)}">
  ${canonical?`<meta property="og:url" content="${esc(canonical)}">`:''}
  <meta property="og:image" content="${esc(ogImage)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(fullTitle)}">
  <meta name="twitter:description" content="${esc(desc)}">
  <meta name="twitter:image" content="${esc(ogImage)}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/assets/css/style.css">
  ${ld}
  ${extraHead}
</head>
<body>
${nav(active)}
<main class="main">
${body}
</main>
<footer class="site-footer">
  <div class="wrap footer-grid">
    <div>
      <p class="footer-brand">${esc(SITE.name)}</p>
      <p class="muted">${esc(SITE.description)}</p>
    </div>
    <div>
      <p class="footer-title">روابط</p>
      <ul class="footer-links">
        <li><a href="/">الرئيسية</a></li>
        <li><a href="/blog/">المدونة</a></li>
        <li><a href="/about/">من نحن</a></li>
        <li><a href="/contact/">اتصل بنا</a></li>
        <li><a href="/faq/">الأسئلة الشائعة</a></li>
      </ul>
    </div>
    <div>
      <p class="footer-title">مشاريع</p>
      <ul class="footer-links">
        <li><a href="https://quranbook.org/" target="_blank" rel="noopener">QuranBook</a></li>
        <li><a href="https://quranicaudio.com/" target="_blank" rel="noopener">QuranicAudio</a></li>
        <li><a href="https://sunnah.com/" target="_blank" rel="noopener">Sunnah</a></li>
      </ul>
    </div>
  </div>
  <div class="wrap footer-bottom">
    <p>© 2026 ${esc(SITE.name)}</p>
    <p><a href="https://patreon.com/SaifEddin" target="_blank" rel="noopener">ادعمنا</a></p>
  </div>
</footer>
</body>
</html>`;
}

function cleanWpContent(html){
  if(!html) return '';
  let out = html;
  // remove empty first <br /> etc
  out = out.replace(/^(<br\s*\/?>\s*)+/i,'');
  // remove kadence inline style blocks? keep them as they affect layout, but they bloat. We'll keep.
  // remove data-* heavy attrs? no.
  // convert iframes lazily
  out = out.replace(/<iframe(?![^>]*loading=)/gi,'<iframe loading="lazy"');
  // keep scripts (needed for embedded apps like prayer times page)
  return out.trim();
}

async function main(){
  ensureDir(DIST);
  const posts = readJson(path.join(ROOT,'data','posts_full.json')).map(p=>({
    ...p,
    route: routeFromLink(p.link),
    titleText: decodeEntities(p.title?.rendered || ''),
    contentHtml: p.content?.rendered || '',
    excerptHtml: p.excerpt?.rendered || '',
  })).sort((a,b)=>String(b.date).localeCompare(String(a.date)));

  const pages = readJson(path.join(ROOT,'data','pages_full.json')).map(p=>({
    ...p,
    route: routeFromLink(p.link),
    titleText: decodeEntities(p.title?.rendered || ''),
    contentHtml: p.content?.rendered || '',
  }));

  // localize post images/content media
  for(const p of posts){
    p.contentHtml = await localizeHtml(cleanWpContent(p.contentHtml));
    p.excerptText = makeDescription(p.excerptHtml || p.contentHtml, p.titleText);
    p.description = makeDescription(p.contentHtml, p.titleText);
  }
  for(const p of pages){
    // for prayer page keep full content but localize
    p.contentHtml = await localizeHtml(cleanWpContent(p.contentHtml));
    p.description = makeDescription(p.contentHtml, p.titleText || SITE.description);
  }

  const byRoute = new Map();
  for(const p of pages) byRoute.set(p.route,p);
  for(const p of posts) byRoute.set(p.route,p);

  // Home
  const home = pages.find(p=>p.slug==='home');
  const homeContent = home?.contentHtml || '';
  const homeBody = `
<section class="hero">
  <div class="wrap hero-inner">
    <div class="hero-copy">
      <p class="eyebrow">salah.ly</p>
      <h1>${esc(SITE.name)}</h1>
      <p class="lead">دليلك اليومي لمواقيت الصلاة الدقيقة في ليبيا والعالم الإسلامي، مع مقالات وروابط مفيدة حول الصلاة والعبادة.</p>
      <div class="actions">
        <a class="btn primary" href="/%D8%A3%D9%88%D9%82%D8%A7%D8%AA-%D8%A7%D9%84%D8%B5%D9%84%D8%A7%D8%A9/">أوقات الصلاة</a>
        <a class="btn" href="/blog/">تصفح المقالات</a>
      </div>
    </div>
    <div class="hero-card card">
      <p class="hero-card-label">أقسام الموقع</p>
      <ul class="check-list">
        <li><a href="/%D8%A3%D9%88%D9%82%D8%A7%D8%AA-%D8%A7%D9%84%D8%B5%D9%84%D8%A7%D8%A9/">صفحة مواقيت الصلاة</a></li>
        <li><a href="/blog/">مقالات ومواقيت مدن</a></li>
        <li><a href="/about/">عن الموقع</a></li>
        <li><a href="/contact/">اتصل بنا</a></li>
      </ul>
    </div>
  </div>
</section>
<section class="wrap section">
  <div class="section-head">
    <div>
      <p class="eyebrow">المدونة</p>
      <h2>أحدث المقالات</h2>
    </div>
    <a class="btn" href="/blog/">كل المقالات</a>
  </div>
  <div class="posts-grid">
    ${posts.slice(0,6).map(p=>`
    <article class="post-card">
      <a class="post-card-link" href="${esc(p.route)}">
        <div class="post-card-body">
          <p class="post-card-meta">${esc((p.date||'').slice(0,10))}</p>
          <h3>${esc(p.titleText)}</h3>
          <p>${esc(p.excerptText)}</p>
          <span class="read-more">اقرأ المزيد ←</span>
        </div>
      </a>
    </article>`).join('')}
  </div>
</section>
<section class="wrap section">
  <div class="card prose home-extra">
    ${homeContent ? `<div class="imported-content">${homeContent}</div>` : ''}
  </div>
</section>`;
  writeRoute('/', layout({title:SITE.name, description:SITE.description, canonical:SITE.base+'/', body:homeBody, active:'/'}));

  // Blog
  const blogBody = `
<section class="wrap page-head">
  <p class="eyebrow">الأرشيف</p>
  <h1>المدونة</h1>
  <p class="muted">كل المقالات المنشورة (${posts.length}).</p>
</section>
<section class="wrap section">
  <div class="posts-grid">
    ${posts.map(p=>`
    <article class="post-card">
      <a class="post-card-link" href="${esc(p.route)}">
        <div class="post-card-body">
          <p class="post-card-meta">${esc((p.date||'').slice(0,10))}</p>
          <h2 class="post-card-title">${esc(p.titleText)}</h2>
          <p>${esc(p.excerptText)}</p>
          <span class="read-more">اقرأ المقال ←</span>
        </div>
      </a>
    </article>`).join('')}
  </div>
</section>`;
  writeRoute('/blog/', layout({title:'المدونة', description:'أرشيف مقالات مواقيت الصلاة في ليبيا', canonical:SITE.base+'/blog/', body:blogBody, active:'/blog/'}));

  function isFullHtml(html=''){ return /<!doctype html|<html[\s>]/i.test(html) && /<body[\s>]/i.test(html); }
  function renderStandalone(html, {canonical, title}){
    let out = html;
    const start = out.search(/<!doctype html|<html[\s>]/i);
    if(start > 0) out = out.slice(start);
    if(canonical && !/rel=["']canonical["']/i.test(out)){
      out = out.replace(/<\/head>/i, `  <link rel="canonical" href="${esc(canonical)}">\n</head>`);
    }
    // ensure lang/dir sanity? leave as-is
    return out;
  }

  // Static pages
  function pageShell(title, route, contentHtml, active){
    return `
<section class="wrap page-head">
  <p class="eyebrow">${esc(SITE.name)}</p>
  <h1>${esc(title)}</h1>
</section>
<section class="wrap section">
  <article class="card prose content-page">
    <div class="imported-content">
      ${contentHtml || '<p class="muted">سيتم إضافة المحتوى قريباً.</p>'}
    </div>
  </article>
</section>`;
  }

  for(const p of pages){
    if(p.route==='/' || p.route==='/blog/') continue;
    const active = ['/about/','/contact/','/faq/','/%D8%A3%D9%88%D9%82%D8%A7%D8%AA-%D8%A7%D9%84%D8%B5%D9%84%D8%A7%D8%A9/'].includes(p.route) ? p.route : '';
    const canonical = SITE.base + p.route;
    if(isFullHtml(p.contentHtml)){
      writeRoute(p.route, renderStandalone(p.contentHtml, {canonical, title:p.titleText}));
      continue;
    }
    const body = pageShell(p.titleText, p.route, p.contentHtml, active);
    writeRoute(p.route, layout({title:p.titleText, description:p.description, canonical, body, active}));
  }

  // Posts
  for(let i=0;i<posts.length;i++){
    const p=posts[i];
    const prev=posts[i+1];
    const next=posts[i-1];
    const canonical=SITE.base+p.route;
    const jsonLd={
      '@context':'https://schema.org',
      '@type':'Article',
      headline:p.titleText,
      datePublished:p.date,
      dateModified:p.modified || p.date,
      mainEntityOfPage: canonical,
      author:{'@type':'Organization', name:SITE.name},
      publisher:{'@type':'Organization', name:SITE.name},
      description:p.description
    };
    const body = `
<section class="wrap article-wrap">
  <article class="post-article card">
    <header class="article-header">
      <p class="eyebrow"><a href="/blog/">المدونة</a></p>
      <h1>${esc(p.titleText)}</h1>
      <div class="article-meta">
        <span>نُشر: ${esc((p.date||'').slice(0,10))}</span>
        ${p.modified && p.modified!==p.date ? `<span>آخر تحديث: ${esc(p.modified.slice(0,10))}</span>`:''}
      </div>
      ${shareBlock(canonical, p.titleText)}
    </header>
    <div class="imported-content article-content">
      ${p.contentHtml}
    </div>
    <footer class="article-footer">
      ${shareBlock(canonical, p.titleText)}
      <nav class="post-nav" aria-label="تنقل المقالات">
        <div>${prev?`<span class="muted">السابق</span><a href="${esc(prev.route)}">${esc(prev.titleText)}</a>`:''}</div>
        <div class="next">${next?`<span class="muted">التالي</span><a href="${esc(next.route)}">${esc(next.titleText)}</a>`:''}</div>
      </nav>
    </footer>
  </article>
</section>`;
    writeRoute(p.route, layout({title:p.titleText, description:p.description, canonical, body, active:'/blog/', type:'article', published:p.date, modified:p.modified, jsonLd}));
  }

  // 404
  const notFound = layout({title:'الصفحة غير موجودة', description:'الصفحة المطلوبة غير موجودة', canonical:'', body:`<section class="wrap page-head"><p class="eyebrow">404</p><h1>الصفحة غير موجودة</h1></section><section class="wrap section"><div class="card prose"><p>الرابط الذي طلبته غير متاح.</p><p><a class="btn primary" href="/">العودة للرئيسية</a> <a class="btn" href="/blog/">المدونة</a></p></div></section>`});
  fs.writeFileSync(path.join(DIST,'404.html'), notFound.replace('<meta name="description"', '<meta name="robots" content="noindex,follow">\n  <meta name="description"'));

  // robots/sitemap
  fs.writeFileSync(path.join(DIST,'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE.base}/sitemap.xml\n`);
  const urls=[SITE.base+'/', ...pages.filter(p=>p.route!=='/').map(p=>SITE.base+p.route), ...posts.map(p=>SITE.base+p.route)];
  const unique=[...new Set(urls)];
  const sitemap=`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${unique.map(u=>`  <url><loc>${esc(u)}</loc></url>`).join('\n')}\n</urlset>\n`;
  fs.writeFileSync(path.join(DIST,'sitemap.xml'), sitemap);

  // copy css
  ensureDir(path.join(DIST,'assets','css'));
  fs.copyFileSync(path.join(ROOT,'assets','css','style.css'), path.join(DIST,'assets','css','style.css'));

  // simple OG image (svg) as png alternative not possible; use svg
  fs.writeFileSync(path.join(DIST,'assets','og-default.svg'), `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="100%" height="100%" fill="#1f6a54"/><text x="600" y="300" font-size="64" text-anchor="middle" fill="#fff" font-family="Arial">مواقيت الصلاة في ليبيا</text><text x="600" y="380" font-size="32" text-anchor="middle" fill="#d9eee7" font-family="Arial">salah.ly</text></svg>`);

  // manifest
  fs.writeFileSync(path.join(ROOT,'data','manifest.json'), JSON.stringify({generatedAt:new Date().toISOString(), counts:{posts:posts.length,pages:pages.length,urls:unique.length,media:mediaMap.size}, urls:unique},null,2));

  // redirects/functions basics
  ensureDir(path.join(DIST));
  // no redirects needed as paths preserved

  console.log(JSON.stringify({posts:posts.length,pages:pages.length,urls:unique.length,media:mediaMap.size}));
}

main().catch(e=>{console.error(e); process.exit(1);});
