import { test, expect, request } from "@playwright/test";
import { ShopPage } from "../src/pages/ShopPage";

/**
 * Discovers every shop page from the sitemap, so new shops are tested automatically.
 * Each one must name the shop, show a status, cite at least one external source
 * and link to the calculator.
 */
let slugs: string[] = [];

test.beforeAll(async ({}, testInfo) => {
  const baseURL = testInfo.project.use.baseURL as string;
  const api = await request.newContext({ baseURL });
  const xml = await (await api.get("sitemap.xml")).text();
  slugs = [...xml.matchAll(/\/tiendas\/([a-z0-9-]+)\/<\/loc>/g)].map(m => m[1]);
  await api.dispose();
});

test("sitemap lists at least 15 shop pages", async () => {
  expect(slugs.length).toBeGreaterThanOrEqual(15);
});

test("every shop page has a heading, status, sources and a calculator link", async ({ page }) => {
  expect(slugs.length).toBeGreaterThan(0);
  for (const slug of slugs) {
    await test.step(slug, async () => {
      const shop = await new ShopPage(page, slug).open();
      await expect(shop.heading).toHaveText(/^¿Envía .+ a Canarias\?$/);
      await expect(shop.statusBadge).toBeVisible();
      expect(await shop.sources.count(), `${slug}: sources`).toBeGreaterThan(0);
      for (const href of await shop.sources.evaluateAll(as => as.map(a => (a as HTMLAnchorElement).href))) {
        expect(href, `${slug}: source must be an external https link`).toMatch(/^https:\/\//);
      }
      await expect(shop.calculatorButton).toHaveAttribute("href", /\?origen=(peninsula|ue|no_ue)$/);
    });
  }
});
