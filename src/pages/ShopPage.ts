import { Locator, Page } from "@playwright/test";
import { BasePage } from "./BasePage";

/** A single shop page: /tiendas/<slug>/ */
export class ShopPage extends BasePage {
  readonly heading: Locator;
  readonly statusBadge: Locator;
  readonly sources: Locator;
  readonly calculatorButton: Locator;

  constructor(page: Page, readonly slug: string) {
    super(page);
    this.heading = page.getByRole("heading", { level: 1 });
    this.statusBadge = page.locator(".answer .tag");
    this.sources = page.locator("ul.src a");
    this.calculatorButton = page.getByRole("link", { name: "Abrir la calculadora" });
  }

  get path(): string {
    return `tiendas/${this.slug}/`;
  }
}
