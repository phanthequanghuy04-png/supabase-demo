// Click-through thật bằng trình duyệt headless (CDP) — kiểm tra form login/signup
// và nút Sign out ở tầng UI, không chỉ HTTP.
// Cách chạy (dev server phải đang chạy ở http://localhost:3000):
//   1. Mở Chromium headless có remote debugging:
//      <chrome> --headless=new --no-sandbox --disable-gpu \
//        --remote-debugging-port=9222 --user-data-dir=/tmp/chrome-day2 about:blank
//   2. CHROME_BIN=<đường dẫn chrome> node scripts/cdp-day2.mjs
//      (script tự mở Chrome nếu chưa chạy — đặt CHROME_BIN; nếu Chrome đã chạy
//      sẵn ở port 9222 thì chỉ cần chạy bước 2.)
// Đọc tài khoản từ .test-accounts.json. Không in mật khẩu.
import { readFileSync } from "node:fs";
import { spawn, execSync } from "node:child_process";

const BASE = "http://localhost:3000";
const accounts = JSON.parse(readFileSync(".test-accounts.json", "utf8"));
const userA = accounts.find((a) => a.email === "huy.demo.a@gmail.com");
const userB = accounts.find((a) => a.email === "huy.demo.b@gmail.com");

let pass = 0;
let fail = 0;
function check(name, ok, evidence) {
  console.log(`${ok ? "PASS" : "FAIL"} — ${name} — ${evidence}`);
  ok ? pass++ : fail++;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getWsUrl() {
  for (let i = 0; i < 20; i++) {
    try {
      const res = await fetch("http://127.0.0.1:9222/json/list");
      const targets = await res.json();
      const page = targets.find((t) => t.type === "page");
      if (page) return page.webSocketDebuggerUrl;
    } catch {}
    await sleep(500);
  }
  throw new Error("Không lấy được CDP target sau 10s");
}

let msgId = 0;
const pending = new Map();
let ws;
function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = ++msgId;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
}

async function evalJs(expression, awaitPromise = false) {
  const r = await send("Runtime.evaluate", {
    expression,
    awaitPromise,
    returnByValue: true,
  });
  if (r.exceptionDetails) {
    throw new Error("JS error: " + JSON.stringify(r.exceptionDetails).slice(0, 300));
  }
  return r.result?.value;
}

async function waitFor(fn, timeoutMs = 30000, label = "condition") {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      if (await fn()) return true;
    } catch {}
    await sleep(500);
  }
  throw new Error(`Timeout chờ ${label} (${timeoutMs}ms)`);
}

// Mở Chrome nếu chưa chạy
let chromeProc = null;
try {
  await fetch("http://127.0.0.1:9222/json/version");
} catch {
  const bin = process.env.CHROME_BIN;
  if (!bin) throw new Error("Chrome chưa chạy và CHROME_BIN chưa set");
  chromeProc = spawn(bin, [
    "--headless=new",
    "--no-sandbox",
    "--disable-gpu",
    "--remote-debugging-port=9222",
    "--user-data-dir=/tmp/chrome-day2",
    "about:blank",
  ], { stdio: "ignore" });
  await sleep(2000);
}

try {
  const wsUrl = await getWsUrl();
  ws = new WebSocket(wsUrl);
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id).resolve(msg.result ?? {});
      pending.delete(msg.id);
    }
  };
  await new Promise((res, rej) => {
    ws.onopen = res;
    ws.onerror = rej;
  });
  await send("Page.enable");
  await send("Runtime.enable");

  // Helper: điền form email/password rồi bấm submit (dùng native setter để
  // React nhận giá trị).
  const fillAndSubmit = `(email, password) => {
    const setVal = (el, v) => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, v);
      el.dispatchEvent(new Event('input', { bubbles: true }));
    };
    const emailInput = document.querySelector('input[type="email"]');
    const pwInput = document.querySelector('input[type="password"]');
    if (!emailInput || !pwInput) return 'NO_INPUTS';
    setVal(emailInput, email);
    setVal(pwInput, password);
    document.querySelector('button[type="submit"]').click();
    return 'SUBMITTED';
  }`;

  // --- 1. Login bằng form (User A) → /notes hiện email A ---
  await send("Page.navigate", { url: `${BASE}/login` });
  await waitFor(async () => (await evalJs(`location.pathname`)) === "/login", 30000, "trang /login");
  await waitFor(async () => (await evalJs(`!!document.querySelector('input[type="password"]')`)) === true, 30000, "form login render");
  await sleep(1500); // chờ hydration
  const r1 = await evalJs(`(${fillAndSubmit})(${JSON.stringify(userA.email)}, ${JSON.stringify(userA.password)})`);
  await waitFor(async () => (await evalJs(`location.pathname`)) === "/notes", 30000, "redirect về /notes sau login");
  await sleep(1000);
  const notesText = await evalJs(`document.body.innerText`);
  check(
    "UI-1. Điền form login (User A) → vào /notes, hiện email của A",
    r1 === "SUBMITTED" && notesText.includes(userA.email),
    `fill=${r1} email-shown=${notesText.includes(userA.email)}`
  );

  // --- 2. Bấm nút Sign out → về /login; vào lại /notes → redirect ---
  await evalJs(`[...document.querySelectorAll('button')].find(b => b.textContent.includes('Sign out'))?.click()`);
  await waitFor(async () => (await evalJs(`location.pathname`)) === "/login", 30000, "về /login sau sign out");
  await send("Page.navigate", { url: `${BASE}/notes` });
  await waitFor(async () => (await evalJs(`location.pathname`)) === "/login", 30000, "redirect /login khi vào /notes sau sign out");
  check("UI-2. Bấm Sign out → /login; vào lại /notes → redirect", true, "path=/login sau cả 2 bước");

  // --- 3. Login lại (User B) → refresh 3 lần vẫn ở /notes ---
  await waitFor(async () => (await evalJs(`!!document.querySelector('input[type="password"]')`)) === true, 30000, "form login render lại");
  await sleep(1500);
  const r3 = await evalJs(`(${fillAndSubmit})(${JSON.stringify(userB.email)}, ${JSON.stringify(userB.password)})`);
  await waitFor(async () => (await evalJs(`location.pathname`)) === "/notes", 30000, "vào /notes sau login B");
  let ok3 = true;
  const paths = [];
  for (let i = 0; i < 3; i++) {
    await send("Page.reload");
    await sleep(1500);
    const p = await evalJs(`location.pathname`);
    const t = await evalJs(`document.body.innerText`);
    paths.push(p);
    if (p !== "/notes" || !t.includes(userB.email)) ok3 = false;
  }
  check(
    "UI-3. Login lại (User B) → refresh 3 lần vẫn ở /notes, hiện email B",
    r3 === "SUBMITTED" && ok3,
    `paths=${paths.join(",")}`
  );

  // --- 4. Signup bằng form (tài khoản mới) → vào /notes ---
  const freshEmail = `huy.demo.c.${Date.now()}@gmail.com`;
  const freshPw = "HuyDemo-" + Math.random().toString(36).slice(2, 12);
  await send("Page.navigate", { url: `${BASE}/signup` });
  await waitFor(async () => (await evalJs(`location.pathname`)) === "/signup", 30000, "trang /signup");
  await waitFor(async () => (await evalJs(`!!document.querySelector('input[type="password"]')`)) === true, 30000, "form signup render");
  await sleep(1500);
  const r4 = await evalJs(`(${fillAndSubmit})(${JSON.stringify(freshEmail)}, ${JSON.stringify(freshPw)})`);
  await waitFor(async () => (await evalJs(`location.pathname`)) === "/notes", 30000, "vào /notes sau signup");
  await sleep(1000);
  const t4 = await evalJs(`document.body.innerText`);
  check(
    "UI-4. Điền form signup (email mới) → vào /notes, hiện email mới",
    r4 === "SUBMITTED" && t4.includes(freshEmail),
    `fill=${r4} email-shown=${t4.includes(freshEmail)}`
  );
  console.log(`(Tài khoản signup test: ${freshEmail} — tài khoản phụ trên project demo, không dùng trong tuần học)`);
} finally {
  try { ws?.close(); } catch {}
  if (chromeProc) chromeProc.kill();
}

console.log(`\nKết quả UI: ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
