// Proves in a browser what the ad consent sends. Build first with the dummy id below:
// PUBLIC_META_PIXEL_ID=123456789012345 npm run build && npm run check:pixel
import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { createServer as createSecureServer } from "node:https";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const ID = "123456789012345";
// Optional: a folder for screenshots and the full request log.
const out = process.env.PIXEL_CHECK_OUT;
const META = /(^|\.)(facebook|instagram|fbcdn|fbsbx|meta)\.(com|net)$/;
const SECRETS = /@|example|parent|förälder|teacher|Kommentar|adhd|autis|dysle|diagnos|blog|girls|classroom|utm|foraldrar|email|test|fbclid|faq/i;
const COMMENT = "Kommentar om adhd";

const dir = await mkdtemp(join(tmpdir(), "nuro-pixel-check-"));
const [key, cert, conf] = ["key.pem", "cert.pem", "openssl.cnf"].map((name) => join(dir, name));
await writeFile(conf, "[req]\ndistinguished_name=dn\n[dn]\n");
execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "1", "-subj", "/CN=stand-in", "-config", conf, "-keyout", key, "-out", cert], { stdio: "pipe" });
const tls = { key: await readFile(key), cert: await readFile(cert) };

const socket = createServer();
await new Promise((done) => socket.listen(0, "127.0.0.1", done));
const { port } = socket.address();
await new Promise((done) => socket.close(done));
const base = `http://127.0.0.1:${port}`;
const server = spawn(process.execPath, ["scripts/start.mjs"], {
  cwd: fileURLToPath(new URL("..", import.meta.url)),
  env: { ...process.env, HOST: "127.0.0.1", PORT: String(port), WAITLIST_DIR: dir, CONTACT_DIR: dir, RESEND_API_KEY: "re_local_test_only", WAITLIST_EXPORT_TOKEN: "local-test-only" },
  stdio: "ignore",
});
let closers = [];
const everything = [];

/** A visitor with a browser of their own. Meta's real script loads; facebook.com is answered
 *  here, so every event is read as it left the browser and none reaches Meta. */
async function visitor(locale, viewport = { width: 1440, height: 900 }) {
  const log = [];
  const keep = (seen) => (log.push(seen), everything.push(seen));
  const standIn = createSecureServer(tls, async (request, response) => {
    let body = "";
    for await (const chunk of request) body += chunk;
    keep({ url: `https://${request.headers.host}${request.url}`, method: request.method, body, headers: request.headers });
    response.writeHead(200, { "Content-Type": "image/gif" }).end();
  });
  await new Promise((done) => standIn.listen(0, "127.0.0.1", done));
  closers.push(() => new Promise((done) => standIn.close(done)));
  const browser = await chromium.launch({
    channel: process.env.PIXEL_CHECK_CHANNEL,
    args: [`--host-resolver-rules=MAP *.facebook.com 127.0.0.1:${standIn.address().port}`],
  });
  closers.push(() => browser.close());
  const context = await browser.newContext({ locale, viewport, ignoreHTTPSErrors: true });
  context.on("request", async (request) => {
    const { hostname } = new URL(request.url());
    if (!META.test(hostname) || hostname.endsWith(".facebook.com")) return;
    const seen = { url: request.url(), method: request.method(), body: request.postData() ?? "", headers: request.headers() };
    keep(seen);
    seen.headers = await request.allHeaders().catch(() => seen.headers);
  });
  context.setDefaultTimeout(10000);
  const page = await context.newPage();
  const tr = () => log.filter(({ url }) => new URL(url).pathname.startsWith("/tr"));
  const events = () => tr().map(({ url, body }) => new URL(url).searchParams.get("ev") ?? /name="ev"\s+(\w+)/.exec(body)?.[1]);
  /** Waits for the expected events, then long enough to catch one too many. */
  async function expectEvents(names, why) {
    for (let i = 0; i < 150 && events().length < names.length; i++) await page.waitForTimeout(100);
    await settle(page);
    assert.deepEqual(events(), names, why);
  }
  return { context, page, log, tr, expectEvents };
}
/** Browser first, so nothing is left holding a connection to its stand-in. */
async function close() {
  for (const end of closers.reverse()) await end();
  closers = [];
}
const settle = (page) => page.waitForTimeout(2500);
const accept = (page) => page.click('[data-choice="yes"]');
async function signup(page, email, step = "role") {
  await page.fill("#join-top", email);
  await page.click(".launchRow .joinForm button");
  await page.waitForSelector(step === "error" ? ".launchRow .joinError:not([hidden])" : `.launchRow [data-step="${step}"]`);
}
async function answer(page) {
  await page.click(".launchRow .joinChip:has([value=parent])");
  await page.click(".launchRow .joinRole .joinNext");
  await page.waitForSelector('.launchRow [data-step="done"]');
  await page.fill(".launchRow textarea", COMMENT);
  await page.click(".launchRow .joinComment button");
  await page.waitForSelector(".launchRow .joinCommentNote[data-state=sent]");
}
async function arrive(page, article, address) {
  await page.goto(base + article);
  await page.evaluate((to) => (location.href = to), address);
  await page.waitForSelector(".consent:not([hidden])");
  assert.equal(await page.evaluate(() => document.referrer), base + article);
  assert.equal(page.url(), base + address);
}
async function shot(page, name) {
  if (out) await page.screenshot({ path: join(out, name + ".png") });
}
/** Percent-encoding undone as many times as it was applied. */
function plain(text) {
  for (let i = 0; i < 4; i++) text = text.replace(/%[0-9a-f]{2}/gi, (code) => String.fromCharCode(parseInt(code.slice(1), 16)));
  return text;
}
const sent = ({ url, body, headers }) => plain(`${url}\n${body}\n${JSON.stringify(headers)}`).toLowerCase();

async function banner(lang, path, size, viewport) {
  const { page, log } = await visitor(lang, viewport);
  await page.goto(base + path);
  await page.waitForSelector(".consent:not([hidden])");
  await settle(page);
  await shot(page, `banner-${lang}-${size}`);
  const [no, yes] = await page.locator(".consent button").evaluateAll((all) =>
    all.map((b) => [b.offsetWidth, b.offsetHeight, getComputedStyle(b).backgroundColor, getComputedStyle(b).color, getComputedStyle(b).fontWeight]));
  assert.deepEqual(no, yes, "Accept and Decline must look the same");
  // By keyboard: the first stops are the skip links, the policy link, Decline and Accept.
  const stops = [];
  for (let i = 0; i < 5; i++) {
    await page.keyboard.press("Tab");
    stops.push(await page.evaluate(() => document.activeElement.dataset.choice ?? document.activeElement.className));
  }
  assert.deepEqual(stops, ["skip", "skip", "", "no", "yes"]);
  assert.equal(log.length, 0, "Nothing goes to Meta before Accept");
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Enter");
  assert.ok(await page.locator(".consent").isHidden());
  await signup(page, `decline-${lang}-${size}@example.com`);
  await page.reload();
  await settle(page);
  assert.ok(await page.locator(".consent").isHidden(), "The choice is remembered");
  assert.equal(log.length, 0, "Nothing goes to Meta after Decline");
  await page.click("[data-ad-consent]");
  assert.equal(await page.evaluate(() => document.activeElement.id), "ad-consent-title");
  await shot(page, `footer-${lang}-${size}`);
  return `Before Accept and after Decline, ${lang} ${size}: 0 requests to Meta`;
}

async function measured() {
  const { context, page, log, tr, expectEvents } = await visitor("en");
  // A cookie Meta already has in the browser, and two of its own names left on this site.
  await context.addCookies([
    { name: "fr", value: "meta-own", domain: ".facebook.com", path: "/", secure: true, sameSite: "None" },
    ...["_fbp", "_fbc"].map((name) => ({ name, value: "leftover", url: base })),
  ]);
  await arrive(page, "/sv/blog/adhd-diagnoses-rising-fastest-among-girls", "/?utm_content=adhd-foraldrar&email=test&fbclid=clicktest#faq");
  await accept(page);
  await expectEvents(["PageView"]);
  const inside = page.frames().find((frame) => frame.url() === base + "/measure");
  const reach = await inside.evaluate(() =>
    [() => parent.document, () => document.cookie, () => localStorage, () => sessionStorage].map((read) => {
      try {
        read();
        return "open";
      } catch (error) {
        return error.name;
      }
    }));
  assert.deepEqual(reach, Array(4).fill("SecurityError"), "The browser keeps Meta's script out of the page and storage");
  await signup(page, "new-signup@example.com");
  await answer(page);
  await page.click(".toolsBlend .language");
  await page.waitForFunction(() => document.documentElement.lang === "sv");
  assert.equal(await page.textContent("[data-ad-consent]"), "Annonsmätning");
  await expectEvents(["PageView", "Lead"], "One Lead, and nothing from answers or language");
  for (const { url } of tr()) {
    const params = new URL(url).searchParams;
    assert.equal(params.get("dl"), base + "/measure");
    assert.equal(params.get("rl"), "");
    assert.ok(![...params.keys()].some((name) => /^(cd|ud|fbp|fbc)/.test(name)), "No parameters, user data or click id");
  }
  await page.reload();
  await expectEvents(["PageView", "Lead", "PageView"]);
  await signup(page, "NEW-signup@example.com", "done");
  await expectEvents(["PageView", "Lead", "PageView"], "No Lead for a duplicate");
  await page.reload();
  await expectEvents(["PageView", "Lead", "PageView", "PageView"]);
  await page.route("**/api/waitlist", (route) => route.fulfill({ status: 500, json: { ok: false } }));
  await signup(page, "failed-signup@example.com", "error");
  await expectEvents(["PageView", "Lead", "PageView", "PageView"], "No Lead for a failure");
  await page.unroute("**/api/waitlist");
  await page.click("[data-ad-consent]");
  await page.click('[data-choice="no"]');
  assert.equal(await page.locator('iframe[src="/measure"]').count(), 0, "The frame is gone");
  assert.deepEqual((await context.cookies(base)).map((cookie) => cookie.name), [], "_fbp and _fbc are deleted");
  const withdrawn = log.length;
  await page.reload();
  await signup(page, "after-withdrawal@example.com");
  await settle(page);
  assert.equal(log.length, withdrawn, "Withdrawing stops everything");
  const cookies = [...new Set(log.map(({ url, headers }) => `${new URL(url).hostname}: ${headers.cookie ?? "none"}`))].join("; ");
  const left = (await context.cookies()).map(({ name, domain }) => `${name} on ${domain}`).join(", ") || "none";
  return `After Accept, en: 1 PageView, 1 Lead on a new signup; duplicate, failed signup, answers and language switch: 0 Lead
After withdrawing, with a reload and a new signup: 0 requests to Meta
Cookie headers sent to Meta: ${cookies}
Cookies in the browser afterwards: ${left}`;
}

async function fromArticle() {
  const { page, log, tr, expectEvents } = await visitor("sv");
  const article = "/sv/blog/adhd-in-the-classroom-what-helps";
  const query = "?utm_source=x&email=a@b.se";
  const email = "arrival-signup@example.com";
  await arrive(page, article, "/sv/" + query);
  await accept(page);
  await expectEvents(["PageView"]);
  await signup(page, email);
  await answer(page);
  await expectEvents(["PageView", "Lead"]);
  const hashes = (value) => ["sha256", "md5"].map((kind) => createHash(kind).update(value).digest("hex"));
  const needles = {
    "blog address": [article, "adhd", "blog"],
    query: [query, "utm_source", "a@b.se", ...hashes("a@b.se")],
    email: [email, "arrival-signup", ...hashes(email)],
    role: ["parent", "förälder"],
    comment: [COMMENT, "kommentar"],
  };
  const lines = [`From ${article} with ${query}: ${log.length} requests to Meta, ${tr().length} of them events`];
  for (const { url } of tr()) {
    const params = new URL(url).searchParams;
    lines.push(`  ${params.get("ev")}: dl=${params.get("dl")} rl="${params.get("rl")}"`);
  }
  for (const [what, words] of Object.entries(needles)) {
    const found = log.filter((request) => words.some((word) => sent(request).includes(word.toLowerCase())));
    assert.equal(found.length, 0, `${what} reached Meta`);
    lines.push(`  ${what} in URL, headers or body: ${found.length} of ${log.length}`);
  }
  return lines.join("\n");
}

async function otherPages() {
  const { page, log, expectEvents } = await visitor("en");
  await page.goto(base + "/");
  await accept(page);
  await expectEvents(["PageView"]);
  const before = log.length;
  await page.click('.closing footer a[href$="/privacy"]');
  await page.waitForURL("**/privacy");
  for (const path of ["/privacy", "/sv/privacy", "/blog", "/blog/adhd-in-the-classroom-what-helps", "/sv/blog", "/faq", "/glossary", "/about", "/measure"]) {
    await page.goto(base + path);
    await settle(page);
  }
  assert.equal(log.length, before, "No other page loads the pixel, also with a saved Accept");
  return "Privacy (by link and directly), blog, FAQ, glossary, about and /measure, after Accept: 0 requests to Meta";
}

// A Swedish browser is sent from / to /sv/: that is one visit, not two.
async function redirect() {
  const { page, expectEvents } = await visitor("sv", { width: 390, height: 844 });
  await page.goto(base + "/sv/");
  await accept(page);
  await expectEvents(["PageView"]);
  await page.route("**/sv/", async (route) => {
    await new Promise((done) => setTimeout(done, 1500));
    await route.continue();
  });
  await page.goto(base + "/", { waitUntil: "commit" });
  await page.waitForURL("**/sv/");
  await expectEvents(["PageView", "PageView"], "The language redirect is not counted");
  return "Language redirect from / to /sv/: counted once";
}

try {
  if (out) await mkdir(out, { recursive: true });
  for (let i = 0; ; i++) {
    if (await fetch(base).then((r) => r.ok, () => false)) break;
    assert.ok(i < 80, "The built server did not start");
    await new Promise((done) => setTimeout(done, 100));
  }
  const html = await (await fetch(base + "/measure")).text();
  assert.ok(html.includes(ID), "Build with the dummy id first");
  const desktop = { width: 1440, height: 900 };
  const mobile = { width: 390, height: 844 };
  const scenarios = [
    () => banner("en", "/", "desktop", desktop),
    () => banner("en", "/", "mobile", mobile),
    () => banner("sv", "/sv/", "desktop", desktop),
    () => banner("sv", "/sv/", "mobile", mobile),
    measured,
    fromArticle,
    otherPages,
    redirect,
  ];
  // One browser at a time: several at once can use up the memory of a shared machine.
  for (const scenario of scenarios) {
    console.log(await scenario());
    await close();
  }
  for (const request of everything) {
    assert.doesNotMatch(sent(request), SECRETS);
    assert.equal(request.headers.referer, undefined);
  }
  console.log(`All ${everything.length} requests checked, headers included: no email, role, comment, referrer or query string`);
} finally {
  if (out) await writeFile(join(out, "requests.json"), JSON.stringify(everything, null, 1));
  await close();
  server.kill();
  await rm(dir, { recursive: true, force: true });
}
