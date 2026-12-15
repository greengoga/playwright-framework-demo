import { test, expect } from "@playwright/test";
import { CalculatorPage } from "../src/pages/CalculatorPage";
import { CASES } from "../src/data/purchases";

test.describe("Landed-cost calculator", () => {
  let calc: CalculatorPage;

  test.beforeEach(async ({ page }) => {
    calc = await new CalculatorPage(page).open();
  });

  test("page loads with shared layout and a default result @smoke", async () => {
    await calc.expectSharedLayout();
    await expect(calc.total).toBeVisible();
    await expect(calc.category.locator("option")).toHaveCount(33);
  });

  for (const c of CASES) {
    test(`${c.id} ${c.title}`, { tag: c.tags ?? [] }, async () => {
      await calc.fill(c.purchase);
      await calc.expectTotal(c.expectedTotal);
      await expect(calc.procedure).toContainText(c.procedure);
    });
  }

  test("non-EU options are shown only for non-EU origin", async () => {
    await calc.origin.selectOption("peninsula");
    await expect(calc.nonEuBlock).toBeHidden();
    await calc.origin.selectOption("no_ue");
    await expect(calc.nonEuBlock).toBeVisible();
  });

  test("IVA wrongly charged by a Peninsular shop is flagged with the amount", async () => {
    await calc.fill({ origin: "peninsula", goodsValue: 121, shipping: 0, category: "informatica", vatCharged: true });
    await expect(calc.warnings.filter({ hasText: "sin IVA" })).toContainText("21,00 €");
  });

  test("alcohol and tobacco are explicitly not supported", async () => {
    await calc.category.selectOption("alcohol_tabaco");
    await expect(calc.result).toContainText("no los cubre");
    await expect(calc.total).toHaveCount(0);
  });

  test("invalid input does not break the calculator", async () => {
    await calc.goodsValue.fill("-50");
    await calc.shipping.fill("");
    await calc.expectTotal(0);
  });
});

test.describe("Shareable calculation links", () => {
  test("a calculation encoded in the URL is restored on load @smoke", async ({ page }) => {
    const calc = await new CalculatorPage(page).open("?origen=no_ue&valor=40&envio=9.95&categoria=ropa&ncat=2");
    await expect(calc.origin).toHaveValue("no_ue");
    await calc.expectTotal(59.95);
    await expect(calc.row(/Arancel UE/)).toContainText("6,00");
    await expect(calc.row(/Tasa de gestión UE/)).toContainText("4,00");
  });
});
