const starterFiles = {
  "index.html": `<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>My first FORGE project</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <main class="card">
    <span class="tag">BUILT WITH FORGE</span>
    <h1>Hello, builder.</h1>
    <p>Your first project is running inside the FORGE workspace.</p>
    <button id="hello">Test interaction</button>
    <p id="result" class="result">Waiting for input…</p>
  </main>
  <script src="app.js"><\/script>
</body>
</html>`,
  "styles.css": `* { box-sizing: border-box; }
body {
  margin: 0; min-height: 100vh; display: grid; place-items: center;
  padding: 24px; background: #edf3fb; font-family: system-ui, sans-serif;
  color: #17243a;
}
.card {
  width: min(100%, 440px); padding: 30px; border-radius: 22px;
  background: white; box-shadow: 0 18px 55px #1c35501a;
}
.tag { color: #2476e8; font-size: 11px; font-weight: 800; letter-spacing: 2px; }
h1 { font-size: 32px; margin: 18px 0 10px; }
p { line-height: 1.6; color: #5e6d80; }
button { border: 0; border-radius: 9px; padding: 12px 17px; background: #2476e8; color: white; font-weight: 700; }
.result { font-size: 13px; }`,
  "app.js": `const button = document.querySelector("#hello");
const result = document.querySelector("#result");

button.addEventListener("click", () => {
  result.textContent = "It works. Your JavaScript is running!";
});`
};

let files = {...starterFiles};
let activeFile = "index.html";
let dirty = false;

const editor = document.querySelector("#codeEditor");
const fileList = document.querySelector("#fileList");
const activeTab = document.querySelector("#activeTab");
const dirtyMark = document.querySelector("#dirtyMark");
const lineCount = document.querySelector("#lineCount");
const languageLabel = document.querySelector("#languageLabel");
const toast = document.querySelector("#toast");

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 1800);
}
function setDirty(value) {
  dirty = value;
  dirtyMark.style.display = value ? "block" : "none";
}
function languageFor(name) {
  return name.endsWith(".html") ? "HTML" : name.endsWith(".css") ? "CSS" : "JAVASCRIPT";
}
function renderFileList() {
  fileList.innerHTML = "";
  Object.keys(files).forEach(name => {
    const button = document.createElement("button");
    button.className = "file" + (name === activeFile ? " active" : "");
    const ext = name.endsWith(".html") ? "H" : name.endsWith(".css") ? "C" : "J";
    const cls = name.endsWith(".html") ? "html" : name.endsWith(".css") ? "css" : "js";
    button.innerHTML = `<b class="file-icon ${cls}">${ext}</b>${name}`;
    button.addEventListener("click", () => openFile(name));
    fileList.appendChild(button);
  });
}
function openFile(name) {
  if (dirty) files[activeFile] = editor.value;
  activeFile = name;
  editor.value = files[name];
  activeTab.innerHTML = `${name} <span>×</span>`;
  languageLabel.textContent = languageFor(name);
  setDirty(false);
  updateLineCount();
  renderFileList();
}
function updateLineCount() {
  const count = editor.value.split("\n").length;
  lineCount.textContent = `${count} ${count === 1 ? "line" : "lines"}`;
}
function saveProject() {
  files[activeFile] = editor.value;
  try {
    localStorage.setItem("forge-project-v1", JSON.stringify(files));
    setDirty(false);
    showToast("Project saved on this device");
  } catch (error) {
    showToast("Could not save project storage");
  }
}
function buildPreview() {
  files[activeFile] = editor.value;
  const html = files["index.html"] || "";
  const css = files["styles.css"] || "";
  const js = files["app.js"] || "";
  const combined = html
    .replace(/<link[^>]*href=["']styles\.css["'][^>]*>/i, `<style>${css.replace(/<\/style/gi, "<\\/style")}</style>`)
    .replace(/<script[^>]*src=["']app\.js["'][^>]*><\/script>/i, `<script>${js.replace(/<\/script/gi, "<\\/script")}<\/script>`);
  document.querySelector("#previewFrame").srcdoc = combined;
  showToast("Preview refreshed");
}
editor.addEventListener("input", () => { setDirty(true); updateLineCount(); });
document.querySelector("#saveBtn").addEventListener("click", saveProject);
document.querySelector("#runBtn").addEventListener("click", buildPreview);
document.querySelectorAll(".output-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".output-tab").forEach(item => item.classList.toggle("active", item === tab));
    ["preview", "terminal", "console"].forEach(name => {
      document.querySelector(`#${name}Content`).classList.toggle("hidden", name !== tab.dataset.panel);
    });
  });
});
document.querySelector("#newFileBtn").addEventListener("click", () => {
  const name = prompt("New file name (example: notes.txt)");
  if (!name) return;
  if (!/^[\w.-]+\.[a-zA-Z0-9]+$/.test(name) || files[name]) {
    showToast("Use a valid, unused filename");
    return;
  }
  files[name] = "";
  openFile(name);
  showToast("File created");
});
document.querySelector("#projectMenu").addEventListener("click", () => {
  showToast("Project options are coming in a later build");
});
try {
  const saved = localStorage.getItem("forge-project-v1");
  if (saved) files = {...starterFiles, ...JSON.parse(saved)};
} catch (_) {}
renderFileList();
openFile("index.html");
buildPreview();
