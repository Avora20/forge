const $ = s => document.querySelector(s);
const native = window.ForgeNative;
let bridgeToken = "";
function callNative(method,...args){return native[method](bridgeToken,...args)}
let project = null, projectUri = "", projectName = "";
let entries = [], fileByPath = {}, dirByPath = {"":""}, tabs = {}, activePath = "";
let saveTimer = null, toastTimer = null, selectedDir = "", outputMode = "preview", restoringSession = false, buildingPreview = false;
const starterProjects = {
html: {
name:"HTML Foundations",
files:{
"index.html":`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>My little profile</title>
  <link rel="stylesheet" href="css/styles.css">
</head>
<body>
  <main class="profile">
    <span class="eyebrow">A LITTLE ABOUT ME</span>
    <div class="avatar">✦</div>
    <h1>Hello, I'm <span>Alex.</span></h1>
    <p>I'm learning how to build things for the web. This is my first page.</p>
    <h2>Things I enjoy</h2>
    <ul><li>Learning new skills</li><li>Making useful things</li><li>Exploring ideas</li></ul>
    <a href="#contact">Say hello ↓</a>
    <p id="contact" class="note">You just explored headings, paragraphs, lists, links and page structure.</p>
  </main>
</body>
</html>`,
"css/styles.css":`* { box-sizing: border-box; }
body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 24px; background: #e9f2ff; font-family: system-ui, sans-serif; color: #17243a; }
.profile { width: min(100%, 440px); padding: 30px; border-radius: 22px; background: white; box-shadow: 0 18px 55px #17375b18; }
.eyebrow { color: #4776b8; font-size: 10px; font-weight: 800; letter-spacing: 2px; }
.avatar { display: grid; place-items: center; width: 58px; height: 58px; margin: 20px 0; border-radius: 18px; background: #dceaff; color: #3479db; font-size: 28px; }
h1 { font-size: 30px; margin: 0 0 10px; } h1 span { color: #3479db; }
p, li { color: #617087; line-height: 1.6; } h2 { font-size: 15px; margin-top: 24px; }
a { display: inline-block; margin-top: 10px; color: #3479db; font-weight: 700; text-decoration: none; }
.note { padding: 12px; border-radius: 9px; background: #f1f6ff; font-size: 12px; }`
}},
css: {
name:"CSS Playground",
files:{
"index.html":`<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>CSS Playground</title><link rel="stylesheet" href="css/styles.css"></head>
<body>
  <main class="stage">
    <span class="eyebrow">CSS PLAYGROUND / 01</span>
    <h1>Make it <span>feel alive.</span></h1>
    <p>Change the styles in <code>css/styles.css</code> and run the preview.</p>
    <div class="tiles"><article class="tile tile-one">01 <b>Colour</b><small>Backgrounds & gradients</small></article><article class="tile tile-two">02 <b>Shape</b><small>Radius & spacing</small></article><article class="tile tile-three">03 <b>Motion</b><small>Hover & transition</small></article></div>
    <button class="pulse">Hover or tap me</button>
  </main>
</body></html>`,
"css/styles.css":`* { box-sizing: border-box; }
body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 22px; font-family: system-ui, sans-serif; color: #f4f7ff; background: radial-gradient(circle at 10% 10%, #3d4f9b, transparent 35%), linear-gradient(135deg, #111a37, #202d51); }
.stage { width: min(100%, 600px); }
.eyebrow { color: #aab9e9; font-size: 10px; letter-spacing: 2px; font-weight: 800; }
h1 { font-size: clamp(32px, 8vw, 54px); line-height: 1.02; margin: 14px 0; letter-spacing: -2px; }
h1 span { color: #8be3cb; } p { color: #b8c4df; line-height: 1.6; }
.tiles { display: grid; grid-template-columns: repeat(3,1fr); gap: 10px; margin: 25px 0; }
.tile { min-height: 130px; border: 1px solid #ffffff30; border-radius: 16px; padding: 13px; font-size: 11px; transition: transform .2s, background .2s; }
.tile:hover { transform: translateY(-7px) rotate(-1deg); background: #ffffff20; }
.tile b,.tile small { display: block; } .tile b { font-size: 15px; margin-top: 25px; } .tile small { color: #c0cbe0; margin-top: 5px; font-size: 9px; }
.tile-one { background: linear-gradient(145deg,#3867a5,#273b76); } .tile-two { background: linear-gradient(145deg,#287b78,#194e65); } .tile-three { background: linear-gradient(145deg,#7b4f92,#4d3a78); }
.pulse { border: 0; border-radius: 999px; padding: 13px 20px; color: #12203a; background: #8be3cb; font-weight: 800; transition: transform .2s, box-shadow .2s; }
.pulse:hover { transform: scale(1.06); box-shadow: 0 9px 30px #8be3cb55; }
@media(max-width:420px){.tiles{gap:6px}.tile{padding:9px;min-height:120px}.tile b{font-size:12px}}`
}},
js: {
name:"JavaScript Lab",
files:{
"index.html":`<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>JavaScript Lab</title><link rel="stylesheet" href="css/styles.css"></head>
<body>
  <main class="lab">
    <span class="eyebrow">JAVASCRIPT LAB / 01</span><h1>Make something <em>happen.</em></h1>
    <p>Every click changes the page. Open <code>js/app.js</code> and experiment.</p>
    <section class="counter"><span>YOUR SCORE</span><strong id="score">0</strong><div><button id="minus">−</button><button id="plus">+</button><button id="reset">Reset</button></div></section>
    <p id="message" class="message">Press a button to begin.</p>
  </main><script src="js/app.js"></script>
</body></html>`,
"css/styles.css":`*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:22px;background:#fff4e9;color:#30241d;font-family:system-ui,sans-serif}.lab{width:min(100%,460px);padding:28px;border-radius:22px;background:#fff;box-shadow:0 18px 55px #633b1b18}.eyebrow{font-size:10px;letter-spacing:2px;font-weight:800;color:#b36c3f}h1{font-size:clamp(30px,8vw,44px);line-height:1.05;margin:16px 0}h1 em{font-style:normal;color:#e17b3d}p{line-height:1.6;color:#786b62}.counter{margin:24px 0;padding:22px;border-radius:16px;background:#fff0e4;text-align:center}.counter span{display:block;font-size:10px;letter-spacing:2px;color:#9b7255}.counter strong{display:block;font-size:58px;margin:6px;color:#d66e34}.counter button{border:0;border-radius:9px;padding:10px 15px;margin:3px;background:#d66e34;color:white;font-weight:800}.counter button:last-child{background:#493a32}.message{font-size:12px;padding:11px;background:#f8f4f0;border-radius:8px}`,
"js/app.js":`let score = 0;
const scoreView = document.querySelector("#score");
const message = document.querySelector("#message");
function updateScore() {
  scoreView.textContent = score;
  message.textContent = score === 0 ? "Press a button to begin." : score > 0 ? "Nice! Keep experimenting." : "Below zero. That's allowed too!";
}
document.querySelector("#plus").addEventListener("click", () => { score++; updateScore(); });
document.querySelector("#minus").addEventListener("click", () => { score--; updateScore(); });
document.querySelector("#reset").addEventListener("click", () => { score = 0; updateScore(); });`
}}
};

function toast(message){const t=$("#toast");t.textContent=message;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),1900)}
function showScreen(name){$("#welcome").classList.toggle("hidden",name!=="welcome");$("#workspace").classList.toggle("hidden",name!=="workspace")}
function modal(content){$("#modalBody").innerHTML=content;$("#modalShade").classList.remove("hidden")}
function closeModal(){$("#modalShade").classList.add("hidden")}
$("#modalClose").addEventListener("click",closeModal);
$("#modalShade").addEventListener("click",e=>{if(e.target===$("#modalShade"))closeModal()});
function safeText(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function extension(name){return name.split(".").pop().toLowerCase()}
function mimeFor(name){const e=extension(name);return ({html:"text/html",htm:"text/html",css:"text/css",js:"text/javascript",json:"application/json",svg:"image/svg+xml",png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",txt:"text/plain",md:"text/plain",py:"text/plain",php:"text/plain",sql:"text/plain",xml:"text/xml"})[e]||"application/octet-stream"}
function languageFor(name){return ({html:"HTML",htm:"HTML",css:"CSS",js:"JAVASCRIPT",json:"JSON",py:"PYTHON",php:"PHP",sql:"SQL",md:"MARKDOWN"})[extension(name)]||"PLAIN TEXT"}
function uniqueName(name,existing){let n=name,i=1;while(existing.includes(n)){const dot=name.lastIndexOf(".");n=dot>0?`${name.slice(0,dot)}-${i}${name.slice(dot)}`:`${name}-${i}`;i++}return n}
function setProject(uri,name){projectUri=uri;projectName=name;project={uri,name};callNative("rememberProject",uri,name);renderRecentProjects();$("#projectName").textContent=name;$("#drawerProjectName").textContent=name;$("#drawerProjectPath").textContent="Phone storage · selected folder";showScreen("workspace");resetWorkspace();restoringSession=true;refreshTree()}
function resetWorkspace(){entries=[];fileByPath={};dirByPath={"":projectUri};tabs={};activePath="";selectedDir="";$("#tabsScroll").innerHTML="";$("#codeEditor").value="";$("#highlightLayer").textContent="";$("#lineNumbers").textContent="1";$("#previewFrame").srcdoc="";$("#saveStatus").textContent="SAVED";$("#consoleLog").innerHTML='<div class="console-empty">Run your project to see browser output and errors here.</div>'}
function pickOpen(){callNative("pickFolder","open")}
function pickNew(){modal(`<span class="eyebrow">NEW PROJECT</span><h2>Create a project</h2><p>FORGE will create a new folder with this name inside the location you choose.</p><label for="projectInput">PROJECT NAME</label><input id="projectInput" value="My Website" maxlength="80"><div class="modal-info" style="margin-top:12px">A blank project starts with an empty folder. You can add files and folders from the workspace.</div><div class="modal-actions"><button class="btn-secondary" id="cancelCreate">Cancel</button><button class="btn-primary" id="chooseLocation">Choose location</button></div>`);
$("#cancelCreate").onclick=closeModal;$("#chooseLocation").onclick=()=>{const name=$("#projectInput").value.trim();if(!name||name==="."||name===".."||/[\\/]/.test(name)){toast("Enter a valid project name");return}pendingProject={name,starter:null};closeModal();callNative("pickFolder","new")};}
let pendingProject=null;
function chooseStarter(type){const starter=starterProjects[type];pendingProject={name:starter.name,starter:type};modal(`<span class="eyebrow">STARTER PROJECT</span><h2>${safeText(starter.name)}</h2><p>This creates an editable copy in a new project folder. The built-in example stays untouched.</p><div class="modal-info">Project files will be created in a new folder named <b>${safeText(starter.name)}</b> (or the next available numbered name).</div><div class="modal-actions"><button class="btn-secondary" id="cancelStarter">Cancel</button><button class="btn-primary" id="starterLocation">Choose location</button></div>`);$("#cancelStarter").onclick=()=>{pendingProject=null;closeModal()};$("#starterLocation").onclick=()=>{closeModal();callNative("pickFolder","new")}}
function seedStarter(rootUri,type){const files=starterProjects[type].files;for(const [path,content] of Object.entries(files)){const parts=path.split("/");let parent=rootUri;for(let i=0;i<parts.length-1;i++){const arr=readChildren(parent);let dir=arr.find(x=>x.dir&&x.name===parts[i]);if(!dir){const u=callNative("createFolder",parent,parts[i]);if(!u)throw new Error("Could not create folder "+parts[i]);dir={uri:u,name:parts[i],dir:true}}parent=dir.uri}const arr=readChildren(parent);let existing=arr.find(x=>!x.dir&&x.name===parts[parts.length-1]);const uri=existing?existing.uri:callNative("createFile",parent,parts[parts.length-1],mimeFor(parts[parts.length-1]));if(!uri||!callNative("writeFile",uri,content))throw new Error("Could not write "+path);if(callNative("readFile",uri)!==content)throw new Error("Could not verify "+path)}return Object.keys(files).length}
window.onFolderPicked=raw=>{try{const data=JSON.parse(raw);if(data.mode==="open"){const name=callNative("displayName",data.uri)||"Project";if(!callNative("folderExists",data.uri)){projectMissing();return}setProject(data.uri,name)}else if(pendingProject){const parent=data.uri;const children=readChildren(parent);const folderName=uniqueName(pendingProject.name,children.filter(x=>x.dir).map(x=>x.name));const uri=callNative("createFolder",parent,folderName);if(!uri){toast("Could not create project folder");return}try{if(pendingProject.starter)seedStarter(uri,pendingProject.starter)}catch(e){callNative("deleteTree",uri);toast("Starter setup failed; incomplete folder was removed. "+e.message);console.error(e);pendingProject=null;return}setProject(uri,folderName);pendingProject=null}}catch(e){toast("Could not open this folder");console.error(e)}};
window.onFolderPickerCancelled=()=>{pendingProject=null};
function projectMissing(){callNative("forgetProject");project=null;projectUri="";projectName="";$("#drawerProjectName").textContent="Welcome Workspace";$("#drawerProjectPath").textContent="No project open";showScreen("welcome");modal(`<span class="eyebrow">WORKSPACE</span><h2>Project folder not found</h2><p>The project folder has either been moved or deleted from your device. You will have to select another folder.</p><div class="modal-actions"><button class="btn-primary" id="missingOpen">Open existing project</button></div>`);$("#missingOpen").onclick=()=>{closeModal();callNative("forgetProject");pickOpen()}}
function readChildren(uri){const result=JSON.parse(callNative("listChildrenResult",uri));if(result.error)throw new Error(result.error);return result.items||[]}
function refreshTree(){if(!projectUri)return;if(!callNative("folderExists",projectUri)){projectMissing();return}entries=[];fileByPath={};dirByPath={"":projectUri};let listingError="";function walk(uri,path,depth){let list=[];try{list=readChildren(uri)}catch(e){listingError=(path?path+": ":"")+e.message;return}for(const item of list){const rel=path?path+"/"+item.name:item.name;const entry={...item,path:rel,depth};entries.push(entry);if(item.dir){dirByPath[rel]=item.uri;walk(item.uri,rel,depth+1)}else fileByPath[rel]=item.uri}}walk(projectUri,"",0);renderTree();if(listingError){toast("Folder could not be fully read: "+listingError);console.error(listingError)}$("#fileCount").textContent=entries.length+" ITEMS";Object.keys(tabs).forEach(path=>{if(!fileByPath[path])delete tabs[path]});if(restoringSession){restoreUiState();restoringSession=false}else{if(activePath&&!fileByPath[activePath])activePath="";if(!activePath&&Object.keys(fileByPath).includes("index.html"))openFile("index.html");else if(!activePath&&Object.keys(fileByPath).length)openFile(Object.keys(fileByPath)[0])}renderTabs();if(fileByPath["index.html"]&&outputMode==="preview")buildPreview(true)}
function fileIcon(ext){const marks={html:'<svg viewBox="0 0 32 36" aria-label="HTML5"><path fill="#e9682e" d="M3 2h26l-2.4 28L16 34 5.4 30z"/><path fill="#fff" d="M9 9h15l-.3 3.5H12.8l.3 3h10.2l-.9 9.2L16 27l-6.4-2.3-.4-4.1h3.6l.2 1.7 3 .9 3-.9.3-3H9.6z"/></svg>',css:'<svg viewBox="0 0 32 36" aria-label="CSS3"><path fill="#2879c7" d="M3 2h26l-2.4 28L16 34 5.4 30z"/><path fill="#fff" d="M8.5 9h16l-.3 3.5H12.5l.3 3h11l-.9 9.2L16 27l-6.4-2.3-.4-4.1h3.6l.2 1.7 3 .9 3-.9.3-3H9.2z"/></svg>',js:'<svg viewBox="0 0 32 32" aria-label="JavaScript"><rect x="2" y="2" width="28" height="28" rx="3" fill="#e8c83e"/><path fill="#242424" d="M16 8h3v13c0 3-1.8 4.5-4.5 4.5-2.3 0-3.8-1.1-4.6-2.8l2.5-1.5c.5 1 1 1.5 2 1.5s1.6-.5 1.6-1.8zM21 21.5c.8 1.2 1.7 1.8 3 1.8 1.1 0 1.7-.5 1.7-1.2 0-.9-.7-1.2-1.9-1.7l-.7-.3c-2-.9-3.4-2-3.4-4.3 0-2.1 1.6-3.7 4.2-3.7 1.8 0 3.1.6 4 2.3l-2.3 1.5c-.5-.9-1-1.2-1.7-1.2s-1.2.4-1.2 1.1c0 .8.5 1.1 1.7 1.6l.7.3c2.4 1 3.8 2.1 3.8 4.5 0 2.6-2 4-4.8 4-2.7 0-4.4-1.3-5.2-3z"/></svg>',json:'{}',py:'Py',php:'PHP',sql:'DB',md:'M'};return marks[ext]||'<span class="generic-file-glyph">·</span>'}
function renderTree(){
  const root=$("#fileList");root.innerHTML="";
  if(!entries.length){root.innerHTML='<div class="empty-tree">This project is empty.<br>Create a file or folder to begin.</div>';return}
  const expanded=new Set(JSON.parse(sessionStorage.getItem("forge-expanded")||'[""]'));
  const visible=entries.filter(e=>{const parts=e.path.split("/");parts.pop();let parent="";for(const part of parts){parent=parent?parent+"/"+part:part;if(!expanded.has(parent))return false}return true});
  for(const e of visible){
    const row=document.createElement("div");row.className="file-row-wrap";
    const item=document.createElement("button");item.className="file-row"+(e.path===activePath?" active":"")+(e.dir&&e.path===selectedDir?" selected-folder":"");
    item.style.paddingLeft=(5+e.depth*10)+"px";
    const ext=extension(e.name),cls=e.dir?"folder-icon-small":ext;
    const icon=e.dir?'<span class="folder-glyph">▰</span>':fileIcon(ext);
    item.innerHTML=`<span class="twisty">${e.dir?(expanded.has(e.path)?"⌄":"›"):""}</span><b class="file-icon ${safeText(cls)}">${icon}</b><span class="filename">${safeText(e.name)}</span>`;
    item.addEventListener("click",()=>{if(e.dir){const isOpen=expanded.has(e.path);if(isOpen){expanded.delete(e.path);if(selectedDir===e.path||selectedDir.startsWith(e.path+"/"))selectedDir=""}else{expanded.add(e.path);selectedDir=e.path}sessionStorage.setItem("forge-expanded",JSON.stringify([...expanded]));persistUiState();renderTree()}else openFile(e.path)});
    row.appendChild(item);
    const menu=document.createElement("button");menu.className="file-item-menu";menu.type="button";menu.textContent="⋮";menu.title=e.dir?"Folder actions":"File actions";menu.setAttribute("aria-label",menu.title);menu.addEventListener("click",ev=>{ev.stopPropagation();fileContext(e)});row.appendChild(menu);
    root.appendChild(row);
  }
}
function fileContext(e){
  const actions=e.dir?'<button class="menu-action" id="itemNewFile">＋ New file</button><button class="menu-action" id="itemNewFolder">＋ New folder</button>':'';
  modal(`<span class="eyebrow">ITEM ACTIONS</span><h2>${safeText(e.name)}</h2><p>${e.dir?"Folder":"File"} · ${safeText(e.path)}</p><div class="item-action-list">${actions}<button class="menu-action" id="itemOpen">${e.dir?"Open folder":"Open file"}</button><button class="menu-action" id="renameItem">Rename</button><button class="menu-action danger" id="deleteItem">Delete</button></div>`);
  if(e.dir){$("#itemNewFile").onclick=()=>{closeModal();createFile(e.path)};$("#itemNewFolder").onclick=()=>{closeModal();createFolder(e.path)};$("#itemOpen").onclick=()=>{closeModal();const expanded=new Set(JSON.parse(sessionStorage.getItem("forge-expanded")||'[""]'));expanded.add(e.path);sessionStorage.setItem("forge-expanded",JSON.stringify([...expanded]));selectedDir=e.path;renderTree();persistUiState()}}else{$("#itemOpen").onclick=()=>{closeModal();openFile(e.path)}}
  $("#renameItem").onclick=()=>renameEntry(e);$("#deleteItem").onclick=()=>deleteEntry(e);
}
function renameEntry(e){modal(`<span class="eyebrow">RENAME</span><h2>Rename ${e.dir?"folder":"file"}</h2><input id="renameInput" value="${safeText(e.name)}"><div class="modal-actions"><button class="btn-secondary" id="cancelRename">Cancel</button><button class="btn-primary" id="confirmRename">Rename</button></div>`);$("#cancelRename").onclick=closeModal;$("#confirmRename").onclick=()=>{const name=$("#renameInput").value.trim();if(!name||name==="."||name===".."||/[\\/]/.test(name))return;Object.keys(tabs).forEach(path=>{if(path===e.path||(e.dir&&path.startsWith(e.path+"/")))saveOne(path)});const u=callNative("rename",e.uri,name);if(!u){toast("Could not rename item");return}const parent=e.path.includes("/")?e.path.slice(0,e.path.lastIndexOf("/")+1):"";const next=parent+name;const moved={};Object.keys(tabs).forEach(path=>{if(path===e.path||(e.dir&&path.startsWith(e.path+"/"))){moved[next+path.slice(e.path.length)]=tabs[path];delete tabs[path]}});Object.assign(tabs,moved);if(activePath===e.path||(e.dir&&activePath.startsWith(e.path+"/")))activePath=next+activePath.slice(e.path.length);closeModal();refreshTree();if(activePath)openFile(activePath);toast("Renamed")}}
function deleteEntry(e){modal(`<span class="eyebrow">DELETE FROM DEVICE</span><h2>Delete ${safeText(e.name)}?</h2><p>This removes the actual ${e.dir?"folder and its contents":"file"} from the selected phone storage. FORGE does not have a recovery folder.</p><div class="modal-actions"><button class="btn-secondary" id="cancelDelete">Cancel</button><button class="btn-primary" id="confirmDelete">Delete</button></div>`);$("#cancelDelete").onclick=closeModal;$("#confirmDelete").onclick=()=>{if(callNative("delete",e.uri)){Object.keys(tabs).forEach(path=>{if(path===e.path||(e.dir&&path.startsWith(e.path+"/")))delete tabs[path]});if(activePath===e.path||(e.dir&&activePath.startsWith(e.path+"/")))activePath="";closeModal();refreshTree();toast("Deleted from device")}else toast("Could not delete item")}}
function openFile(path){if(!fileByPath[path])return;if(activePath&&tabs[activePath]){tabs[activePath].content=$("#codeEditor").value;tabs[activePath].cursor=$("#codeEditor").selectionStart;tabs[activePath].scrollTop=$("#codeEditor").scrollTop;tabs[activePath].scrollLeft=$("#codeEditor").scrollLeft}activePath=path;if(!tabs[path])tabs[path]={content:callNative("readFile",fileByPath[path]),dirty:false,cursor:0,scrollTop:0,scrollLeft:0};$("#codeEditor").value=tabs[path].content;$("#languageLabel").textContent=languageFor(path);$("#saveStatus").textContent=tabs[path].dirty?"UNSAVED":"SAVED";renderTabs();renderTree();updateEditor();try{$("#codeEditor").setSelectionRange(tabs[path].cursor||0,tabs[path].cursor||0);$("#codeEditor").scrollTop=tabs[path].scrollTop||0;$("#codeEditor").scrollLeft=tabs[path].scrollLeft||0;syncEditorScroll()}catch(_){}persistUiState()}
function renderTabs(){const bar=$("#tabsScroll");bar.innerHTML="";for(const path of Object.keys(tabs)){const tab=document.createElement("button");tab.className="tab"+(path===activePath?" active":"");tab.innerHTML=`<span>${safeText(path.split("/").pop())}</span>${tabs[path].dirty?'<i class="unsaved"></i>':""}<span class="close-tab" role="button">×</span>`;tab.addEventListener("click",e=>{if(e.target.classList.contains("close-tab")){closeTab(path);return}openFile(path)});bar.appendChild(tab)}}
function closeTab(path){if(tabs[path]?.dirty)saveOne(path);delete tabs[path];if(activePath===path){activePath=Object.keys(tabs)[Object.keys(tabs).length-1]||"";if(activePath)openFile(activePath);else{$("#codeEditor").value="";updateEditor();renderTabs()}}else renderTabs();persistUiState()}
function uiStateKey(){return "forge-ui-v2:"+projectUri}
function isExpandedDirectory(path){const expanded=new Set(JSON.parse(sessionStorage.getItem("forge-expanded")||'[""]'));if(!expanded.has(path))return false;let parent="";const parts=path.split("/");for(let i=0;i<parts.length-1;i++){parent=parent?parent+"/"+parts[i]:parts[i];if(!expanded.has(parent))return false}return true}
function persistUiState(){if(!projectUri)return;try{localStorage.setItem(uiStateKey(),JSON.stringify({tabs:Object.keys(tabs),tabStates:Object.fromEntries(Object.entries(tabs).map(([path,t])=>[path,{cursor:t.cursor||0,scrollTop:t.scrollTop||0,scrollLeft:t.scrollLeft||0}])),activePath,selectedDir,outputMode,collapsedFiles:$("#workspace").classList.contains("collapsed-files"),collapsedEditor:$("#workspace").classList.contains("collapsed-editor"),collapsedOutput:$("#workspace").classList.contains("collapsed-output"),maxEditor:$("#workspace").classList.contains("max-editor"),maxOutput:$("#workspace").classList.contains("max-output"),maxFiles:$("#workspace").classList.contains("max-files"),explorerWidth:$("#filesPanel").style.width,outputHeight:$("#outputPanel").style.height}))}catch(_){}}
function restoreUiState(){let state=null;try{state=JSON.parse(localStorage.getItem(uiStateKey())||"null")}catch(_){}if(!state){if(fileByPath["index.html"])openFile("index.html");else if(Object.keys(fileByPath).length)openFile(Object.keys(fileByPath)[0]);return}tabs={};(state.tabs||[]).forEach(path=>{if(fileByPath[path]){const saved=state.tabStates?.[path]||{};tabs[path]={content:callNative("readFile",fileByPath[path]),dirty:false,cursor:saved.cursor||0,scrollTop:saved.scrollTop||0,scrollLeft:saved.scrollLeft||0}}});selectedDir=state.selectedDir&&dirByPath[state.selectedDir]&&isExpandedDirectory(state.selectedDir)?state.selectedDir:"";activePath=fileByPath[state.activePath]?state.activePath:(Object.keys(tabs)[0]||"");if(activePath){$("#codeEditor").value=tabs[activePath].content;$("#languageLabel").textContent=languageFor(activePath);$("#saveStatus").textContent="SAVED";updateEditor();try{$("#codeEditor").setSelectionRange(tabs[activePath].cursor||0,tabs[activePath].cursor||0);$("#codeEditor").scrollTop=tabs[activePath].scrollTop||0;$("#codeEditor").scrollLeft=tabs[activePath].scrollLeft||0;syncEditorScroll()}catch(_){}}else if(Object.keys(fileByPath).length)openFile(Object.keys(fileByPath)[0]);$("#workspace").classList.toggle("collapsed-files",!!state.collapsedFiles);$("#workspace").classList.toggle("collapsed-editor",!!state.collapsedEditor);$("#workspace").classList.toggle("collapsed-output",!!state.collapsedOutput);$("#collapseOutput").textContent=state.collapsedOutput?"⌃":"⌄";$("#restoreFiles").classList.toggle("hidden",!state.collapsedFiles);$("#restoreEditor").classList.toggle("hidden",!state.collapsedEditor);$("#workspace").classList.toggle("max-editor",!!state.maxEditor);$("#workspace").classList.toggle("max-output",!!state.maxOutput);$("#workspace").classList.toggle("max-files",!!state.maxFiles);if(state.explorerWidth)$("#filesPanel").style.width=state.explorerWidth;if(state.outputHeight)$("#outputPanel").style.height=state.outputHeight;setPanel(state.outputMode||"preview");renderTabs();renderTree()}

let highlightFrame = 0;
let wrapMeasure = null;

function updateVisualLineNumbers(code) {
  const editor = $("#codeEditor");
  const numbers = $("#lineNumbers");
  const lines = code.split("\n");

  // Avoid expensive layout measurements for unusually large files.
  if (code.length > 30000 || lines.length > 4000) {
    numbers.textContent = lines.map((_, i) => i + 1).join("\n");
    return;
  }

  const cs = getComputedStyle(editor);
  const lineHeight = parseFloat(cs.lineHeight) || 18;
  const paddingLeft = parseFloat(cs.paddingLeft) || 0;
  const paddingRight = parseFloat(cs.paddingRight) || 0;
  const width = Math.max(
    1,
    editor.clientWidth - paddingLeft - paddingRight
  );

  if (width < 20) {
    numbers.textContent = lines.map((_, i) => i + 1).join("\n");
    return;
  }

  if (!wrapMeasure) {
    wrapMeasure = document.createElement("div");
    wrapMeasure.style.position = "fixed";
    wrapMeasure.style.left = "-100000px";
    wrapMeasure.style.top = "0";
    wrapMeasure.style.visibility = "hidden";
    wrapMeasure.style.pointerEvents = "none";
    wrapMeasure.style.contain = "layout style";
    document.body.appendChild(wrapMeasure);
  }

  wrapMeasure.replaceChildren();
  wrapMeasure.style.width = width + "px";
  wrapMeasure.style.fontFamily = cs.fontFamily;
  wrapMeasure.style.fontSize = cs.fontSize;
  wrapMeasure.style.fontWeight = cs.fontWeight;
  wrapMeasure.style.fontStyle = cs.fontStyle;
  wrapMeasure.style.letterSpacing = cs.letterSpacing;
  wrapMeasure.style.lineHeight = cs.lineHeight;
  wrapMeasure.style.tabSize = cs.tabSize;
  wrapMeasure.style.whiteSpace = "pre-wrap";
  wrapMeasure.style.overflowWrap = "anywhere";
  wrapMeasure.style.wordBreak = "normal";

  const visualNumbers = [];

  lines.forEach((line, index) => {
    const row = document.createElement("div");
    row.style.whiteSpace = "pre-wrap";
    row.style.overflowWrap = "anywhere";
    row.style.wordBreak = "normal";
    row.style.lineHeight = cs.lineHeight;
    row.style.minHeight = lineHeight + "px";
    row.style.fontFamily = cs.fontFamily;
    row.style.fontSize = cs.fontSize;
    row.style.fontWeight = cs.fontWeight;
    row.style.fontStyle = cs.fontStyle;
    row.style.letterSpacing = cs.letterSpacing;
    row.style.tabSize = cs.tabSize;
    row.textContent = line;

    wrapMeasure.appendChild(row);

    const height = row.getBoundingClientRect().height;
    const visualRows = Math.max(
      1,
      Math.round(height / lineHeight)
    );

    visualNumbers.push(String(index + 1));

    for (let i = 1; i < visualRows; i++) {
      visualNumbers.push("");
    }
  });

  numbers.textContent = visualNumbers.join("\n");
}

function updateEditor() {
  const code = $("#codeEditor").value;
  const lines = code.split("\n").length;

  $("#lineCount").textContent =
    lines + " " + (lines === 1 ? "line" : "lines");

  updateVisualLineNumbers(code);
  scheduleHighlight();
  updateCursor();
}

function scheduleHighlight() {
  if (highlightFrame) return;

  highlightFrame = requestAnimationFrame(() => {
    highlightFrame = 0;
    highlight();
  });
}

function highlight() {
  const code = $("#codeEditor").value;
  const layer = $("#highlightLayer");

  if (code.length > 30000) {
    layer.textContent = code + "\n";
    syncEditorScroll();
    return;
  }

  const ext = extension(activePath);
  let escaped = safeText(code);

  // Show subtle guides inside leading indentation.
  escaped = escaped.replace(
    /(^[ \t]+)/gm,
    '<span class="indent-guide">$1</span>'
  );

  if (["html", "htm"].includes(ext)) {
    escaped = escaped
      .replace(
        /(&lt;\/?[\w:-]+)([\s\S]*?)(&gt;)/g,
        '<span class="tok-tag">$1</span>$2<span class="tok-tag">$3</span>'
      )
      .replace(
        /([\w:-]+)(=)(&quot;.*?&quot;)/g,
        '<span class="tok-attr">$1</span>$2<span class="tok-string">$3</span>'
      );
  } else if (ext === "css") {
    escaped = escaped
      .replace(
        /([.#]?[a-zA-Z][\w-]*)(\s*\{)/g,
        '<span class="tok-tag">$1</span>$2'
      )
      .replace(
        /([\w-]+)(\s*:)/g,
        '<span class="tok-attr">$1</span>$2'
      )
      .replace(
        /(&quot;.*?&quot;|#[0-9a-fA-F]{3,8})/g,
        '<span class="tok-string">$1</span>'
      );
  } else if (["js", "mjs", "json"].includes(ext)) {
    escaped = escaped
      .replace(
        /(&quot;.*?&quot;|&#39;.*?&#39;|`[^`]*`)/g,
        '<span class="tok-string">$1</span>'
      )
      .replace(
        /\b(const|let|var|function|return|if|else|new|class|async|await|true|false|null|document|window)\b/g,
        '<span class="tok-key">$1</span>'
      )
      .replace(
        /\b(\d+)\b/g,
        '<span class="tok-number">$1</span>'
      );
  }

  escaped = escaped.replace(
    /(\/\/.*)$/gm,
    '<span class="tok-comment">$1</span>'
  );

  layer.innerHTML = escaped + "\n";
  syncEditorScroll();
}

function syncEditorScroll() {
  const editor = $("#codeEditor");
  const layer = $("#highlightLayer");

  layer.scrollTop = editor.scrollTop;
  layer.scrollLeft = editor.scrollLeft;
  $("#lineNumbers").scrollTop = editor.scrollTop;

  if (tabs[activePath]) {
    tabs[activePath].scrollTop = editor.scrollTop;
    tabs[activePath].scrollLeft = editor.scrollLeft;
  }
}

// Recalculate visual line numbers when the editor changes size.
if (window.ResizeObserver) {
  const editorObserver = new ResizeObserver(() => {
    updateEditor();
  });

  editorObserver.observe($("#codeEditor").parentElement);
}

function updateCursor(){const e=$("#codeEditor"),before=e.value.slice(0,e.selectionStart),line=before.split("\n").length,col=before.length-before.lastIndexOf("\n");$("#cursorPosition").textContent=`Ln ${line}, Col ${col}`;if(tabs[activePath])tabs[activePath].cursor=e.selectionStart}
function markDirty(){if(!activePath)return;const wasDirty=tabs[activePath].dirty;tabs[activePath].content=$("#codeEditor").value;tabs[activePath].dirty=true;$("#saveStatus").textContent="UNSAVED";$("#saveBtn").disabled=false;if(!wasDirty)renderTabs();updateEditor();clearTimeout(saveTimer);const changedPath=activePath;saveTimer=setTimeout(()=>saveOne(changedPath),850)}
function saveOne(path){if(!tabs[path]||!fileByPath[path])return;const ok=callNative("writeFile",fileByPath[path],tabs[path].content);if(ok){tabs[path].dirty=false;if(path===activePath){$("#saveStatus").textContent="SAVED";$("#saveBtn").disabled=!Object.values(tabs).some(t=>t.dirty)}renderTabs();if(!buildingPreview&&outputMode==="preview"&&fileByPath["index.html"])buildPreview(true)}else toast("Could not save "+path)}
function saveAll(){if(activePath&&tabs[activePath])tabs[activePath].content=$("#codeEditor").value;Object.keys(tabs).forEach(saveOne);toast("Changes saved to device")}
$("#codeEditor").addEventListener("input",markDirty);
$("#codeEditor").addEventListener("scroll",syncEditorScroll,{passive:true});
$("#codeEditor").addEventListener("click",updateCursor);$("#codeEditor").addEventListener("keyup",updateCursor);$("#codeEditor").addEventListener("select",updateCursor);$("#codeEditor").addEventListener("touchend",updateCursor);
$("#codeEditor").addEventListener("keydown",e=>{if(e.key==="Tab"){e.preventDefault();const el=e.target,start=el.selectionStart,end=el.selectionEnd;if(start!==end){const value=el.value;const lineStart=value.lastIndexOf("\n",start-1)+1;const selected=value.slice(lineStart,end).split("\n");const replacement=selected.map(line=>"  "+line).join("\n");el.setRangeText(replacement,lineStart,end,"select");el.setSelectionRange(lineStart,end+selected.length*2)}else{el.setRangeText("  ",start,end,"end")}markDirty()}if(e.key==="Enter"){const el=e.target,pos=el.selectionStart,line=el.value.slice(0,pos).split("\n").pop(),indent=(line.match(/^\s*/)||[""])[0];if(indent){e.preventDefault();el.setRangeText("\n"+indent,pos,el.selectionEnd,"end");markDirty()}}});
function createFile(targetDir=selectedDir){if(targetDir&&!dirByPath[targetDir]){toast("Selected folder is no longer available. Choose it again.");selectedDir="";renderTree();return}const parent=targetDir?dirByPath[targetDir]:projectUri;modal(`<span class="eyebrow">NEW FILE</span><h2>Create a file</h2><p>Location: ${safeText(targetDir||"Project root")}</p><label>FILE NAME</label><input id="newItemName" placeholder="example.html"><div class="modal-actions"><button class="btn-secondary" id="cancelNew">Cancel</button><button class="btn-primary" id="confirmNew">Create file</button></div>`);$("#cancelNew").onclick=closeModal;$("#confirmNew").onclick=()=>{const name=$("#newItemName").value.trim();if(!name||name==="."||name===".."||/[\\/]/.test(name)){toast("Enter a valid file name");return}const siblings=entries.filter(x=>(x.path.includes("/")?x.path.slice(0,x.path.lastIndexOf("/")):"")===targetDir).map(x=>x.name);const finalName=uniqueName(name,siblings);const uri=callNative("createFile",parent,finalName,mimeFor(finalName));if(!uri){toast("Could not create file");return}closeModal();refreshTree();setTimeout(()=>openFile(targetDir?targetDir+"/"+finalName:finalName),100)}}
function createFolder(targetDir=selectedDir){if(targetDir&&!dirByPath[targetDir]){toast("Selected folder is no longer available. Choose it again.");selectedDir="";renderTree();return}const parent=targetDir?dirByPath[targetDir]:projectUri;modal(`<span class="eyebrow">NEW FOLDER</span><h2>Create a folder</h2><p>Location: ${safeText(targetDir||"Project root")}</p><label>FOLDER NAME</label><input id="newItemName" placeholder="assets"><div class="modal-actions"><button class="btn-secondary" id="cancelNew">Cancel</button><button class="btn-primary" id="confirmNew">Create folder</button></div>`);$("#cancelNew").onclick=closeModal;$("#confirmNew").onclick=()=>{const name=$("#newItemName").value.trim();if(!name||name.includes("/")){toast("Enter a valid folder name");return}const siblings=entries.filter(x=>(x.path.includes("/")?x.path.slice(0,x.path.lastIndexOf("/")):"")===targetDir).map(x=>x.name);const finalName=uniqueName(name,siblings);const uri=callNative("createFolder",parent,finalName);if(!uri){toast("Could not create folder");return}closeModal();refreshTree();toast("Folder created")}}
function resolvePath(from,rel){rel=String(rel||"").trim();if(/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(rel))return rel;rel=rel.split(/[?#]/,1)[0];const base=rel.startsWith("/")?"":(from.includes("/")?from.slice(0,from.lastIndexOf("/")+1):"");const parts=(base+rel.replace(/^\/+/,"")).split("/");const out=[];for(const p of parts){if(!p||p===".")continue;if(p==="..")out.pop();else out.push(p)}return out.join("/")}
function buildPreview(silent=false){
  const entry=(activePath&&/\.html?$/i.test(activePath)&&fileByPath[activePath])?activePath:"index.html";
  if(!fileByPath[entry]){if(!silent)toast("Open an HTML file or add a root index.html");return}
  buildingPreview=true;
  saveAllQuiet();
  let html=callNative("readFile",fileByPath[entry]);
  const missing=[];
  const localPath=rel=>resolvePath(entry,String(rel||""));
  const isExternal=path=>/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(path);
  const assetData=(path)=>{
    const encoded=callNative("readFileBase64",fileByPath[path]);
    if(!encoded)return "";
    const ext=extension(path);
    const mime=({png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",gif:"image/gif",webp:"image/webp",svg:"image/svg+xml",avif:"image/avif",woff:"font/woff",woff2:"font/woff2",ttf:"font/ttf",otf:"font/otf"})[ext]||"application/octet-stream";
    return `data:${mime};base64,${encoded}`;
  };
  // Resolve CSS files from the selected HTML file and embed them so srcdoc does not
  // depend on a file:// base URL (which SAF project files do not have).
  html=html.replace(/<link\b([^>]*?)href\s*=\s*(["'])(.*?)\2([^>]*)>/gi,(all,before,q,href,after)=>{
    if(!/\brel\s*=\s*(["'][^"']*stylesheet[^"']*["']|[^\s>]*stylesheet[^\s>]*)/i.test(all))return all;
    if(isExternal(href))return all;
    const path=localPath(href);
    if(!fileByPath[path]){missing.push(path);return all}
    let css=callNative("readFile",fileByPath[path]);
    css=css.replace(/url\(\s*(["']?)(.*?)\1\s*\)/gi,(match,quote,url)=>{
      if(isExternal(url))return match;
      const suffix=(String(url).match(/#.*$/)||[""])[0];const assetPath=resolvePath(path,String(url).split(/[?#]/,1)[0]);
      if(!fileByPath[assetPath]){missing.push(assetPath);return match}
      const data=assetData(assetPath);
      return data?`url("${data}${suffix}")`:match;
    });
    const media=(all.match(/\bmedia\s*=\s*(["'][^"']*["']|[^\s>]+)/i)||[])[1];
    return `<style${media?` media=${media}`:""}>${css.replace(/<\/style/gi,"<\\/style")}</style>`;
  });
  // Resolve local ES-module imports into data URLs. This keeps module loading inside
  // the isolated preview document without granting it access to the parent WebView.
  const moduleCache=new Map(),moduleStack=new Set();
  const toModuleDataUrl=path=>{
    if(moduleCache.has(path))return moduleCache.get(path);
    if(moduleStack.has(path)){missing.push("Circular module dependency: "+path);return ""}
    if(!fileByPath[path]){missing.push(path);return ""}
    moduleStack.add(path);
    let source=callNative("readFile",fileByPath[path]);
    source=source.replace(/((?:\bfrom\s*|\bimport\s*)["'])(\.{1,2}\/[^"']+)(["'])/g,(match,prefix,specifier,suffix)=>{
      const dependency=resolvePath(path,specifier);
      const url=toModuleDataUrl(dependency);
      return url?prefix+url+suffix:match;
    });
    moduleStack.delete(path);
    const url="data:text/javascript;base64,"+btoa(unescape(encodeURIComponent(source)));
    moduleCache.set(path,url);
    return url;
  };
  html=html.replace(/<script\b([^>]*?\btype\s*=\s*(["'])module\2[^>]*?)\bsrc\s*=\s*(["'])(.*?)\3([^>]*)>\s*<\/script\s*>/gi,(all,before,typeQuote,q,src,after)=>{
    if(isExternal(src))return all;
    const path=localPath(String(src).split(/[?#]/,1)[0]);
    if(!fileByPath[path]){missing.push(path);return ""}
    let content=callNative("readFile",fileByPath[path]);
    content=content.replace(/((?:\bfrom\s*|\bimport\s*)["'])(\.{1,2}\/[^"']+)(["'])/g,(match,prefix,specifier,suffix)=>{
      const url=toModuleDataUrl(resolvePath(path,specifier));
      return url?prefix+url+suffix:match;
    }).replace(/<\/script/gi,"<\\/script");
    const attrs=(before+" "+after).replace(/\bsrc\s*=\s*(["']).*?\1/i,"");
    return `<script ${attrs}>${content}</script>`;
  });
  // Resolve relative imports in inline module scripts against the HTML entry directory.
  html=html.replace(/(<script\b[^>]*\btype\s*=\s*(["'])module\2[^>]*>)([\s\S]*?)(<\/script\s*>)/gi,(all,open,q,source,close)=>{
    const resolved=source.replace(/((?:\bfrom\s*|\bimport\s*)["'])(\.{1,2}\/[^"']+)(["'])/g,(match,prefix,specifier,suffix)=>{
      const url=toModuleDataUrl(localPath(specifier));
      return url?prefix+url+suffix:match;
    });
    return open+resolved+close;
  });
  // Inline ordinary external scripts while retaining their attributes and execution order.
  html=html.replace(/<script\b([^>]*?)\bsrc\s*=\s*(["'])(.*?)\2([^>]*)>\s*<\/script\s*>/gi,(all,before,q,src,after)=>{
    if(isExternal(src))return all;
    const suffix=(String(src).match(/#.*$/)||[""])[0];const path=localPath(String(src).split(/[?#]/,1)[0]);
    if(!fileByPath[path]){missing.push(path);return ""}
    const content=callNative("readFile",fileByPath[path]).replace(/<\/script/gi,"<\\/script");
    const attrs=(before+" "+after).replace(/\bsrc\s*=\s*(["']).*?\1/i,"");
    return `<script ${attrs}>${content}</script>`;
  });
  // Embed common document assets. Relative paths are resolved from the HTML entry file.
  html=html.replace(/<(img|source|video|audio|input)\b([^>]*?)\b(src|poster)\s*=\s*(["'])(.*?)\4([^>]*)>/gi,(all,tag,before,attr,q,src,after)=>{
    if(isExternal(src))return all;
    const suffix=(String(src).match(/#.*$/)||[""])[0];const path=localPath(String(src).split(/[?#]/,1)[0]);
    if(!fileByPath[path]){missing.push(path);return all}
    const data=assetData(path);
    if(!data){missing.push(path);return all}
    return `<${tag}${before}${attr}="${data}${suffix}"${after}>`;
  });
  const bridge=`<script>(function(){const send=(type,args)=>parent.postMessage({forgePreview:true,type,args:Array.from(args).map(x=>{try{return typeof x==='object'?JSON.stringify(x):String(x)}catch(e){return String(e)}})},'*');['log','info','warn','error'].forEach(k=>{const old=console[k];console[k]=function(){send(k,arguments);old.apply(console,arguments)}});window.addEventListener('error',e=>send('error',[e.message+' ('+e.filename+':'+e.lineno+')']));window.addEventListener('unhandledrejection',e=>send('error',['Unhandled promise rejection',e.reason]));})();<\/script>`;
  if(/<head\b[^>]*>/i.test(html))html=html.replace(/<head\b([^>]*)>/i,`<head$1>${bridge}`);
  else if(/<html\b[^>]*>/i.test(html))html=html.replace(/<html\b([^>]*)>/i,`<html$1><head>${bridge}</head>`);
  else html=`<!doctype html><html><head>${bridge}</head><body>${html}</body></html>`;
  // Keep the generated document self-contained; unresolved relative assets are reported below.
  const frame=$("#previewFrame");
  frame.srcdoc=html;
  $("#consoleLog").innerHTML='<div class="console-empty">Preview started. Console output will appear here.</div>';
  missing.forEach(path=>{const row=document.createElement("div");row.className="console-line error";row.textContent="RESOURCE NOT FOUND  "+path;$("#consoleLog").appendChild(row)});
  buildingPreview=false;
  if(!silent){setPanel("preview");toast("Preview refreshed")}
}
function saveAllQuiet(){if(activePath&&tabs[activePath])tabs[activePath].content=$("#codeEditor").value;Object.keys(tabs).forEach(path=>{if(tabs[path].dirty)saveOne(path)})}
window.addEventListener("message",e=>{if(!e.data?.forgePreview)return;const log=$("#consoleLog");if(log.querySelector(".console-empty"))log.innerHTML="";const row=document.createElement("div");row.className="console-line "+(e.data.type==="error"?"error":"");row.textContent=e.data.type.toUpperCase()+"  "+e.data.args.join(" ");log.appendChild(row)});
function setPanel(name){outputMode=name;document.querySelectorAll(".output-tab").forEach(b=>b.classList.toggle("active",b.dataset.panel===name));["preview","terminal","console"].forEach(n=>$("#"+n+"Content").classList.toggle("hidden",n!==name));persistUiState()}
document.querySelectorAll(".output-tab").forEach(b=>b.onclick=()=>setPanel(b.dataset.panel));
$("#saveBtn").onclick=saveAll;$("#runBtn").onclick=buildPreview;$("#newFileBtn").onclick=()=>createFile("");$("#newFolderBtn").onclick=()=>createFolder("");$("#refreshFiles").onclick=refreshTree;
function leaveProject(){saveAllQuiet();callNative("forgetProject");project=null;projectUri="";projectName="";selectedDir="";entries=[];fileByPath={};dirByPath={"":""};tabs={};activePath="";$("#drawerProjectName").textContent="Welcome Workspace";$("#drawerProjectPath").textContent="No project open";closeModal();showScreen("welcome");renderRecentProjects()}
$("#projectMenu").onclick=()=>{modal(`<span class="eyebrow">PROJECT</span><h2>${safeText(projectName)}</h2><p>Project files are stored in the selected folder on your device.</p><div class="item-action-list"><button class="menu-action" id="closeProject">Close project</button><button class="menu-action danger" id="deleteProject">Delete project from device…</button></div>`);$("#closeProject").onclick=leaveProject;$("#deleteProject").onclick=()=>{modal(`<span class="eyebrow">DELETE PROJECT</span><h2>Delete ${safeText(projectName)}?</h2><p>This permanently deletes the project folder and its contents from phone storage. This cannot be undone.</p><div class="modal-actions"><button class="btn-secondary" id="cancelProjectDelete">Cancel</button><button class="btn-primary" id="confirmProjectDelete">Delete project</button></div>`);$("#cancelProjectDelete").onclick=()=>{$("#projectMenu").click()};$("#confirmProjectDelete").onclick=()=>{if(callNative("deleteTree",projectUri)){callNative("removeRecentProject",projectUri);project=null;projectUri="";projectName="";selectedDir="";closeModal();showScreen("welcome");renderRecentProjects();$("#drawerProjectName").textContent="Welcome Workspace";$("#drawerProjectPath").textContent="No project open";toast("Project deleted from device")}else toast("Could not delete project folder")}}};
function openDrawer(){$("#drawer").classList.add("open");$("#drawerShade").classList.remove("hidden")}
function closeDrawer(){$("#drawer").classList.remove("open");$("#drawerShade").classList.add("hidden")}
$("#navOpen").onclick=openDrawer;$("#navClose").onclick=closeDrawer;$("#drawerShade").onclick=closeDrawer;
document.querySelectorAll("[data-nav]").forEach(b=>b.onclick=()=>{
  const n=b.dataset.nav;closeDrawer();
  if(n==="projects"){saveAllQuiet();showScreen("welcome")}
  else if(n==="editor"){if(project){showScreen("workspace");$("#workspace").classList.remove("max-output","max-files","max-editor","collapsed-editor");}}
  else if(n==="preview"){if(project){showScreen("workspace");$("#workspace").classList.remove("max-editor","max-files","collapsed-output");setPanel("preview");buildPreview()}}
  else if(n==="terminal"||n==="console"){if(project){showScreen("workspace");$("#workspace").classList.remove("max-editor","max-files","collapsed-output");setPanel(n)}}
  else if(n==="explorer"){if(project){showScreen("workspace");$("#filesPanel").classList.remove("hidden");$("#workspace").classList.remove("collapsed-files","max-output","max-editor","max-files");renderTree()}}
  else if(n==="languages")showLanguages();
  else if(n==="packages")showFutureFeature("Packages","Package installation and dependency management are not included in this release.");
  else if(n==="version-control")showFutureFeature("Version Control","Git integration is planned for a later FORGE milestone. Project folders remain normal folders on your device.");
  else if(n==="about")showAbout();else if(n==="settings")showSettings();
});

function renderRecentProjects(){let recent=[];try{recent=JSON.parse(callNative("recentProjects")||"[]")}catch(e){console.warn(e)}const section=$("#recentSection"),list=$("#recentProjects");list.innerHTML="";section.hidden=!recent.length;$("#recentCount").textContent=recent.length+" PROJECT"+(recent.length===1?"":"S");for(const item of recent){const row=document.createElement("div");row.className="recent-item";const label=document.createElement("button");label.className="recent-open";const name=document.createElement("b");name.textContent=item.name||"Project";const sub=document.createElement("small");sub.textContent="Open from phone storage";label.append(name,sub);label.onclick=()=>{if(callNative("folderExists",item.uri)){setProject(item.uri,item.name||"Project")}else{toast("Project folder not found on this device")}};const remove=document.createElement("button");remove.className="recent-remove";remove.textContent="×";remove.title="Remove from recent projects";remove.onclick=()=>{callNative("removeRecentProject",item.uri);renderRecentProjects()};row.append(label,remove);list.appendChild(row)}}

function showAbout(){modal(`<span class="eyebrow">APPLICATION INFORMATION</span><h2>FORGE</h2><div class="modal-version">0.2.3</div><div class="modal-info"><b>FORGE Android</b><br>Version name: 0.2.3<br>Version code: 6<br>Platform: Android 10 and newer<br>Build: 6</div><p>Local-first development workspace. Some execution and debugging capabilities are planned for later releases.</p>`)}
function showLanguages(){modal(`<span class="eyebrow">DEVELOPMENT</span><h2>Languages &amp; Runtimes</h2><div class="modal-info"><b>Available editing and preview foundations</b><br>HTML · CSS · JavaScript<br><br><b>Later language milestones</b><br>TypeScript, TSX/React, Python, PHP and SQL require additional language tooling or runtimes. They are not presented as executable in this release.</div>`)}
function showFutureFeature(title,message){modal(`<span class="eyebrow">DEVELOPMENT</span><h2>${safeText(title)}</h2><div class="modal-info">${safeText(message)}</div>`)}
function showSettings(){modal(`<span class="eyebrow">APPLICATION</span><h2>Settings</h2><div class="modal-info">Workspace files are stored in folders you select on your device. The last project reference and interface preferences are kept by FORGE. Android may require you to select a folder again after reinstalling the app.</div>`)}
$("#aboutLink").onclick=showAbout;
$("#createProjectBtn").onclick=pickNew;$("#openProjectBtn").onclick=pickOpen;
document.querySelectorAll("[data-starter]").forEach(b=>b.onclick=()=>chooseStarter(b.dataset.starter));
function toggleClass(c){$("#workspace").classList.toggle(c)}
$("#collapseFiles").onclick=()=>{$("#workspace").classList.add("collapsed-files");$("#restoreFiles").classList.remove("hidden");persistUiState()};
$("#restoreFiles").onclick=()=>{$("#workspace").classList.remove("collapsed-files","max-files");$("#restoreFiles").classList.add("hidden");persistUiState()};
$("#collapseEditor").onclick=()=>{$("#workspace").classList.add("collapsed-editor");$("#restoreEditor").classList.remove("hidden");persistUiState()};
$("#restoreEditor").onclick=()=>{$("#workspace").classList.remove("collapsed-editor","max-editor");$("#restoreEditor").classList.add("hidden");persistUiState()};
$("#maximizeFiles").onclick=()=>{$("#workspace").classList.toggle("max-files");$("#workspace").classList.remove("max-editor","max-output","collapsed-editor","collapsed-files");$("#restoreFiles").classList.add("hidden");$("#restoreEditor").classList.add("hidden");persistUiState()};
$("#collapseOutput").onclick=()=>{$("#workspace").classList.toggle("collapsed-output");$("#collapseOutput").textContent=$("#workspace").classList.contains("collapsed-output")?"⌃":"⌄";persistUiState()};
$("#outputHead").onclick=e=>{if($("#workspace").classList.contains("collapsed-output")&&!e.target.closest("button")){$("#workspace").classList.remove("collapsed-output");$("#collapseOutput").textContent="⌄";persistUiState()}};
$("#maximizeEditor").onclick=()=>{$("#workspace").classList.toggle("max-editor");$("#workspace").classList.remove("max-output","max-files","collapsed-files","collapsed-editor");$("#restoreFiles").classList.add("hidden");$("#restoreEditor").classList.add("hidden");persistUiState()};
$("#maximizeOutput").onclick=()=>{$("#workspace").classList.toggle("max-output");$("#workspace").classList.remove("max-editor","max-files","collapsed-output");$("#collapseOutput").textContent="⌄";$("#restoreFiles").classList.add("hidden");$("#restoreEditor").classList.add("hidden");persistUiState()};
function dragResize(el, move, axis = "y") {
  let start = 0;
  let activePointer = null;

  const getPosition = ev =>
    axis === "x" ? ev.clientX : ev.clientY;

  const cleanup = () => {
    document.removeEventListener("pointermove", onMove);
    document.removeEventListener("pointerup", onUp);
    document.removeEventListener("pointercancel", onUp);
    activePointer = null;
    persistUiState();
  };

  const onMove = ev => {
    if (activePointer === null || ev.pointerId !== activePointer) return;
    ev.preventDefault();
    const pos = getPosition(ev);
    move(pos - start);
    start = pos;
  };

  const onUp = ev => {
    if (activePointer === null || ev.pointerId !== activePointer) return;
    cleanup();
  };

  const down = ev => {
    if (activePointer !== null) return;
    if (ev.pointerType === "mouse" && ev.button !== 0) return;

    ev.preventDefault();
    activePointer = ev.pointerId;
    start = getPosition(ev);

    try {
      el.setPointerCapture(ev.pointerId);
    } catch (_) {}

    document.addEventListener("pointermove", onMove, { passive: false });
    document.addEventListener("pointerup", onUp);
    document.addEventListener("pointercancel", onUp);
  };

  el.addEventListener("pointerdown", down, { passive: false });
}
dragResize($("#verticalResize"),dy=>{const out=$("#outputPanel");const workspace=$("#workspace");const max=Math.max(105,workspace.clientHeight-90-$("#verticalResize").offsetHeight);const h=Math.max(105,Math.min(max,out.offsetHeight-dy));out.style.height=h+"px";out.style.maxHeight="none";});
dragResize($("#explorerResize"),dx=>{if($("#workspace").classList.contains("collapsed-files"))return;const panel=$("#filesPanel"),w=Math.max(90,Math.min(280,panel.offsetWidth+dx));panel.style.width=w+"px"},"x");
window.saveBeforePause=()=>{saveAllQuiet();persistUiState()};
window.handleForgeBack=()=>{if(!$("#modalShade").classList.contains("hidden")){closeModal();return}if($("#drawer").classList.contains("open")){closeDrawer();return}saveAllQuiet();callNative("exitApp",)};

function syncKeyboardLayout(){const vv=window.visualViewport;const keyboardOpen=!!(vv&&window.innerHeight-vv.height>150);document.body.classList.toggle("keyboard-open",keyboardOpen);if(keyboardOpen){document.body.dataset.forgeKeyboard="1"}else{delete document.body.dataset.forgeKeyboard}}
if(window.visualViewport){window.visualViewport.addEventListener("resize",syncKeyboardLayout);window.visualViewport.addEventListener("scroll",syncKeyboardLayout)}window.addEventListener("resize",syncKeyboardLayout);
function init(){syncKeyboardLayout();showScreen("welcome");renderRecentProjects();try{const last=JSON.parse(callNative("lastProject",));if(last?.uri){if(callNative("folderExists",last.uri)){setProject(last.uri,last.name||"Project")}else projectMissing()}}catch(e){console.warn(e)}}
window.onNativeReady=token=>{bridgeToken=token;init()};
