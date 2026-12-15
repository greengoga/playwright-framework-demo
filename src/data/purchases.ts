import { Purchase } from "../pages/CalculatorPage";

/**
 * Data-driven cases. Expected totals are worked out by hand from the official rules
 * (they are an independent oracle, not a copy of the app's own code):
 *  - goods ≤ €150 (excluding shipping): no IGIC, H7 declaration (ATC)
 *  - perfumes/colognes: always IGIC + declaration; AIEM due at any value (ATC, OMIC)
 *  - non-EU ≤ €150: €3 duty + €2 handling fee per product type (EU 2026/382, 2026/2152)
 */
export interface Case {
  id: string;
  title: string;
  purchase: Purchase;
  expectedTotal: number;
  procedure: RegExp;
  tags?: string[];
}

export const CASES: Case[] = [
  {
    id: "TC-01", title: "Peninsula, electronics €120: exempt, H7 only",
    purchase: { origin: "peninsula", goodsValue: 120, shipping: 9.95, category: "informatica" },
    expectedTotal: 129.95, procedure: /H7/, tags: ["@smoke"],
  },
  {
    id: "TC-02", title: "Peninsula, electronics €200: IGIC 7% on goods + shipping, courier fee",
    purchase: { origin: "peninsula", goodsValue: 200, shipping: 10, category: "informatica", courierFee: 15 },
    expectedTotal: 239.7, procedure: /Declaración de importación/,
  },
  {
    id: "TC-03", title: "Non-EU clothing €40, 2 product types: €3 + €2 per type",
    purchase: { origin: "no_ue", goodsValue: 40, shipping: 9.95, category: "ropa", productTypes: 2 },
    expectedTotal: 59.95, procedure: /H7/, tags: ["@smoke"],
  },
  {
    id: "TC-04", title: "Non-EU clothing €40, EU charges already paid at checkout",
    purchase: { origin: "no_ue", goodsValue: 40, shipping: 9.95, category: "ropa", productTypes: 2, euChargesIncluded: true },
    expectedTotal: 49.95, procedure: /H7/,
  },
  {
    id: "TC-05", title: "Perfume €50: never exempt (IGIC 15%), declaration required",
    purchase: { origin: "peninsula", goodsValue: 50, shipping: 0, category: "perfume" },
    expectedTotal: 57.5, procedure: /obligatoria/,
  },
  {
    id: "TC-06", title: "Coffee €40 from the EU: AIEM 15% even under €150",
    purchase: { origin: "ue", goodsValue: 40, shipping: 5, category: "cafe" },
    expectedTotal: 51.75, procedure: /AIEM/,
  },
  {
    id: "TC-07", title: "Boundary: exactly €150 is still exempt",
    purchase: { origin: "peninsula", goodsValue: 150, shipping: 0, category: "ropa" },
    expectedTotal: 150, procedure: /H7/,
  },
  {
    id: "TC-08", title: "Boundary: €150.01 pays IGIC 3%",
    purchase: { origin: "peninsula", goodsValue: 150.01, shipping: 0, category: "ropa" },
    expectedTotal: 154.51, procedure: /Declaración de importación/,
  },
];
