import { chromium } from "playwright";
import assert from "node:assert/strict";

const browser = await chromium.launch({ channel: "chrome" });
const url = new URL("./dist/index.html", import.meta.url).href;

const p = await browser.newPage({ viewport: { width: 1366, height: 930 } });
p.setDefaultTimeout(3000);
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));

await p.goto(url);
await p.waitForSelector("h1");

await p.evaluate(() => {
  localStorage.setItem("og-done", "not-json");
  localStorage.setItem("og-stars", JSON.stringify("inválido"));
  localStorage.setItem("og-history", JSON.stringify({ bad: true }));
  localStorage.setItem("og-light", JSON.stringify("sim"));
  localStorage.setItem("og-os", JSON.stringify(["Windows"]));
});
await p.reload();
await p.locator("h1").waitFor();
assert.equal(await p.locator("h1").count(), 1);

await p.locator(".primary").click();
await p.locator('aside a[href="#instalacao"]').click();
await p.getByText("Windows", { exact: true }).click();
await p.locator("input[type=checkbox]").first().check();
await p.locator(".code .clip").first().click();
await p.getByText("Copiado!").waitFor();
await p.locator(".finish").click();
await p.getByLabel("Favoritar").click();
await p.reload();
assert(await p.locator("input[type=checkbox]").first().isChecked());

await p.getByRole("button", { name: "Buscar" }).click();
assert.equal(await p.locator("dialog").getAttribute("aria-labelledby"), "search-title");
await p.getByLabel("Buscar páginas, comandos e funções").fill("zzzqxyw");
assert.match(await p.getByRole("status").innerText(), /Nenhum resultado encontrado/);
await p.getByLabel("Buscar páginas, comandos e funções").fill("oc_circle_fill");
await p.getByLabel("Buscar páginas, comandos e funções").press("Enter");

await p.locator(".filter").fill("oc_circle_fill");
assert.equal(await p.locator(".code").count(), 1);

const theme = p.locator('button[aria-pressed]');
const beforeTheme = await theme.getAttribute("aria-pressed");
await theme.click();
const afterTheme = await theme.getAttribute("aria-pressed");
assert.notEqual(beforeTheme, afterTheme);

await p.setViewportSize({ width: 375, height: 812 });
const mobileMenu = p.locator("button.mobile");
await mobileMenu.click();
assert.equal(await mobileMenu.getAttribute("aria-controls"), "mobile-navigation");
assert.equal(await mobileMenu.getAttribute("aria-expanded"), "true");
await p.waitForFunction(
  () => !!document.activeElement?.closest("#mobile-navigation"),
);
await p.keyboard.press("Escape");
assert.equal(await mobileMenu.getAttribute("aria-expanded"), "false");
assert(await p.evaluate(() => document.activeElement?.classList.contains("mobile")));

await mobileMenu.click();
await p.locator('aside a[href="#primeiro"]').click();
await p.locator(".doc h1").waitFor();

for (const id of ["primeiro", "api14", "exemplos", "instalacao", ""]) {
  await p.goto(p.url().split("#")[0] + "#" + id);
  await p.waitForTimeout(180);
  assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
}

assert.deepEqual(errors, []);

const p2 = await browser.newPage({ viewport: { width: 1200, height: 800 } });
p2.setDefaultTimeout(3000);
const storageErrors = [];
p2.on("pageerror", (e) => storageErrors.push(e.message));
await p2.addInitScript(() => {
  Storage.prototype.setItem = () => {
    throw new Error("storage bloqueado");
  };
});
await p2.goto(url);
await p2.locator(".primary").click();
await p2.locator('aside a[href="#instalacao"]').click();
await p2.locator("input[type=checkbox]").first().check();
await p2.locator(".finish").click();
assert.deepEqual(storageErrors, []);

await p2.close();
await p.close();
await browser.close();
