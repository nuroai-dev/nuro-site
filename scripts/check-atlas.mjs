import assert from "node:assert/strict";
import { chromium } from "playwright";
import { lessonScroll } from "../src/atlas/lesson-scroll.js";
import { stops } from "../src/atlas/storyboard.js";

const mobile = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };

async function checkPages(page, base, lang) {
  const root = base + (lang === "sv" ? "/sv" : "");
  const links = selector => page.locator(selector).evaluateAll(items => items.map(item => item.pathname));
  await page.goto(root + "/");
  assert.equal(await page.locator("html").getAttribute("lang"), lang);
  const latest = await links(".slides > a");
  assert.equal(latest.length, 4);

  const email = "atlas-" + lang + "@example.com";
  await page.locator("header [data-join]").click();
  await page.fill("#landing-email", email);
  await page.locator(".landing-email-form button[type=submit]").click();
  await page.locator("label:has(input[value=parent])").click();
  const next = page.locator(".landing-interests button[type=submit]");
  await next.click();
  await page.locator('label:has(input[value="6-9"])').click();
  await next.click();
  await page.fill("#landing-message", "Local signup test");
  const saved = page.waitForResponse(r => r.url().endsWith("/api/waitlist") && r.request().method() === "PATCH");
  await page.locator(".landing-comment button").click();
  const response = await saved;
  assert.ok(response.ok());
  const draft = response.request().postDataJSON();
  assert.deepEqual(draft.roles, ["parent"]);
  assert.deepEqual(draft.student_ages, ["6-9"]);
  assert.equal(draft.message, "Local signup test");
  await page.keyboard.press("Escape");
  await page.locator("dialog.signup").waitFor({ state: "hidden" });

  await page.goto(root + "/blog");
  assert.deepEqual(latest, (await links("a.blog-card")).slice(0, 4));
  await page.goto(root + "/press");
  await page.locator("main [data-contact-trigger]").first().click();
  await page.fill("#cd-name", "Local Test");
  await page.fill("#cd-email", email);
  await page.fill("#cd-message", "Local contact test");
  const sent = page.waitForResponse(r => r.url().endsWith("/api/contact"));
  await page.locator(".cd-submit").click();
  assert.equal((await sent).request().postDataJSON().message, "[Press enquiry]\n\nLocal contact test");
  await page.locator(".cd-success").waitFor();
  console.log(lang, "article order, signup and contact passed");
}

// Use native touch input. Synthetic DOM pointer events would bypass browser scrolling.
async function checkGestures(page, base) {
  const session = await page.context().newCDPSession(page);
  async function swipe(x, y, dx, dy) {
    for (let i = 0; i <= 6; i++) {
      await session.send("Input.dispatchTouchEvent", {
        type: i ? "touchMove" : "touchStart",
        touchPoints: [{ x: x + dx * i / 6, y: y + dy * i / 6, id: 1 }],
      });
      await page.waitForTimeout(22);
    }
    await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  }

  await page.goto(base + "/?audit&stillframe#how");
  await page.waitForSelector("#stage[data-render]");
  const { top, span } = await page.evaluate(async () => {
    await document.fonts.ready;
    const section = document.querySelector("#how");
    const stage = document.querySelector("#stage");
    return {
      top: section.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(stage).top),
      span: section.offsetHeight - stage.clientHeight,
    };
  });
  const track = lessonScroll(span);
  const lens = page.locator(".lens");
  const scroll = () => page.evaluate(() => scrollY);
  for (const step of stops) {
    await page.evaluate(y => scrollTo({ top: y, behavior: "instant" }), top + track.distance(step));
    await page.waitForFunction(n => Math.abs(+document.querySelector("#stage").dataset.pos - n) < 0.005, step);
    const box = await lens.boundingBox();
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    const name = await lens.getAttribute("aria-label");
    const start = await scroll();
    const before = await lens.getAttribute("aria-valuenow");
    await swipe(x, y, 0, 85);
    assert.equal(await scroll(), start, name + " vertical drag scrolled the page");
    await swipe(x, y, 66, -108);
    assert.equal(await scroll(), start, name + " diagonal drag scrolled the page");
    assert.notEqual(await lens.getAttribute("aria-valuenow"), before, name + " did not move");
  }
  const start = await scroll();
  await swipe(25, 590, 0, -140);
  assert.ok((await scroll()) > start, "A swipe outside the globe must still scroll");
  console.log("Mobile drags and outside scrolling passed for", stops.length, "lesson stops");
}

// Run only through check-production.mjs, which isolates all storage and stubs email.
export async function checkAtlas(base) {
  assert.match(base, /^http:\/\/127\.0\.0\.1:\d+$/);
  const browser = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
  try {
    const errors = [];
    for (const lang of ["en", "sv"]) {
      const page = await browser.newPage({ locale: lang, ...(lang === "sv" ? mobile : {}) });
      page.on("pageerror", e => errors.push(e.message));
      await checkPages(page, base, lang);
      if (lang === "sv") await checkGestures(page, base);
      await page.close();
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
