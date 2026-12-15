import { Locator, Page, expect } from "@playwright/test";
import { BasePage } from "./BasePage";

export type Origin = "peninsula" | "ue" | "no_ue";

export interface Purchase {
  origin: Origin;
  goodsValue: number;
  shipping: number;
  category: string;         // option value, e.g. "ropa"
  productTypes?: number;
  courierFee?: number;
  vatCharged?: boolean;
  euChargesIncluded?: boolean;
}

/** The landed-cost calculator on the home page. */
export class CalculatorPage extends BasePage {
  get path(): string { return "./"; }
  readonly origin: Locator;
  readonly goodsValue: Locator;
  readonly shipping: Locator;
  readonly category: Locator;
  readonly productTypes: Locator;
  readonly courierFee: Locator;
  readonly vatCharged: Locator;
  readonly euChargesIncluded: Locator;
  readonly nonEuBlock: Locator;
  readonly result: Locator;
  readonly total: Locator;
  readonly procedure: Locator;
  readonly warnings: Locator;
  readonly shareButton: Locator;

  constructor(page: Page) {
    super(page);
    this.origin = page.locator("#origen");
    this.goodsValue = page.locator("#valor");
    this.shipping = page.locator("#envio");
    this.category = page.locator("#categoria");
    this.productTypes = page.locator("#ncat");
    this.courierFee = page.locator("#gestion");
    this.vatCharged = page.locator("#iva");
    this.euChargesIncluded = page.locator("#incluidos");
    this.nonEuBlock = page.locator("#bloque_no_ue");
    this.result = page.locator("#resultado");
    this.total = this.result.locator("tr.total td.num");
    this.procedure = this.result.locator(".doc");
    this.warnings = this.result.locator(".warn");
    this.shareButton = page.getByRole("button", { name: "Copiar enlace con este cálculo" });
  }

  async fill(p: Purchase): Promise<void> {
    await this.origin.selectOption(p.origin);
    await this.goodsValue.fill(String(p.goodsValue));
    await this.shipping.fill(String(p.shipping));
    await this.category.selectOption(p.category);
    await this.productTypes.fill(String(p.productTypes ?? 1));
    await this.courierFee.fill(String(p.courierFee ?? 0));
    await this.vatCharged.setChecked(!!p.vatCharged);
    if (p.origin === "no_ue") await this.euChargesIncluded.setChecked(!!p.euChargesIncluded);
  }

  /** Reads a currency cell such as "1.234,56 €" (es-ES) into a number. */
  static parseEuro(text: string): number {
    const clean = text.replace(/[^\d,.-]/g, "").replace(/\./g, "").replace(",", ".");
    return Number(clean);
  }

  async totalAmount(): Promise<number> {
    return CalculatorPage.parseEuro(await this.total.innerText());
  }

  row(label: string | RegExp): Locator {
    return this.result.locator("tr", { hasText: label });
  }

  async expectTotal(expected: number): Promise<void> {
    await expect.poll(() => this.totalAmount(), { message: "landed-cost total" }).toBeCloseTo(expected, 2);
  }
}
