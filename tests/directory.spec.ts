import { test, expect } from "@playwright/test";
import { ShopDirectoryPage, ShopFilter } from "../src/pages/ShopDirectoryPage";

test.describe("Shop directory", () => {
  let dir: ShopDirectoryPage;

  test.beforeEach(async ({ page }) => {
    dir = await new ShopDirectoryPage(page).open();
  });

  test("lists shops and forwarding services @smoke", async () => {
    await dir.expectSharedLayout();
    expect(await dir.shops.count()).toBeGreaterThanOrEqual(15);
    expect(await dir.forwarders.count()).toBeGreaterThanOrEqual(3);
  });

  test("search narrows the list (case-insensitive)", async () => {
    await dir.search.fill("ZARA");
    await expect(dir.visibleShops).toHaveCount(1);
    await expect(dir.visibleShops).toContainText("Zara");
  });

  test("a search with no match shows the empty state", async () => {
    await dir.search.fill("tienda-que-no-existe-xyz");
    await expect(dir.visibleShops).toHaveCount(0);
    await expect(dir.emptyState).toBeVisible();
  });

  for (const f of ["si", "web_canaria", "depende", "no"] as ShopFilter[]) {
    test(`filter "${f}" shows only matching shops`, async () => {
      await dir.applyFilter(f);
      const statuses = await dir.visibleStatuses();
      expect(statuses.length).toBeGreaterThan(0);
      expect(new Set(statuses)).toEqual(new Set([f]));
    });
  }

  test("filters and search combine; 'Todas' resets the filter", async () => {
    const all = await dir.shops.count();
    await dir.applyFilter("no");
    await dir.search.fill("nike");
    await expect(dir.visibleShops).toHaveCount(1);
    await dir.search.fill("");
    await dir.applyFilter("todas");
    await expect(dir.visibleShops).toHaveCount(all);
  });

  test("a shop link opens its own page", async ({ page }) => {
    await dir.shopLink("IKEA").click();
    await expect(page).toHaveURL(/\/tiendas\/ikea\/$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("¿Envía IKEA a Canarias?");
  });
});
