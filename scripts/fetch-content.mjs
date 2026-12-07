import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
async function fetchAll(type){
  const out=[];
  let page=1;
  while(true){
    const url=`https://salah.ly/wp-json/wp/v2/${type}?per_page=100&page=${page}&_fields=id,link,slug,title,date,modified,status,type,content,excerpt,featured_media,parent,author`;
    const r=await fetch(url,{headers:{'user-agent':'Mozilla/5.0'}});
    if(!r.ok) throw new Error(`${type} page ${page} ${r.status}`);
    const items=await r.json();
    out.push(...items);
    const total=Number(r.headers.get('x-wp-totalpages')||'1');
    if(page>=total) break;
    page++;
  }
  return out;
}
const posts=await fetchAll('posts');
const pages=await fetchAll('pages');
fs.writeFileSync(`${ROOT}/data/posts_full.json`, JSON.stringify(posts,null,2));
fs.writeFileSync(`${ROOT}/data/pages_full.json`, JSON.stringify(pages,null,2));
console.log(JSON.stringify({posts:posts.length,pages:pages.length, samplePostKeys:Object.keys(posts[0]||{}), samplePageKeys:Object.keys(pages[0]||{})}));
