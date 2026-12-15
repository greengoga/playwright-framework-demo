import { Locator, Page } from "@playwright/test";
import { BasePage } from "./BasePage";

export type ShopFilter = "todas" | "si" | "web_canaria" | "depende" | "no";

/** The "which shops ship to Canarias" directory. */
export class ShopDirectoryPage extends BasePage {
  get path(): string { return "tiendas/"; }
  readonly search: Locator;
  readonly shops: Locator;
  readonly visibleShops: Locator;
  readonly emptyState: Locator;
  readonly forwarders: Locator;

  constructor(page: Page) {
    super(page);
    this.search = page.getByRole("searchbox", { name: "Buscar tienda" });
    this.shops = page.locator("#lista .shop");
    this.visibleShops = page.locator("#lista .shop:visible");
    this.emptyState = page.locator("#vacio");
    this.forwarders = page.locator("#reenvio li");
  }

  filter(f: ShopFilter): Locator {
    return this.page.locator(`button.chip[data-f="${f}"]`);
  }

  async applyFilter(f: ShopFilter): Promise<void> {
    await this.filter(f).click();
  }

  async visibleStatuses(): Promise<string[]> {
    return this.visibleShops.evaluateAll(els => els.map(e => (e as HTMLElement).dataset.estado ?? ""));
  }

  shopLink(name: string): Locator {
    return this.page.locator("#lista").getByRole("link", { name });
  }
}
