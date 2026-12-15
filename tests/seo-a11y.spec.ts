import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const MAIN_PAGES = ["./", "tiendas/", "normas/", "aviso-legal/"];

test.describe("SEO basics", () => {
  test("robots.txt points to the sitemap and every sitemap URL responds 200", async ({ request, baseURL }) => {
    const robots = await request.get("robots.txt");
    expect(robots.status()).toBe(200);
    expect(await robots.text()).toContain("sitemap.xml");

    const xml = await (await request.get("sitemap.xml")).text();
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
    expect(locs.length).toBeGreaterThan(10);
    for (const loc of locs) {
      // the sitemap holds production URLs; check the same path on the environment under test
      const path = new URL(loc).pathname.replace(/^\/llega-a-canarias\//, "");
      const res = await request.get(new URL(path, baseURL).toString());
      expect(res.status(), loc).toBe(200);
    }
  });

  test("main pages have unique titles, descriptions and canonical URLs", async ({ page }) => {
    const titles = new Set<string>();
    for (const p of MAIN_PAGES) {
      await page.goto(p);
      const title = await page.title();
      expect(title.length, `${p}: title`).toBeGreaterThan(10);
      titles.add(title);
      await expect(page.locator('meta[name="description"]'), p).toHaveAttribute("content", /.{40,}/);
      await expect(page.locator('link[rel="canonical"]'), p).toHaveAttribute("href", /^https:\/\/greengoga\.github\.io\/llega-a-canarias\//);
    }
    expect(titles.size).toBe(MAIN_PAGES.length);
  });

  test("unknown URLs return the custom 404 page", async ({ page }) => {
    const res = await page.goto("esta-pagina-no-existe/");
    expect(res?.status()).toBe(404);
  });
});

test.describe("Accessibility (axe-core, WCAG 2.1 A/AA)", () => {
  for (const p of MAIN_PAGES) {
    test(`no serious or critical violations on ${p}`, async ({ page }) => {
      await page.goto(p);
      const results = await new AxeBuilder({ page } as any).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      const blocking = results.violations.filter(v => v.impact === "serious" || v.impact === "critical");
      expect(blocking.map(v => `${v.id}: ${v.help} (${v.nodes.length})`)).toEqual([]);
    });
  }
});
