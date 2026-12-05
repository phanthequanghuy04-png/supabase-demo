// Debug nhanh: mở /login bằng headless Chrome, điền form, submit,
// rồi in pathname + nội dung trang + các request mạng bị lỗi.
// Chạy: CHROME_BIN=<chrome> node scripts/cdp-debug.mjs
import { readFileSync } from "node:fs";
import { spawn } from "node:child_process";

const BASE = "http://localhost:3000";
const accounts = JSON.parse(readFileSync(".test-accounts.json", "utf8"));
const userA = accounts.find((a) => a.email === "huy.demo.a@gmail.com");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let msgId = 0;
const pending = new Map();
let ws;
function send(method, params = {}) {
  return new Promise((resolve) => {
    const id = ++msgId;
    pending.set(id, resolve);
    ws.send(JSON.stringify({ id, method, params }));
  });
}
async function evalJs(expression) {
  const r = await send("Runtime.evaluate", { expression, returnByValue: true });
  return r.result?.value;
}

let chromeProc = null;
try {
  await fetch("http://127.0.0.1:9222/json/version");
  console.log("Chrome đã chạy sẵn ở port 9222");
} catch {
  const bin = process.env.CHROME_BIN;
  if (!bin) throw new Error("CHROME_BIN chưa set");
  chromeProc = spawn(bin, ["--headless=new", "--no-sandbox", "--disable-gpu", "--remote-debugging-port=9222", "--user-data-dir=/tmp/chrome-day2", "about:blank"], { stdio: "ignore" });
  await sleep(2000);
}

try {
  const targets = await (await fetch("http://127.0.0.1:9222/json/list")).json();
  const page = targets.find((t) => t.type === "page");
  ws = new WebSocket(page.webSocketDebuggerUrl);
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg.result ?? {}); pending.delete(msg.id); }
    if (msg.method === "Network.loadingFailed") {
      console.log("NET FAIL:", msg.params.errorText, "—", msg.params.type);
    }
    if (msg.method === "Network.responseReceived" && msg.params.response.status >= 400) {
      console.log("NET HTTP", msg.params.response.status, msg.params.response.url.slice(0, 120));
    }
    if (msg.method === "Runtime.exceptionThrown") {
      console.log("JS EXCEPTION:", JSON.stringify(msg.params.exceptionDetails).slice(0, 300));
    }
  };
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Network.enable");

  await send("Page.navigate", { url: `${BASE}/login` });
  await sleep(8000);
  console.log("pathname:", await evalJs(`location.pathname`));
  console.log("inputs:", await evalJs(`[...document.querySelectorAll('input')].map(i => i.type).join(',')`));
  console.log("body text (đầu 300 ký tự):", JSON.stringify((await evalJs(`document.body.innerText`))?.slice(0, 300)));

  await evalJs(`(() => {
    const setVal = (el, v) => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, v);
      el.dispatchEvent(new Event('input', { bubbles: true }));
    };
    setVal(document.querySelector('input[type="email"]'), ${JSON.stringify(userA.email)});
    setVal(document.querySelector('input[type="password"]'), ${JSON.stringify(userA.password)});
    document.querySelector('button[type="submit"]').click();
    return 'submitted';
  })()`);
  await sleep(12000);
  console.log("sau submit — pathname:", await evalJs(`location.pathname`));
  console.log("sau submit — body text:", JSON.stringify((await evalJs(`document.body.innerText`))?.slice(0, 500)));
} finally {
  try { ws?.close(); } catch {}
  if (chromeProc) chromeProc.kill();
}
