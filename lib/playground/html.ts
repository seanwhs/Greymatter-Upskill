/**
 * Playground document generators — faithful port of legacy core/playground.py.
 * Each generator returns a self-contained HTML document rendered inside a
 * sandboxed iframe (srcdoc, sandbox="allow-scripts"). No secrets, no app scope.
 *
 * Ports kept 1:1 from the Streamlit build:
 *  - Python: Pyodide with numpy/pandas/matplotlib/scikit-learn from jsDelivr,
 *    stdout + traceback (limit −6) separated, matplotlib figures as base64 PNGs,
 *    micropip extras, tab-to-space, Ctrl/⌘+Enter to run.
 *  - Web: three panes, auto-run (700 ms debounce), srcdoc compose that injects
 *    CSS/JS into full documents or wraps bare fragments, console shim via
 *    postMessage (max 60 lines).
 *  - NN: hand-written backprop (tanh/ReLU/sigmoid), 4 datasets, decision-map
 *    and loss canvases, rAF training loop.
 *
 * v1 updates: Pyodide pinned to 314.0.8 (Python 3.14, lock file verified);
 * islands announce successful runs via postMessage {t:"gm-run"} so the legacy
 * "play_runs" counter (never wired in the Streamlit app) finally powers the
 * Hello, World badge.
 */

export const PYODIDE_VERSION = "314.0.8";
export const PYODIDE_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/pyodide.js`;
export const DATA_STACK = ["numpy", "pandas", "matplotlib", "scikit-learn"] as const;

/** Legacy rule: python-lite sources using the data stack get boosted. */
export function resolveLang(lang: string, source: string): string {
  if (
    lang === "python" &&
    /sklearn|pandas|numpy|matplotlib/.test(source)
  ) {
    return "python-data";
  }
  return lang;
}

const BASE_CSS = `
*{box-sizing:border-box} body{margin:0;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;background:#0e1117;color:#e6e9f0}
.toolbar{display:flex;gap:8px;align-items:center;padding:8px 10px;background:#161b26;border-bottom:1px solid #2a3245;border-radius:10px 10px 0 0}
button{background:#8b7cf6;color:#fff;border:none;border-radius:8px;padding:7px 16px;font-weight:700;cursor:pointer;font-size:13px}
button:hover{background:#7768e0} button:disabled{opacity:.5;cursor:wait}
button.ghost{background:#1d2436;color:#c3cbdf;border:1px solid #2a3245}
select,input{background:#0e1117;color:#e6e9f0;border:1px solid #2a3245;border-radius:8px;padding:6px 8px;font-size:12px}
.status{margin-left:auto;font-size:12px;color:#9aa3bd}
textarea{width:100%;background:#0e1117;color:#e6e9f0;border:1px solid #2a3245;border-radius:0 0 10px 10px;
 padding:10px;font-size:13px;line-height:1.5;resize:vertical;outline:none}
textarea:focus{border-color:#8b7cf6}
.output{background:#0a0d13;border:1px solid #2a3245;border-radius:10px;margin-top:10px;padding:10px;
 overflow:auto;white-space:pre-wrap;font-size:13px;line-height:1.5;min-height:44px}
.output .err{color:#f87171}.output img{max-width:100%;border-radius:8px;margin:6px 0;display:block;background:#fff}
.hint{color:#9aa3bd;font-size:11.5px;margin-top:6px}
.label{font-size:11px;color:#9aa3bd;text-transform:uppercase;letter-spacing:.12em;margin:8px 0 0 2px}
`;

function jsonBlock(data: unknown): string {
  // Escape every "<" as a JSON unicode escape: safe inside <script>, and parses back unchanged.
  const payload = JSON.stringify(data).replace(/</g, "\\u003c");
  return '<script id="initial" type="application/json">' + payload + "</script>";
}

/** Shared boot JS: parse embedded JSON, wire tab-to-space and Ctrl/⌘+Enter. */
const BOOT_AND_READ = `
const INITIAL = JSON.parse(document.getElementById('initial').textContent);
document.querySelectorAll('textarea').forEach(t => {
  t.addEventListener('keydown', e => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const s = t.selectionStart, epos = t.selectionEnd;
      t.value = t.value.slice(0, s) + '    ' + t.value.slice(epos);
      t.selectionStart = t.selectionEnd = s + 4;
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); window.run(); }
  });
});
`;

function escapeForHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
}

// ---------- Python (Pyodide) ----------

const PY_RUNNER = `
import sys, io, traceback, base64, json
_ns = {"__name__": "__main__"}
def _gm_run(src):
    buf = io.StringIO()
    old = sys.stdout
    sys.stdout = buf
    err = None
    try:
        exec(compile(src, "playground", "exec"), _ns)
    except Exception:
        err = traceback.format_exc(limit=-6)
    finally:
        sys.stdout = old
    figs = []
    try:
        import matplotlib.pyplot as plt
        for n in plt.get_fignums():
            bio = io.BytesIO()
            plt.figure(n).savefig(bio, format="png", dpi=110, bbox_inches="tight")
            figs.append(base64.b64encode(bio.getvalue()).decode())
        plt.close("all")
    except Exception:
        pass
    return json.dumps({"out": buf.getvalue(), "err": err, "figs": figs})
`;

export function pyodideHtml(source: string, packages: readonly string[]): string {
  return `<!doctype html><html><head><meta charset="utf-8">${jsonBlock({ source, packages: [...packages] })}
<style>${BASE_CSS}</style></head><body>
<div class="toolbar">
  <button id="run">▶ Run</button>
  <button class="ghost" id="reset">⟲ Reset</button>
  <input id="extra" placeholder="micropip install (comma-separated)" style="width:220px">
  <span class="status" id="status">booting…</span>
</div>
<div class="label">Editor — Ctrl/⌘+Enter runs</div>
<textarea id="editor" rows="16" spellcheck="false"></textarea>
<div class="output" id="out">Output appears here.</div>
<script src="${PYODIDE_URL}"></script>
<script>
${BOOT_AND_READ}
const editor = document.getElementById('editor');
editor.value = INITIAL.source;
document.getElementById('out').style.height = '300px';
const status = document.getElementById('status');
let pyodide = null, ready = false;
async function boot() {
  try {
    status.textContent = 'loading python ${PYODIDE_VERSION}…';
    pyodide = await loadPyodide({ indexURL: "${PYODIDE_URL.replace("pyodide.js", "")}", packages: INITIAL.packages });
    await pyodide.loadPackage('micropip');
    pyodide.runPython(${JSON.stringify(PY_RUNNER)});
    ready = true;
    status.textContent = 'ready — python 3.14 in your browser' + (INITIAL.packages.length ? ' · ' + INITIAL.packages.join(', ') : '');
  } catch (e) { status.textContent = 'load failed: ' + e; }
}
boot();
const out = document.getElementById('out');
window.addEventListener('unhandledrejection', e => { out.textContent = 'Error: ' + e.reason; });
window.onerror = m => { out.textContent = 'Error: ' + m; };
function render(res) {
  let h = '';
  if (res.out) h += escapeHtml(res.out);
  for (const f of res.figs) h += '<img src="data:image/png;base64,' + f + '">';
  if (res.err) h += '<span class="err">' + escapeHtml(res.err) + '</span>';
  out.innerHTML = h || '<span style="color:#9aa3bd">(no output)</span>';
}
function escapeHtml(s) { return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;'); }
window.run = async function() {
  if (!ready) { status.textContent = 'still booting…'; return; }
  const btn = document.getElementById('run'); btn.disabled = true; status.textContent = 'running…';
  out.textContent = 'Running… the first run can take a while.';
  // Python blocks the page while it runs, so let the browser paint this message first.
  await new Promise(r => setTimeout(r, 50));
  try {
    const extra = document.getElementById('extra').value.trim();
    if (extra) {
      status.textContent = 'installing ' + extra + '…';
      await pyodide.runPythonAsync("import micropip; await micropip.install(" + JSON.stringify(extra.split(',').map(s=>s.trim())) + ")");
    }
    pyodide.globals.set('__gm_src', editor.value);
    const raw = await pyodide.runPythonAsync('_gm_run(__gm_src)');
    const res = JSON.parse(raw);
    render(res);
    if (!res.err) parent.postMessage({ t: "gm-run" }, "*");
    status.textContent = 'done';
  } catch (e) {
    out.innerHTML = '<span class="err">' + escapeHtml(String(e)) + '</span>';
    status.textContent = 'error';
  }
  btn.disabled = false;
};
document.getElementById('run').onclick = () => window.run();
document.getElementById('reset').onclick = () => { editor.value = INITIAL.source; out.innerHTML = 'Output appears here.'; };
</script></body></html>`;
}

// ---------- Web (HTML/CSS/JS) ----------

export function webHtml(html: string, css: string, js: string): string {
  return `<!doctype html><html><head><meta charset="utf-8">${jsonBlock({ html, css, js })}
<style>${BASE_CSS}
.panes{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}
@media(max-width:860px){.panes{grid-template-columns:1fr}}
textarea{height:170px}
#preview{width:100%;height:330px;border:1px solid #2a3245;border-radius:10px;background:#fff}
</style></head><body>
<div class="toolbar">
  <button id="run">▶ Run</button>
  <button class="ghost" id="reset">⟲ Reset</button>
  <label style="font-size:12px;color:#9aa3bd"><input type="checkbox" id="auto" checked> auto-run as you type</label>
  <span class="status" id="status">edit · run · break things</span>
</div>
<div class="panes">
  <div><div class="label">HTML</div><textarea id="ta-html" spellcheck="false"></textarea></div>
  <div><div class="label">CSS</div><textarea id="ta-css" spellcheck="false"></textarea></div>
  <div><div class="label">JavaScript</div><textarea id="ta-js" spellcheck="false"></textarea></div>
</div>
<div class="label">Preview</div>
<iframe id="preview" sandbox="allow-scripts"></iframe>
<div class="label">Console</div>
<div class="output" id="console" style="height:90px">console.log() output appears here.</div>
<script>
${BOOT_AND_READ}
const $ = id => document.getElementById(id);
$('ta-html').value = INITIAL.html; $('ta-css').value = INITIAL.css; $('ta-js').value = INITIAL.js;
const con = $('console');
let lines = [];
function log(kind, msg) {
  lines.push('<span style="color:' + (kind === 'err' ? '#f87171' : '#2dd4bf') + '">›</span> ' +
    String(msg).replace(/&/g,'&amp;').replace(/</g,'&lt;'));
  if (lines.length > 60) lines.shift();
  con.innerHTML = lines.join('<br>') || 'console.log() output appears here.';
}
function compose() {
  const shim = '<script>(function(){const _l=console.log,_e=console.error;console.log=function(...a){_l(...a);parent.postMessage({t:"log",m:a.map(x=>{try{return typeof x==="object"?JSON.stringify(x):String(x)}catch(e){return String(x)}}).join(" ")},"*")};console.error=function(...a){_e(...a);parent.postMessage({t:"err",m:a.map(String).join(" ")},"*")};window.onerror=function(m){parent.postMessage({t:"err",m:m},"*")};})();<\\/script>';
  const css = '<style>' + $('ta-css').value + '</style>';
  const tail = shim + '<script>' + $('ta-js').value + '<\\/script>';
  let h = $('ta-html').value;
  if (/<html[\\s>]/i.test(h)) {
    h = /<head[^>]*>/i.test(h)
      ? h.replace(/<head([^>]*)>/i, '<head$1>' + css)
      : h.replace(/<html([^>]*)>/i, '<html$1><head>' + css + '</head>');
    h = h.includes('</body>')
      ? h.replace(/<\\/body>/i, tail + '</body>')
      : h.replace(/<\\/html>/i, tail + '</body></html>');
  } else {
    h = '<!doctype html><html><head><meta charset="utf-8">' + css + '</head><body>' + h + tail + '</body></html>';
  }
  return h;
}
function run() {
  lines = []; log('log', '(running)');
  $('preview').srcdoc = compose();
  parent.postMessage({ t: "gm-run" }, "*");
}
window.addEventListener('message', e => { if (e.data && e.data.t) log(e.data.t, e.data.m); });
$('run').onclick = run;
$('reset').onclick = () => { $('ta-html').value = INITIAL.html; $('ta-css').value = INITIAL.css; $('ta-js').value = INITIAL.js; run(); };
let timer = null;
['ta-html','ta-css','ta-js'].forEach(id => $(id).addEventListener('input', () => {
  if (!$('auto').checked) return;
  clearTimeout(timer); timer = setTimeout(run, 700);
}));
run();
</script></body></html>`;
}

// ---------- Neural network (hand-written backprop) ----------

export function nnHtml(): string {
  return `<!doctype html><html><head><meta charset="utf-8">
<style>${BASE_CSS}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
canvas{background:#0a0d13;border:1px solid #2a3245;border-radius:10px;width:100%}
.readout{display:flex;gap:16px;font-size:12.5px;color:#c3cbdf;margin:8px 2px}
.readout b{color:#2dd4bf}
</style></head><body>
<div class="toolbar">
  <select id="ds"><option value="xor">XOR</option><option value="circles">Circles</option>
    <option value="moons">Two Moons</option><option value="spiral">Spiral</option></select>
  <label style="font-size:12px;color:#9aa3bd">hidden units <b id="huv" style="color:#2dd4bf">8</b></label>
  <input type="range" id="hu" min="2" max="16" value="8" style="width:110px">
  <select id="act"><option value="tanh">tanh</option><option value="relu">ReLU</option><option value="sigmoid">sigmoid</option></select>
  <select id="lr"><option>0.03</option><option selected>0.1</option><option>0.3</option><option>1.0</option></select>
  <button id="step">Step ▶</button><button id="auto">Run ⏵⏵</button>
  <button class="ghost" id="reset">⟲ Reset net</button>
  <span class="status" id="status">this network is written from scratch in JS — no library</span>
</div>
<div class="readout"><span>epoch <b id="ep">0</b></span><span>loss <b id="ls">–</b></span><span>accuracy <b id="ac">–</b></span></div>
<div class="grid"><canvas id="map" width="420" height="330"></canvas><canvas id="loss" width="420" height="330"></canvas></div>
<div class="hint">Left: decision surface (orange/purple) + data points. Right: binary cross-entropy per epoch. Watch the hidden layer warp space until the classes split apart.</div>
<script>
const $ = id => document.getElementById(id);
const map = $('map').getContext('2d'), lc = $('loss').getContext('2d');
let X=[], Y=[], W1=null,B1=null,W2=null,B2=null, hist=[], epoch=0, raf=null;
const rnd = () => Math.random()*2-1;
function makeData(kind) {
  X=[];Y=[]; const N=170;
  const push=(x,y,t)=>{X.push([x,y]);Y.push(t)};
  for(let i=0;i<N;i++){
    const a=Math.random()*Math.PI*2, r=Math.random();
    if(kind==='xor'){ const x=r*2-1, y=(Math.random()*2-1); push(x, y, x*y>0?1:0); }
    else if(kind==='circles'){ push((r<.5?r*0.45:0.75+r*0.45)*Math.cos(a),(r<.5?r*0.45:0.75+r*0.45)*Math.sin(a), r<.5?1:0); }
    else if(kind==='moons'){ const t=Math.PI*2*i/N; if(i%2===0)push(Math.cos(t)*0.8-0.3, Math.sin(t)*0.55-0.15,1); else push(0.3-Math.cos(t)*0.8, 0.15-Math.sin(t)*0.55+0.35,0); }
    else { push(r*Math.cos(a+r*3*Math.PI)*0.9, r*Math.sin(a+r*3*Math.PI)*0.9, (a+r*3*Math.PI>Math.PI?1:0)); }
  }
}
function initNet() {
  const h=+$('hu').value;
  W1=Array.from({length:h},()=>[rnd()*1.4,rnd()*1.4]); B1=Array(h).fill(0);
  W2=Array(h).fill(rnd()*1.4); B2=0; hist=[]; epoch=0;
}
const actf={tanh:[Math.tanh,x=>1-x*x],relu:[x=>Math.max(0,x),x=>x>0?1:0],sigmoid:[x=>1/(1+Math.exp(-x)),s=>s*(1-s)]};
function predict(x, y) {
  const [f]=actf[$('act').value]; let hid=[];
  for(let j=0;j<W1.length;j++) hid.push(f(W1[j][0]*x + W1[j][1]*y + B1[j]));
  let s=B2; for(let j=0;j<hid.length;j++) s+=W2[j]*hid[j];
  return 1/(1+Math.exp(-s));
}
function epochStep() {
  const rate=+$('lr').value, h=W1.length, [f,df]=actf[$('act').value];
  const gW1=Array.from({length:h},()=>[0,0]), gB1=Array(h).fill(0), gW2=Array(h).fill(0); let gB2=0, loss=0;
  for(let i=0;i<X.length;i++) {
    const hid=[]; for(let j=0;j<h;j++) hid.push(f(W1[j][0]*X[i][0]+W1[j][1]*X[i][1]+B1[j]));
    let s=B2; for(let j=0;j<h;j++) s+=W2[j]*hid[j];
    const p=1/(1+Math.exp(-s)), t=Y[i];
    loss += -(t*Math.log(p+1e-9)+(1-t)*Math.log(1-p+1e-9));
    const d3=p-t;
    gB2+=d3; for(let j=0;j<h;j++) gW2[j]+=d3*hid[j];
    for(let j=0;j<h;j++) {
      const d2=d3*W2[j]*df(hid[j]);
      gW1[j][0]+=d2*X[i][0]; gW1[j][1]+=d2*X[i][1]; gB1[j]+=d2;
    }
  }
  const n=X.length;
  for(let j=0;j<h;j++){ W2[j]-=rate*gW2[j]/n; B1[j]-=rate*gB1[j]/n;
    W1[j][0]-=rate*gW1[j][0]/n; W1[j][1]-=rate*gW1[j][1]/n; }
  B2-=rate*gB2/n; epoch++; hist.push(loss/n); if(hist.length>320)hist.shift();
}
function drawMap() {
  const w=map.canvas.width, hh=map.canvas.height, S=54;
  for(let gy=0;gy<S;gy++) for(let gx=0;gx<S;gx++) {
    const x=gx/(S-1)*2-1, y=-(gy/(S-1)*2-1);
    const p=predict(x,y);
    map.fillStyle='rgba(' + (p>0.5?'249,146,58':'129,90,246') + ',' + (Math.abs(p-0.5)*1.9+0.10) + ')';
    map.fillRect(gx*w/S, gy*hh/S, w/S+1, hh/S+1);
  }
  for(let i=0;i<X.length;i++) {
    map.beginPath(); map.arc((X[i][0]+1)/2*w, (1-(X[i][1]+1)/2)*hh, 4, 0, 7);
    map.fillStyle=Y[i]? '#ffb27a':'#a58cf7'; map.fill(); map.strokeStyle='#0a0d13'; map.stroke();
  }
}
function drawLoss() {
  lc.clearRect(0,0,lc.canvas.width,lc.canvas.height);
  lc.strokeStyle='#2a3245'; lc.strokeRect(0,0,lc.canvas.width,lc.canvas.height);
  if(hist.length<2) return;
  const mx=Math.max.apply(null,hist), mn=Math.min.apply(null,hist), N=hist.length;
  lc.beginPath();
  hist.forEach((v,i)=>{ const x=i/(N-1)*lc.canvas.width, y=lc.canvas.height-8-((v-mn)/Math.max(1e-6,mx-mn))*(lc.canvas.height-24);
    i?lc.lineTo(x,y):lc.moveTo(x,y); });
  lc.strokeStyle='#2dd4bf'; lc.lineWidth=2; lc.stroke(); lc.lineWidth=1;
}
function drawAll() {
  drawMap(); drawLoss();
  let ok=0; for(let i=0;i<X.length;i++) if((predict(X[i][0],X[i][1])>0.5)===(Y[i]===1)) ok++;
  $('ep').textContent=epoch; $('ls').textContent=(hist[hist.length-1]||0).toFixed(4);
  $('ac').textContent=(100*ok/X.length).toFixed(1)+'%';
}
function loop() { epochStep(); drawAll(); raf=requestAnimationFrame(loop); }
$('step').onclick=()=>{epochStep();drawAll();};
$('auto').onclick=()=>{ if(raf){cancelAnimationFrame(raf);raf=null;$('auto').textContent='Run ⏵⏵';} else { $('auto').textContent='Pause ⏸'; loop(); } };
$('reset').onclick=()=>{initNet();hist=[];drawAll();};
function rebuild() { makeData($('ds').value); initNet(); drawAll(); }
$('ds').onchange=rebuild; $('hu').oninput=()=>{$('huv').textContent=$('hu').value; initNet(); hist=[]; drawAll();};
$('act').onchange=()=>{initNet();hist=[];drawAll();};
rebuild();
</script></body></html>`;
}

// ---------- lesson defaults (ported from legacy views/playground.py) ----------

export const DEFAULTS = {
  py: `# Welcome to the Python Playground.
# Real CPython, compiled to WebAssembly, running in YOUR browser.

import sys
print('python', sys.version.split()[0])

# try: what is the sum of every even number under 100?
print(sum(n for n in range(100) if n % 2 == 0))`,
  pyData: `# The data stack: numpy, pandas, matplotlib, scikit-learn — all client-side.
# First run downloads ~40MB from the CDN (FOSS, via jsDelivr); after that it's instant.

import numpy as np
from sklearn.datasets import load_iris
from sklearn.neighbors import KNeighborsClassifier

X, y = load_iris(return_X_y=True)
model = KNeighborsClassifier(3).fit(X, y)
sample = [[5.1, 3.5, 1.4, 0.2]]
print('prediction:', model.predict(sample), '(0 = setosa)')
print('accuracy on train:', round(model.score(X, y), 3))`,
  html: `<h1>Hello, web!</h1>
<p>Edit me, then watch the preview update.</p>
<button onclick="sayHi()">Click me</button>
<p id="out"></p>`,
  css: `body { font-family: system-ui; margin: 24px; color: #222; }
h1 { color: #6c5ce7; }
button { background: #2dd4bf; border: none; padding: 10px 18px;
         border-radius: 8px; font-size: 15px; cursor: pointer; }`,
  js: `function sayHi() {
  const n = Math.floor(Math.random() * 6) + 1;
  document.getElementById('out').textContent = '🎲 you rolled ' + n;
  console.log('rolled', n);
}`,
};

export function playgroundDoc(lang: string, source: string, stage?: string): { doc: string; height: number } {
  if (stage && lang === "css") return { doc: webHtml(stage, source, ""), height: 860 };
  if (stage && lang === "js") return { doc: webHtml(stage, "", source), height: 860 };
  if (lang === "nn") return { doc: nnHtml(), height: 760 };
  if (lang === "python") return { doc: pyodideHtml(source, []), height: 860 };
  if (lang === "python-data") return { doc: pyodideHtml(source, DATA_STACK), height: 860 };
  if (lang === "html") return { doc: webHtml(source, DEFAULTS.css, DEFAULTS.js), height: 860 };
  if (lang === "css") return { doc: webHtml(DEFAULTS.html, source, DEFAULTS.js), height: 860 };
  if (lang === "js") return { doc: webHtml(DEFAULTS.html, DEFAULTS.css, source), height: 860 };
  return { doc: pyodideHtml(source, DATA_STACK), height: 860 };
}
