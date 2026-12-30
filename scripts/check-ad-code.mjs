// Ad codes from link to count. Run through check-production.mjs --ads: local server, temporary storage.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { appendFile, readFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright";

const META = /(^|\.)(facebook|instagram|fbcdn|fbsbx|meta)\.(com|net)$/;
const JUNK = "fbclid=clicktest&utm_source=utmtest";

export async function checkAdCodes(base, dir, token) {
  assert.match(base, /^http:\/\/127\.0\.0\.1:\d+$/);
  const file = join(dir, "waitlist.jsonl");
  const rows = async () => (await readFile(file, "utf8")).trim().split("\n").map((line) => JSON.parse(line));
  const row = async (email) => (await rows()).find((entry) => entry.email === email);
  const send = async (data, method = "POST") => {
    const response = await fetch(base + "/api/waitlist", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    return { status: response.status, body: await response.json() };
  };

  await appendFile(file, JSON.stringify({ email: "old-entry@example.com", role: "Not specified", student_ages: [], message: "", received_at: "2026-10-01T08:00:00.000Z" }) + "\n");
  const cases = [["a1", "a1"], ["A1", "a1"], ["zz"], [undefined], [""], [["a1"]], [{ code: "a1" }], [1], ["a1 "], ["<b>tampered</b>"], ["__proto__"]];
  for (const [i, [sent, stored]] of cases.entries()) {
    const email = `api-${i}@example.com`;
    const { status, body } = await send({ email, ad_code: sent, fbclid: "clicktest", utm_source: "utmtest", k: "c3" });
    assert.equal(status, 200);
    const saved = await row(email);
    assert.equal(saved.ad_code, stored);
    assert.equal("ad_code" in saved, stored !== undefined, "No field at all without a listed code");
    const answers = { id: body.id, editToken: body.editToken, roles: ["parent"], student_ages: [], message: "", ad_code: "c3" };
    assert.equal((await send(answers, "PATCH")).status, 200);
    assert.equal((await row(email)).ad_code, stored, "Answers cannot change the code");
  }
  for (const email of ["API-0@example.com", "api-3@example.com", "old-entry@example.com"])
    assert.equal((await send({ email, ad_code: "b2" })).status, 409);
  assert.equal((await row("api-0@example.com")).ad_code, "a1", "A duplicate keeps its first code");
  assert.equal((await row("api-3@example.com")).ad_code, undefined, "A duplicate without a code stays without");
  assert.equal((await row("old-entry@example.com")).ad_code, undefined);
  console.log("Codes on the server: a1 and A1 saved as a1; unknown, missing and tampered dropped; duplicates and answers change nothing");

  const browser = await chromium.launch();
  const hosts = new Set();
  /** A new visitor: walks a path through the site, signs up, and leaves nothing behind. */
  async function visit(name, locale, address, walk, expected, storage = []) {
    const context = await browser.newContext({ locale });
    context.setDefaultTimeout(15000);
    context.on("request", (request) => hosts.add(new URL(request.url()).hostname));
    const page = await context.newPage();
    await page.goto(base + address);
    await walk(page);
    const email = `${name}@example.com`;
    await page.fill("#join-top", email);
    await page.click(".launchRow .joinForm button");
    await page.waitForSelector('.launchRow [data-step="role"]');
    const saved = await row(email);
    assert.equal(saved.ad_code, expected, name);
    const left = await page.evaluate(() => ({ local: Object.keys(localStorage), session: Object.keys(sessionStorage) }));
    assert.deepEqual(left, { local: storage, session: [] }, name + " storage");
    assert.deepEqual(await context.cookies(), [], name + " cookies");
    await context.close();
    console.log(`  ${name}: saved with ${expected ?? "no code"}; cookies none; storage ${storage.join() || "none"}`);
  }
  const query = (page) => new URL(page.url()).search;
  const ready = (page) => page.waitForSelector("html.ready");
  try {
    await visit("direct", "sv", "/sv?k=a2", ready, "a2");
    await visit("capital", "sv", "/sv/?k=A2", ready, "a2");
    await visit("unknown", "sv", "/sv/?k=zz", ready, undefined);
    await visit("plain", "sv", "/sv/", ready, undefined);
    await visit("redirect", "sv", `/?k=b1&${JUNK}`, async (page) => {
      await page.waitForURL("**/sv/?*");
      await ready(page);
    }, "b1");
    // The remembered language is the site's own, older entry; the code adds none.
    await visit("language", "sv", "/sv/?k=b2", async (page) => {
      await ready(page);
      await page.click(".toolsBlend .language");
      await page.waitForFunction(() => document.documentElement.lang === "en");
      assert.equal(new URL(page.url()).pathname + query(page), "/?k=b2");
    }, "b2", ["nuro-lang"]);
    await visit("blog", "sv", `/sv/?k=c1&${JUNK}`, async (page) => {
      await ready(page);
      // The front page has no link to the blog today, so an ordinary one is added here.
      await page.evaluate(() => document.querySelector("main").insertAdjacentHTML("beforeend", '<a id="to-blog" href="/sv/blog">Blogg</a>'));
      await page.click("#to-blog");
      await page.waitForURL("**/sv/blog*");
      assert.equal(query(page), "?k=c1", "Only the code follows, nothing else from the address");
      await ready(page);
      await page.locator("a.blog-card").first().click();
      await page.waitForURL("**/sv/blog/**");
      assert.equal(query(page), "?k=c1");
      await ready(page);
      await page.click("header .logo");
      await page.waitForURL("**/sv/?k=c1");
      await ready(page);
    }, "c1");
    await visit("outside", "en", "/?k=c2", async (page) => {
      await ready(page);
      const hrefs = await page.evaluate(() => {
        const stay = (event) => event.preventDefault();
        document.addEventListener("click", stay);
        const seen = [...document.querySelectorAll('a[href^="http"], a[href^="mailto:"]')].map((link) => {
          for (const name of ["pointerdown", "contextmenu"]) link.dispatchEvent(new Event(name, { bubbles: true }));
          if (link.protocol !== "mailto:") link.click();
          return link.href;
        });
        document.removeEventListener("click", stay);
        return seen;
      });
      assert.ok(hrefs.some((href) => href.includes("linkedin.com")));
      for (const href of hrefs) assert.ok(!href.includes("k=c2"), href);
    }, "c2");
  } finally {
    await browser.close();
  }
  assert.deepEqual([...hosts].filter((host) => META.test(host)), []);
  console.log("Codes in the browser: every path above passed; hosts contacted:", [...hosts].join(", "));

  const raw = await readFile(file, "utf8");
  for (const word of ["clicktest", "utmtest", "fbclid", "utm_", "tampered", "zz"]) assert.ok(!raw.includes(word), word + " was stored");
  const exported = await fetch(base + "/api/waitlist-export", { headers: { Authorization: "Bearer " + token } });
  assert.deepEqual((await exported.json()).entries, await rows(), "The export carries the code");
  const printed = execFileSync(process.execPath, ["scripts/count-signups.mjs", base], { env: { ...process.env, WAITLIST_EXPORT_TOKEN: token }, encoding: "utf8" });
  const count = Object.fromEntries(printed.trim().split("\n").map((line) => line.split(/\s{2,}/)));
  const all = await rows();
  for (const code of ["a1", "a2", "b1", "b2", "c1", "c2"]) assert.equal(+count[code], all.filter((entry) => entry.ad_code === code).length);
  assert.equal(+count["no code"], all.filter((entry) => !entry.ad_code).length);
  assert.equal(+count.total, all.length);
  console.log("$ npm run count:ads\n" + printed.trimEnd());
}
