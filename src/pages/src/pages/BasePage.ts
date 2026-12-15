import { Page, Locator, expect } from "@playwright/test";

/** Shared layout: header navigation and footer, present on every page. */
export abstract class BasePage {
  readonly header: Locator;
  readonly footer: Locator;

  constructor(readonly page: Page) {
    this.header = page.locator("header.top");
    this.footer = page.locator("footer");
  }

  abstract get path(): string;

  async open(query = ""): Promise<this> {
    await this.page.goto(this.path + query);
    return this;
  }

  navLink(name: "Calculadora" | "Tiendas" | "Normas 2026"): Locator {
    return this.header.getByRole("link", { name, exact: true });
  }

  async expectSharedLayout(): Promise<void> {
    await expect(this.header.getByRole("link", { name: "¿Llega a Canarias?" })).toBeVisible();
    for (const name of ["Calculadora", "Tiendas", "Normas 2026"] as const) {
      await expect(this.navLink(name)).toBeVisible();
    }
    await expect(this.footer).toContainText("no es asesoramiento fiscal");
  }
}
