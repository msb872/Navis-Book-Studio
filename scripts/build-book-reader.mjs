import fs from "node:fs";

const [bookPath, appId, appName, versionCode = "1"] = process.argv.slice(2);
if (!bookPath || !/^books\/[a-zA-Z0-9._-]+\.json$/.test(bookPath)) throw Error("book_file must be inside books/");
if (!/^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z][a-zA-Z0-9_]*){1,5}$/.test(appId || "")) throw Error("Invalid Android application ID");
if (!appName || appName.length > 50) throw Error("App name is required (max 50 characters)");
if (!/^[1-9][0-9]{0,5}$/.test(versionCode)) throw Error("Invalid version code");

const payload = JSON.parse(fs.readFileSync(bookPath, "utf8"));
const book = payload.book || payload;
if (!book || !Array.isArray(book.chapters)) throw Error("Invalid Navis book JSON");
const data = JSON.stringify(book).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
const safeAppName = JSON.stringify(appName).replace(/</g, "\\u003c");
const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
function fallbackNodes(nodes) {
  return (nodes || []).map(node => {
    const title = escapeHtml(node.title || "بدون عنوان");
    const body = escapeHtml(node.text ?? node.content ?? node.body ?? "");
    const kids = fallbackNodes(Array.isArray(node.children) ? node.children : node.subchapters);
    return '<div style="margin:12px 0;padding:14px;border:1px solid #cbd5e1;border-radius:14px;background:#fff;color:#182238">' +
      '<strong style="display:block;font-size:15px">' + title + '</strong>' +
      (body ? '<p style="white-space:pre-wrap;line-height:2;margin:8px 0">' + body + '</p>' : '') +
      (kids ? '<div style="margin-right:14px">' + kids + '</div>' : '') + '</div>';
  }).join("");
}
const fallbackToc = fallbackNodes(book.chapters);
const color = String(book.color || "#665de0").replace(/[^#a-fA-F0-9]/g, "").slice(0, 7) || "#665de0";
const html = `<!doctype html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="${color}"><title>${appName.replace(/[<>&"]/g, "")}</title>
<style>
:root{--accent:${color};--ink:#182238;--muted:#718096;--glass:rgba(255,255,255,.17);--line:rgba(255,255,255,.3)}
*{box-sizing:border-box}html{min-height:100%;background:#0c1426}body{margin:0;min-height:100vh;color:var(--ink);font-family:Tahoma,"Segoe UI",system-ui,sans-serif;background:radial-gradient(ellipse at 15% 5%,rgba(93,83,214,.48),transparent 38%),radial-gradient(ellipse at 90% 35%,rgba(16,165,174,.28),transparent 34%),linear-gradient(145deg,#101a31,#202b48 55%,#111a2e);background-attachment:fixed}
button{font:inherit}.app{max-width:820px;min-height:100vh;margin:auto;padding:env(safe-area-inset-top) 16px calc(28px + env(safe-area-inset-bottom))}
.topbar{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:12px;padding:12px 2px 16px;color:#fff;background:linear-gradient(180deg,rgba(14,22,40,.94),rgba(14,22,40,.72));backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)}
.navbtn{width:44px;height:44px;flex:0 0 44px;border:1px solid var(--line);border-radius:15px;color:#fff;background:rgba(255,255,255,.13);box-shadow:inset 0 1px rgba(255,255,255,.25);font-size:22px;cursor:pointer}
.navbtn:disabled{opacity:0;pointer-events:none}.brand{min-width:0;flex:1}.brand strong{display:block;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.crumb{font-size:11px;color:#c4cee0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px}
.hero{position:relative;overflow:hidden;margin:8px 0 22px;padding:24px 20px;border:1px solid rgba(255,255,255,.28);border-radius:27px;color:white;background:linear-gradient(125deg,rgba(255,255,255,.22),rgba(255,255,255,.07));box-shadow:0 18px 50px rgba(0,0,0,.22),inset 0 1px rgba(255,255,255,.3);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)}
.hero:after{content:"";position:absolute;width:210px;height:210px;border:1px solid rgba(255,255,255,.13);border-radius:50%;left:-72px;top:-100px;box-shadow:0 0 0 22px rgba(255,255,255,.035),0 0 0 48px rgba(255,255,255,.025)}
.cover{display:block;width:88px;height:88px;object-fit:cover;border-radius:22px;margin:0 0 14px;border:1px solid rgba(255,255,255,.45);box-shadow:0 10px 24px rgba(0,0,0,.22)}
.hero h1{position:relative;z-index:1;font-size:25px;line-height:1.55;margin:0 0 5px}.hero p{position:relative;z-index:1;color:#e2e8f5;font-size:13px;line-height:2;margin:0}.sectionhead{display:flex;align-items:center;justify-content:space-between;color:#fff;margin:0 2px 13px}.sectionhead h2{font-size:16px;margin:0}.count{font-size:11px;color:#d1d9e8}
.cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px}.glasscard{position:relative;isolation:isolate;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;min-height:148px;padding:17px 15px;border:1px solid rgba(255,255,255,.36);border-radius:23px;text-align:right;color:white;background:linear-gradient(145deg,var(--c1),var(--c2));box-shadow:0 12px 28px rgba(0,0,0,.2),inset 0 1px rgba(255,255,255,.32);cursor:pointer;transition:transform .18s ease,filter .18s ease;backdrop-filter:blur(15px);-webkit-backdrop-filter:blur(15px)}
.glasscard:before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(130deg,rgba(255,255,255,.28),transparent 46%,rgba(5,10,25,.15));}
.glasscard:after{content:"";position:absolute;z-index:-1;width:145px;height:145px;left:-55px;bottom:-80px;border:1px solid rgba(255,255,255,.22);border-radius:50%;box-shadow:0 0 0 15px rgba(255,255,255,.06),0 0 0 31px rgba(255,255,255,.04)}
.glasscard:active{transform:scale(.975);filter:brightness(1.12)}.cardtop{display:flex;align-items:center;justify-content:space-between}.cardicon{display:grid;place-items:center;width:39px;height:39px;border-radius:14px;background:rgba(255,255,255,.19);border:1px solid rgba(255,255,255,.3);font-size:21px;box-shadow:inset 0 1px rgba(255,255,255,.25)}.arrow{font-size:20px;color:rgba(255,255,255,.8)}.cardtitle{font-size:15px;font-weight:700;line-height:1.7;margin-top:17px}.cardmeta{font-size:10px;color:rgba(255,255,255,.78);margin-top:3px}.searchbox{width:100%;margin:0 0 14px;padding:13px 15px;border:1px solid rgba(255,255,255,.3);border-radius:15px;background:rgba(255,255,255,.13);color:#fff;font:inherit;outline:none}.searchbox::placeholder{color:#d0d8e8}.searchbox:focus{border-color:#fff;background:rgba(255,255,255,.2)} 
.contentpanel{margin:10px 0 18px;padding:22px 19px;border-radius:24px;background:rgba(255,255,255,.96);box-shadow:0 16px 42px rgba(0,0,0,.22);line-height:2.15;overflow-wrap:anywhere}.contentpanel h1,.contentpanel h2,.contentpanel h3{color:#182238;line-height:1.7}.contentpanel h2{font-size:20px;margin:0 0 12px}.contenttext{white-space:pre-wrap;font-size:15px;color:#334155}.media{display:block;max-width:100%;height:auto;margin:16px auto;border-radius:14px}.media.audio{width:100%}.media.video{width:100%;max-height:380px;background:#101827}.empty{padding:22px;text-align:center;border:1px dashed rgba(255,255,255,.35);border-radius:18px;color:#d7dfed}
.footer{text-align:center;color:rgba(255,255,255,.58);font-size:10px;padding:28px 0 8px}
@media(max-width:390px){.app{padding-left:12px;padding-right:12px}.cards{gap:10px}.glasscard{min-height:138px;padding:14px 12px}.hero{padding:20px 17px}.cardtitle{font-size:14px}}
@media(min-width:620px){.cards{grid-template-columns:repeat(3,minmax(0,1fr))}.glasscard{min-height:165px}}
</style></head>
<body><div class="app">
<header class="topbar"><button class="navbtn" id="back" aria-label="بازگشت">‹</button><div class="brand"><strong id="barTitle"></strong><div class="crumb" id="crumb">کتابخانه</div></div><button class="navbtn" id="home" aria-label="صفحه اصلی">⌂</button></header>
<section class="hero" id="hero"><h1>${escapeHtml(book.title || appName)}</h1><p>${escapeHtml(book.description || "")}</p></section><section><input id="searchInput" class="searchbox" type="search" placeholder="جستجو در عنوان فصل‌ها و زیر‌فصل‌ها..." autocomplete="off"><div class="sectionhead"><h2 id="sectionTitle">فهرست مطالب</h2><span class="count" id="sectionCount"></span></div><div class="cards" id="cards">${fallbackToc || '<div class="empty">این کتاب هنوز فهرستی ندارد.</div>'}</div><div id="reader"></div></section>
<footer class="footer">نسخه آفلاین کتاب · Navis Book Studio</footer></div>
<script>
const B=${data};
const appName=${safeAppName};
const $=id=>document.getElementById(id);
const palettes=[["rgba(50,105,190,.82)","rgba(24,55,112,.86)"],["rgba(13,145,151,.82)","rgba(14,83,105,.88)"],["rgba(132,83,190,.84)","rgba(75,48,130,.9)"],["rgba(197,119,55,.84)","rgba(126,67,37,.9)"],["rgba(46,145,105,.84)","rgba(24,89,76,.9)"],["rgba(184,73,105,.84)","rgba(111,43,83,.9)"]];
const icons=["✦","◈","▤","✧","❖","◉","✺","⬡"];
let stack=[];
function nodeTitle(n){return String(n?.title||"بدون عنوان")}
function setText(el,value){el.textContent=value||""}
function make(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
function current(){return stack.length?stack[stack.length-1]:null}
function nodeChildren(n){return Array.isArray(n?.children)?n.children:(Array.isArray(n?.subchapters)?n.subchapters:[])}
function nodeText(n){return String(n?.text??n?.content??n?.body??"")}
function breadcrumb(){return stack.map(nodeTitle).join("  ‹  ")||"کتابخانه"}
function render(){
 const n=current(), children=n?nodeChildren(n):(Array.isArray(B.chapters)?B.chapters:(Array.isArray(B.sections)?B.sections:[]));
 const search=$("searchInput");search.hidden=!!n;
 const query=!n?search.value.trim().toLocaleLowerCase():"";
 let entries=children.map(child=>({node:child,path:[child]}));
 if(query){entries=[];const walk=(nodes,path=[])=>nodes.forEach(item=>{const next=[...path,item];if(nodeTitle(item).toLocaleLowerCase().includes(query))entries.push({node:item,path:next});walk(nodeChildren(item),next)});walk(children)}
 $("back").disabled=stack.length===0;
 setText($("barTitle"),B.title||appName);setText($("crumb"),breadcrumb());
 $("hero").replaceChildren();
 if(!n){
  if(B.cover){const im=make("img","cover");im.src=B.cover;im.alt="جلد کتاب";$("hero").append(im)}
  $("hero").append(make("h1","",B.title||appName));
  if(B.description)$("hero").append(make("p","",B.description));
  if(B.author)$("hero").append(make("p","", "نویسنده: "+B.author));
 }else{
  $("hero").append(make("h1","",nodeTitle(n)));
  if(n.summary||n.description)$("hero").append(make("p","",n.summary||n.description));
 }
 setText($("sectionTitle"),n?"زیرمجموعه‌ها":"فهرست مطالب");
 setText($("sectionCount"),children.length?children.length+" مورد":"");
 $("cards").replaceChildren();$("reader").replaceChildren();
 if(n&&(nodeText(n)||n.media?.length))renderContent(n,false);
 entries.forEach(({node:child,path},i)=>{
  const colors=palettes[i%palettes.length],btn=make("button","glasscard");
  btn.type="button";btn.style.setProperty("--c1",colors[0]);btn.style.setProperty("--c2",colors[1]);
  const top=make("span","cardtop");top.append(make("span","cardicon",icons[i%icons.length]),make("span","arrow","‹"));
  btn.append(top,make("span","cardtitle",nodeTitle(child)));
  const count=nodeChildren(child).length;
  btn.append(make("span","cardmeta",query?path.map(nodeTitle).join("  ‹  "):(count?count+" زیرمجموعه":"مشاهده محتوا")));
  btn.addEventListener("click",()=>{stack=query?path.slice():[...stack,child];search.value="";render();window.scrollTo({top:0,behavior:"smooth"})});
  $("cards").append(btn);
 });
 if(!entries.length&&!n){$("cards").append(make("div","empty",query?"عنوانی با این عبارت پیدا نشد.":"این کتاب هنوز فهرستی ندارد."))}
 if(n&&!nodeChildren(n).length&&!nodeText(n)&&!n.media?.length){$("reader").append(make("div","empty","برای این بخش هنوز محتوایی ثبت نشده است."))}
}
function appendTextWithImages(parent,n){let text=nodeText(n),re=/\[\[NAVIS_IMAGE:([^\]]+)\]\]/g,last=0,match;while((match=re.exec(text))){if(match.index>last)parent.append(document.createTextNode(text.slice(last,match.index)));let media=(n.media||[]).find(m=>m.id===match[1]&&m.type==="image");if(media){let img=make("img","media inline-image");img.src=media.data;img.alt=media.name||nodeTitle(n);parent.append(img)}last=re.lastIndex}if(last<text.length)parent.append(document.createTextNode(text.slice(last)))}
function renderContent(n,withTitle=true){
 const panel=make("article","contentpanel");
 if(withTitle)panel.append(make("h2","",nodeTitle(n)));
 if(nodeText(n)){const p=make("div","contenttext");appendTextWithImages(p,n);panel.append(p)}
 (n.media||[]).filter(m=>!(m.type==="image"&&m.id&&(n.text||"").includes("[[NAVIS_IMAGE:"+m.id+"]]"))).forEach(m=>{
  if(!m||!m.data)return;
  const tag=m.type==="image"?"img":m.type==="audio"?"audio":"video";
  const el=make(tag,"media "+(m.type||""));
  el.src=m.data;if(m.type==="image")el.alt=m.alt||nodeTitle(n);else{el.controls=true;el.preload="metadata"}
  panel.append(el);
 });
 $("reader").append(panel);
}
$("searchInput").addEventListener("input",render);
$("back").addEventListener("click",()=>{if(stack.length){stack.pop();render();window.scrollTo({top:0,behavior:"smooth"})}});
$("home").addEventListener("click",()=>{stack=[];render();window.scrollTo({top:0,behavior:"smooth"})});
document.title=B.title||appName;
try { render(); }
catch(error) {
 const box=$("reader");box.replaceChildren();
 const message=make("div","empty","خطا در نمایش کتاب: "+String(error?.message||error));
 box.append(message);
 console.error("Navis reader render error",error);
}
</script></body></html>`;
fs.mkdirSync("www", { recursive: true });
fs.writeFileSync("www/index.html", html, "utf8");
fs.writeFileSync("capacitor.config.json", JSON.stringify({ appId, appName, webDir: "www", bundledWebRuntime: false }, null, 2) + "\n");
console.log("Prepared offline book reader:", book.title || appName);
