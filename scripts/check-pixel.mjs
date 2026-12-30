// Proves in a browser what the ad consent sends. Build first with the dummy id below:
// PUBLIC_META_PIXEL_ID=123456789012345 npm run build && npm run check:pixel
import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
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
const SECRETS = /@|example|parent|teacher|Kommentar|adhd|autis|dysle|diagnos|blog|girls|utm|foraldrar|email|test|fbclid|faq/i;
const ARTICLE = "/sv/blog/adhd-diagnoses-rising-fastest-among-girls";
const QUERY = "?utm_content=adhd-foraldrar&email=test&fbclid=clicktest#faq";

const socket = createServer();
await new Promise((done) => socket.listen(0, "127.0.0.1", done));
const { port } = socket.address();
await new Promise((done) => socket.close(done));
const base = `http://127.0.0.1:${port}`;
const dir = await mkdtemp(join(tmpdir(), "nuro-pixel-check-"));
const [key, cert, conf] = ["key.pem", "cert.pem", "openssl.cnf"].map((name) => join(dir, name));
await writeFile(conf, "[req]\ndistinguished_name=dn\n[dn]\n");
execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "1", "-subj", "/CN=stand-in", "-config", conf, "-keyout", key, "-out", cert], { stdio: "pipe" });
const server = spawn(process.execPath, ["scripts/start.mjs"], {
  cwd: fileURLToPath(new URL("..", import.meta.url)),
  env: { ...process.env, HOST: "127.0.0.1", PORT: String(port), WAITLIST_DIR: dir, CONTACT_DIR: dir, RESEND_API_KEY: "re_local_test_only", WAITLIST_EXPORT_TOKEN: "local-test-only" },
  stdio: "ignore",
});
const everything = [];
// Stands in for facebook.com, so every event is read as it left the browser and none reaches Meta.
let current = [];
const standIn = createSecureServer({ key: await readFile(key), cert: await readFile(cert) }, async (request, response) => {
  let body = "";
  for await (const chunk of request) body += chunk;
  const seen = { url: `https://${request.headers.host}${request.url}`, method: request.method, body, headers: request.headers };
  current.push(seen);
  everything.push(seen);
  response.writeHead(200, { "Content-Type": "image/gif" }).end();
});
await new Promise((done) => standIn.listen(0, "127.0.0.1", done));
const browser = await chromium.launch({
  channel: process.env.PIXEL_CHECK_CHANNEL,
  args: [`--host-resolver-rules=MAP *.facebook.com 127.0.0.1:${standIn.address().port}`],
});

/** A visitor with an empty browser. Meta's real script loads; facebook.com is the stand-in. */
async function visitor(locale, viewport) {
  const context = await browser.newContext({ locale, viewport, ignoreHTTPSErrors: true });
  const log = (current = []);
  context.on("request", async (request) => {
    const { hostname } = new URL(request.url());
    if (!META.test(hostname) || hostname.endsWith(".facebook.com")) return;
    const seen = { url: request.url(), method: request.method(), body: request.postData() ?? "", headers: request.headers() };
    log.push(seen);
    everything.push(seen);
    seen.headers = await request.allHeaders().catch(() => seen.headers);
  });
  const events = () =>
    log.filter(({ url }) => new URL(url).pathname.startsWith("/tr")).map(({ url, body }) => new URL(url).searchParams.get("ev") ?? /name="ev"\s+(\w+)/.exec(body)?.[1]);
  return { context, log, events, page: await context.newPage() };
}
const settle = (page) => page.waitForTimeout(2500);
const accept = (page) => page.click('[data-choice="yes"]');
async function join_(page, email) {
  await page.fill("#join-top", email);
  await page.click(".launchRow .joinForm button");
}
async function shot(page, name) {
  if (out) await page.screenshot({ path: join(out, name + ".png") });
}

try {
  if (out) await mkdir(out, { recursive: true });
  for (let i = 0; ; i++) {
    if (await fetch(base).then((r) => r.ok, () => false)) break;
    assert.ok(i < 80, "The built server did not start");
    await new Promise((done) => setTimeout(done, 100));
  }
  for (const [lang, path] of [["en", "/"], ["sv", "/sv/"]]) {
    for (const [size, viewport] of [["desktop", { width: 1440, height: 900 }], ["mobile", { width: 390, height: 844 }]]) {
      const { context, page, log } = await visitor(lang, viewport);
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
      await page.keyboard.press("Shift+Tab");
      await page.keyboard.press("Enter");
      assert.ok(await page.locator(".consent").isHidden());
      await join_(page, `decline-${lang}-${size}@example.com`);
      await page.waitForSelector('.launchRow [data-step="role"]');
      await page.reload();
      await settle(page);
      assert.ok(await page.locator(".consent").isHidden(), "The choice is remembered");
      assert.equal(log.length, 0, "Nothing goes to Meta before Accept or after Decline");
      await page.click("[data-ad-consent]");
      assert.equal(await page.evaluate(() => document.activeElement.id), "ad-consent-title");
      await shot(page, `footer-${lang}-${size}`);
      await context.close();
    }
  }
  console.log("Before Accept and after Decline: 0 requests to Meta (en + sv, desktop + mobile)");

  const { context, page, log, events } = await visitor("en", { width: 1440, height: 900 });
  // A cookie Meta already has in the browser, and two of its own names left on this site.
  await context.addCookies([
    { name: "fr", value: "meta-own", domain: ".facebook.com", path: "/", secure: true, sameSite: "None" },
    ...["_fbp", "_fbc"].map((name) => ({ name, value: "leftover", url: base })),
  ]);
  await page.goto(base + ARTICLE);
  await page.evaluate((to) => (location.href = to), "/" + QUERY);
  await page.waitForSelector(".consent:not([hidden])");
  assert.equal(await page.evaluate(() => document.referrer), base + ARTICLE);
  assert.ok(page.url().endsWith(QUERY));
  await accept(page);
  await settle(page);
  assert.deepEqual(events(), ["PageView"]);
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
  await join_(page, "new-signup@example.com");
  await page.waitForSelector('.launchRow [data-step="role"]');
  await page.click(".launchRow .joinChip:has([value=parent])");
  await page.click(".launchRow .joinRole .joinNext");
  await page.waitForSelector('.launchRow [data-step="done"]');
  await page.fill(".launchRow textarea", "Kommentar om adhd");
  await page.click(".launchRow .joinComment button");
  await page.waitForSelector(".launchRow .joinCommentNote[data-state=sent]");
  await page.click(".toolsBlend .language");
  await page.waitForFunction(() => document.documentElement.lang === "sv");
  assert.equal(await page.textContent("[data-ad-consent]"), "Annonsmätning");
  await settle(page);
  assert.deepEqual(events(), ["PageView", "Lead"], "One Lead, and nothing from answers or language");
  for (const { url } of log.filter((seen) => seen.url.includes("/tr"))) {
    const sent = new URL(url).searchParams;
    console.log(`  ${sent.get("ev")}: dl=${sent.get("dl")} rl="${sent.get("rl")}"`);
    assert.equal(sent.get("dl"), base + "/measure");
    assert.equal(sent.get("rl"), "");
    assert.ok(![...sent.keys()].some((name) => /^(cd|ud|fbp|fbc)/.test(name)), "No parameters, user data or click id");
  }
  console.log("After Accept: 1 PageView, 1 Lead on a new signup, nothing from role, comment or language");

  await page.reload();
  await settle(page);
  await join_(page, "NEW-signup@example.com");
  await page.waitForSelector('.launchRow [data-step="done"]');
  await settle(page);
  assert.deepEqual(events(), ["PageView", "Lead", "PageView"], "No Lead for a duplicate");
  await page.reload();
  await settle(page);
  await page.route("**/api/waitlist", (route) => route.fulfill({ status: 500, json: { ok: false } }));
  await join_(page, "failed-signup@example.com");
  await page.waitForSelector(".launchRow .joinError:not([hidden])");
  await settle(page);
  assert.equal(events().filter((name) => name === "Lead").length, 1, "No Lead for a failure");
  console.log("Duplicate and failed signups: 0 Lead");

  const before = log.length;
  await page.click('.closing footer a[href$="/privacy"]');
  await page.waitForURL("**/privacy");
  await settle(page);
  for (const path of ["/blog", "/blog/adhd-in-the-classroom-what-helps", "/sv/blog", "/faq", "/glossary", "/about", "/measure"]) {
    await page.goto(base + path);
    await settle(page);
  }
  assert.equal(log.length, before, "No other page loads the pixel, also with a saved Accept");
  console.log("Privacy, blog, FAQ, glossary, about and /measure opened directly, after Accept: 0 requests to Meta");

  await page.goto(base + "/sv/");
  await settle(page);
  assert.equal(log.length > before, true);
  await page.unroute("**/api/waitlist");
  await page.click("[data-ad-consent]");
  await page.click('[data-choice="no"]');
  assert.equal(await page.locator('iframe[src="/measure"]').count(), 0, "The frame is gone");
  assert.deepEqual((await context.cookies(base)).map((cookie) => cookie.name), [], "_fbp and _fbc are deleted");
  const withdrawn = log.length;
  await join_(page, "after-withdrawal@example.com");
  await page.waitForSelector('.launchRow [data-step="role"]');
  await page.reload();
  await settle(page);
  assert.equal(log.length, withdrawn, "Withdrawing stops everything");
  console.log("After withdrawing, with a new signup and a reload: 0 requests to Meta");

  // A Swedish browser is sent from / to /sv/: that is one visit, not two.
  const swedish = await visitor("sv", { width: 390, height: 844 });
  await swedish.page.goto(base + "/sv/");
  await accept(swedish.page);
  await settle(swedish.page);
  await swedish.page.route("**/sv/", async (route) => {
    await new Promise((done) => setTimeout(done, 1500));
    await route.continue();
  });
  await swedish.page.goto(base + "/", { waitUntil: "commit" });
  await swedish.page.waitForURL("**/sv/");
  await settle(swedish.page);
  assert.deepEqual(swedish.events(), ["PageView", "PageView"], "The language redirect is not counted");
  await swedish.context.close();

  for (const { url, body, headers } of everything) {
    assert.doesNotMatch(decodeURIComponent(url) + body + JSON.stringify(headers), SECRETS);
    assert.equal(headers.referer, undefined);
  }
  console.log(`All ${everything.length} requests checked, headers included: no email, role, comment, referrer or query string`);
  console.log("Cookie headers sent to Meta:", [...new Set(everything.map(({ url, headers }) => `${new URL(url).hostname}: ${headers.cookie ?? "none"}`))].join("; "));
  console.log("Cookies in the browser afterwards:", (await context.cookies()).map(({ name, domain }) => name + " on " + domain).join(", ") || "none");
  await context.close();
} finally {
  if (out) await writeFile(join(out, "requests.json"), JSON.stringify(everything, null, 1));
  await browser.close();
  server.kill();
  standIn.close();
  await rm(dir, { recursive: true, force: true });
}
