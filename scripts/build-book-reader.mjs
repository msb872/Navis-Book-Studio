import fs from "node:fs";
const [bookPath,appId,appName,versionCode="1"]=process.argv.slice(2);
if(!bookPath||!/^books\/[a-zA-Z0-9._-]+\.json$/.test(bookPath))throw Error("book_file must be inside books/");
if(!/^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z][a-zA-Z0-9_]*){1,5}$/.test(appId||""))throw Error("Invalid Android application ID");
if(!appName||appName.length>50)throw Error("App name is required (max 50 characters)");
if(!/^[1-9][0-9]{0,5}$/.test(versionCode))throw Error("Invalid version code");
const payload=JSON.parse(fs.readFileSync(bookPath,"utf8"));
const book=payload.book||payload;
if(!book||!Array.isArray(book.chapters))throw Error("Invalid Navis book JSON");
const data=JSON.stringify(book).replace(/</g,"\\u003c").replace(/\u2028/g,"\\u2028").replace(/\u2029/g,"\\u2029");
const safeAppName=JSON.stringify(appName).replace(/</g,"\\u003c");
const color=String(book.color||"#665de0").replace(/[^#a-fA-F0-9]/g,"").slice(0,7)||"#665de0";
const html=[
'<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="'+color+'"><title>'+appName.replace(/[<>&"]/g,"")+'</title>',
'<style>:root{--a:'+color+'}*{box-sizing:border-box}body{margin:0;background:#f4f6fa;color:#202638;font:16px/2 system-ui,sans-serif}.bar{position:sticky;top:0;background:#151b2b;color:white;padding:14px 18px}.layout{max-width:900px;margin:auto;padding:16px}.intro,.chapter{background:white;border:1px solid #e5e8ef;border-radius:14px;padding:18px;margin:14px 0}.cover{display:block;max-width:100%;max-height:280px;margin:12px auto}nav a{display:block;color:var(--a);padding:6px}img,video{max-width:100%;height:auto}audio{width:100%}.muted{color:#cbd5e1}</style></head><body>',
'<header class="bar"><b id="title"></b><div class="muted" id="author"></div></header><main class="layout"><section class="intro" id="intro"></section><section class="intro"><h2>فهرست مطالب</h2><nav id="toc"></nav></section><div id="chapters"></div></main>',
'<script>const B='+data+';const E=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!==undefined)n.textContent=x;return n};document.title=B.title||'+safeAppName+';document.getElementById("title").textContent=B.title||"";document.getElementById("author").textContent=B.author||"";const intro=document.getElementById("intro");intro.append(E("p","",B.description||""));if(B.cover){const im=E("img","cover");im.src=B.cover;intro.prepend(im)}const toc=document.getElementById("toc"),root=document.getElementById("chapters");function add(c,label){const id="c"+(toc.children.length+1),a=E("a","",label+" "+(c.title||""));a.href="#"+id;toc.append(a);const s=E("article","chapter");s.id=id;s.append(E("h2","",label+" "+(c.title||"")));const p=E("p","",c.text||"");p.style.whiteSpace="pre-wrap";s.append(p);(c.media||[]).forEach(m=>{if(!m.data)return;const n=E(m.type==="image"?"img":m.type==="audio"?"audio":"video");n.src=m.data;if(m.type!=="image")n.controls=true;s.append(n)});root.append(s)}(B.chapters||[]).forEach((c,i)=>{add(c,(i+1)+".");(c.children||[]).forEach((s,j)=>add(s,(i+1)+"."+(j+1)+"."))});if(!B.chapters.length)root.append(E("p","chapter","این کتاب هنوز فصلی ندارد."));<\/script></body></html>'
].join("\n");
fs.mkdirSync("www",{recursive:true});fs.writeFileSync("www/index.html",html,"utf8");
fs.writeFileSync("capacitor.config.json",JSON.stringify({appId,appName,webDir:"www",bundledWebRuntime:false},null,2)+"\n");
console.log("Prepared offline reader:",book.title||appName);
