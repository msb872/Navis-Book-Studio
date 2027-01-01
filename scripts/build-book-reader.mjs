import fs from "node:fs";
import vm from "node:vm";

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
    return '<div style="display:block;width:100%;margin:10px 0;padding:14px 16px;border:1px solid #d6deea;border-radius:15px;background:#fff;color:#17243a;font-family:Tahoma, sans-serif">' +
      '<strong style="display:block;font-size:15px">' + title + '</strong>' +
      (body ? '<p style="white-space:pre-wrap;line-height:2;margin:8px 0">' + body + '</p>' : '') +
      (kids ? '<div style="display:flex;flex-direction:column;gap:8px;margin:12px 0 0 0;padding-right:14px;border-right:3px solid #d7dfeb">' + kids + '</div>' : '') + '</div>';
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
*{box-sizing:border-box}html{min-height:100%;background:#f3f5f8}body{margin:0;min-height:100vh;color:var(--ink);font-family:Tahoma,"Segoe UI",system-ui,sans-serif;background:#f3f5f8}
button{font:inherit}.app{max-width:820px;min-height:100vh;margin:auto;padding:env(safe-area-inset-top) 16px calc(28px + env(safe-area-inset-bottom))}
.topbar{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:12px;padding:12px 2px 16px;color:#1e293b;background:rgba(255,255,255,.97);border-bottom:1px solid #e2e8f0}
.navbtn{width:44px;height:44px;flex:0 0 44px;border:1px solid #dbe2eb;border-radius:12px;color:#263449;background:#fff;box-shadow:0 1px 3px rgba(15,23,42,.06);font-size:22px;cursor:pointer}
.navbtn:disabled{opacity:0;pointer-events:none}.brand{min-width:0;flex:1}.brand strong{display:block;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.crumb{font-size:11px;color:#64748b;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px}
.hero{position:relative;overflow:hidden;margin:6px 0 12px;padding:12px 14px;border:1px solid #e2e8f0;border-radius:13px;color:#1e293b;background:#fff;box-shadow:0 2px 8px rgba(15,23,42,.045)}
.hero:after{content:"";position:absolute;width:210px;height:210px;border:1px solid rgba(255,255,255,.13);border-radius:50%;left:-72px;top:-100px;box-shadow:0 0 0 22px rgba(255,255,255,.035),0 0 0 48px rgba(255,255,255,.025)}
.cover{display:block;width:54px;height:54px;object-fit:cover;border-radius:13px;margin:0 0 7px;border:1px solid #e2e8f0;box-shadow:0 3px 9px rgba(15,23,42,.10)}
.hero h1{position:relative;z-index:1;font-size:20px;line-height:1.45;margin:0 0 3px}.hero p{position:relative;z-index:1;color:#64748b;font-size:11px;line-height:1.65;margin:0}.sectionhead{display:flex;align-items:center;justify-content:space-between;color:#334155;margin:0 2px 8px}.sectionhead h2{font-size:16px;margin:0}.count{font-size:11px;color:#64748b}
.cards{display:flex;flex-direction:column;gap:5px;width:100%;padding:1px 0}.glasscard{position:relative;isolation:isolate;overflow:hidden;display:flex;flex-direction:row;align-items:center;gap:7px;width:100%;min-height:52px;padding:7px 9px;border:1px solid #e1e6ee;border-radius:10px;text-align:right;color:#17243a;background:#fff;box-shadow:0 1px 5px rgba(10,24,48,.08);transition:background .15s ease,transform .15s ease}.cardopen{display:flex;flex:1;min-width:0;flex-direction:row;align-items:center;gap:8px;text-align:right;border:0;padding:0;background:transparent;color:inherit;cursor:pointer}.cardmain{display:flex;flex:1;min-width:0;flex-direction:column;gap:1px}.cardtitle{font-size:13px;font-weight:700;line-height:1.55;margin:0;color:#1e293b}.cardmeta{font-size:10px;line-height:1.45;color:#64748b;margin:0}.sharebtn{flex:0 0 auto;min-width:34px;height:34px;border:1px solid #dbe3ee;border-radius:9px;background:#f8fafc;color:var(--accent);font-size:17px;cursor:pointer}.sharebtn:active{background:#e9edff}.arrow{font-size:21px;color:var(--accent);font-weight:700;flex:0 0 auto}.glasscard:active{transform:scale(.99);background:#f8fafc}
.glasscard:before{content:none}
.glasscard:after{content:none}
.glasscard:active{transform:scale(.975);filter:brightness(1.12)}.cardtop{display:flex;align-items:center;justify-content:space-between}.cardicon{display:none}.arrow{font-size:24px;color:var(--accent);font-weight:700}.searchbox{width:100%;margin:0 0 14px;padding:13px 15px;border:1px solid #dbe2eb;border-radius:12px;background:#fff;color:#1e293b;font:inherit;outline:none}.searchbox::placeholder{color:#94a3b8}.searchbox:focus{border-color:var(--accent);background:#fff} 
.contentpanel{margin:10px 0 18px;padding:22px 19px;border-radius:24px;background:rgba(255,255,255,.96);box-shadow:0 16px 42px rgba(0,0,0,.22);line-height:2.15;overflow-wrap:anywhere}.contentpanel h1,.contentpanel h2,.contentpanel h3{color:#182238;line-height:1.7}.contentpanel h2{font-size:20px;margin:0 0 12px}.contenttext{white-space:pre-wrap;font-size:15px;color:#334155}.media{display:block;max-width:100%;height:auto;margin:16px auto;border-radius:14px}.media.audio{width:100%}.media.video{width:100%;max-height:380px;background:#101827}.empty{padding:22px;text-align:center;border:1px dashed #cbd5e1;border-radius:14px;color:#64748b;background:#fff}
.footer{text-align:center;color:#94a3b8;font-size:10px;padding:28px 0 8px}
@media(max-width:390px){.app{padding-left:12px;padding-right:12px}.cards{gap:4px}.glasscard{min-height:48px;padding:6px 8px}.hero{padding:10px 12px}}
@media(min-width:620px){.cards{max-width:100%}.glasscard{min-height:68px}}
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
function nodeChildren(n){
 if(!n)return Array.isArray(B.chapters)?B.chapters:(Array.isArray(B.sections)?B.sections:[]);
 for(const key of ["children","subchapters","sections","topics","items"]) if(Array.isArray(n[key])) return n[key];
 return [];
}
function nodeText(n){return String(n?.text??n?.content??n?.body??n?.html??"")}
function breadcrumb(){return stack.map(nodeTitle).join("  ‹  ")||"فهرست فصل‌ها"}
function render(){
 const n=current(), children=nodeChildren(n), hasChildren=children.length>0;
 const search=$("searchInput");search.hidden=!!n;
 const query=!n?search.value.trim().toLocaleLowerCase():"";
 let entries=children.map(child=>({node:child,path:[child]}));
 if(query){
  entries=[];
  const walk=(nodes,path=[])=>nodes.forEach(item=>{
   const next=[...path,item];
   if(nodeTitle(item).toLocaleLowerCase().includes(query))entries.push({node:item,path:next});
   walk(nodeChildren(item),next);
  });
  walk(children);
 }
 $("back").disabled=stack.length===0;
 setText($("barTitle"),B.title||appName);setText($("crumb"),breadcrumb());
 $("hero").replaceChildren();
 if(!n){
  if(B.cover){const im=make("img","cover");im.src=B.cover;im.alt="جلد کتاب";$("hero").append(im)}
  $("hero").append(make("h1","",B.title||appName));
  if(B.description)$("hero").append(make("p","",B.description));
  if(B.author)$("hero").append(make("p","","نویسنده: "+B.author));
 }else{
  $("hero").append(make("h1","",nodeTitle(n)));
  if(n.summary||n.description)$("hero").append(make("p","",n.summary||n.description));
 }
 const listPage=!n||hasChildren;
 setText($("sectionTitle"),!n?"فصل‌های کتاب":hasChildren?"زیر فصل‌ها":"متن موضوع");
 setText($("sectionCount"),listPage?(query?entries.length:children.length)+" مورد":"");
 $("cards").replaceChildren();$("reader").replaceChildren();
 if(listPage){
  entries.forEach(({node:child,path},i)=>{
   const btn=make("div","glasscard");
   const open=make("button","cardopen");open.type="button";
   const main=make("span","cardmain");
   main.append(make("span","cardtitle",nodeTitle(child)));
   const count=nodeChildren(child).length;
   main.append(make("span","cardmeta",query?path.map(nodeTitle).join("  ‹  "):(count?count+" زیر فصل":"برای مشاهده متن انتخاب کنید")));
   open.append(main,make("span","arrow","‹"));
   open.addEventListener("click",()=>{
    stack=query?[...stack,...path]:[...stack,child];
    search.value="";render();window.scrollTo({top:0,behavior:"auto"});
   });
   const share=make("button","sharebtn","↗");share.type="button";share.title="اشتراک‌گذاری این بخش";share.setAttribute("aria-label","اشتراک‌گذاری "+nodeTitle(child));
   share.addEventListener("click",event=>{event.stopPropagation();shareNode(child)});
   btn.append(open,share);$("cards").append(btn);
  });
  if(!entries.length)$("cards").append(make("div","empty",query?"موردی با این عنوان پیدا نشد.":(!n?"هنوز فصلی به این کتاب اضافه نشده است.":"برای این فصل زیر‌فصلی ثبت نشده است.")));
 }else{
  renderContent(n,true);
 }
}
function appendTextWithImages(parent,n){
 let text=nodeText(n),re=/\\[\\[NAVIS_IMAGE:([^\\]]+)\\]\\]/g,last=0,match;
 while((match=re.exec(text))){
  if(match.index>last)parent.append(document.createTextNode(text.slice(last,match.index)));
  let media=(n.media||[]).find(m=>m.id===match[1]&&m.type==="image");
  if(media){let img=make("img","media inline-image");img.src=media.data;img.alt=media.name||nodeTitle(n);parent.append(img)}
  last=re.lastIndex;
 }
 if(last<text.length)parent.append(document.createTextNode(text.slice(last)));
}
async function shareNode(n){
 const title=nodeTitle(n),body=nodeText(n),text=[B.title||appName,title,body].filter(Boolean).join("\\\\n\\\\n");
 try{
  if(navigator.share){await navigator.share({title,text});return}
  if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(text);alert("متن این بخش کپی شد؛ اکنون می‌توانید آن را ارسال کنید.");return}
  window.prompt("متن این بخش را کپی و ارسال کنید:",text);
 }catch(error){if(error?.name!=="AbortError")window.prompt("متن این بخش را کپی و ارسال کنید:",text)}
}
function renderContent(n,withTitle=true){
 const panel=make("article","contentpanel");
 const share=make("button","sharebtn","↗ اشتراک‌گذاری");share.type="button";share.style.marginBottom="12px";share.addEventListener("click",()=>shareNode(n));panel.append(share);
 if(withTitle)panel.append(make("h2","",nodeTitle(n)));
 if(nodeText(n)){const p=make("div","contenttext");appendTextWithImages(p,n);panel.append(p)}
 (n.media||[]).filter(m=>!(m.type==="image"&&m.id&&nodeText(n).includes("[[NAVIS_IMAGE:"+m.id+"]]"))).forEach(m=>{
  if(!m||!m.data)return;
  const tag=m.type==="image"?"img":m.type==="audio"?"audio":"video";
  const el=make(tag,"media "+(m.type||""));
  el.src=m.data;if(m.type==="image")el.alt=m.alt||nodeTitle(n);else{el.controls=true;el.preload="metadata"}
  panel.append(el);
 });
 if(!nodeText(n)&&!(n.media||[]).some(m=>m.data))panel.append(make("div","empty","برای این زیر فصل هنوز متنی ثبت نشده است."));
 $("reader").append(panel);
}
$("searchInput").addEventListener("input",render);
$("back").addEventListener("click",()=>{if(stack.length){stack.pop();render();window.scrollTo({top:0,behavior:"auto"})}});
$("home").addEventListener("click",()=>{stack=[];render();window.scrollTo({top:0,behavior:"auto"});});
document.title=B.title||appName;
try { render(); }
catch(error) {
 const box=$("reader");box.replaceChildren();
 const message=make("div","empty","خطا در نمایش کتاب: "+String(error?.message||error));
 box.append(message);
 console.error("Navis reader render error",error);
}
</script></body></html>`;
const embeddedScript = html.match(/<script>([\s\S]*?)<\/script>/);
if (!embeddedScript) throw new Error("Generated reader script is missing");
new vm.Script(embeddedScript[1], { filename: "generated-book-reader.js" });
console.log("Validated generated reader JavaScript syntax");
fs.mkdirSync("www", { recursive: true });
fs.writeFileSync("www/index.html", html, "utf8");
fs.writeFileSync("capacitor.config.json", JSON.stringify({ appId, appName, webDir: "www", bundledWebRuntime: false }, null, 2) + "\n");
console.log("Prepared offline book reader:", book.title || appName);
