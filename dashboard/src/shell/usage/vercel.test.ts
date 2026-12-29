import { describe, expect, it } from "vitest";
import { VERCEL_LIMITS } from "./links";
import { parseCharges, vercelUse } from "./vercel";

const line = (service: string, quantity: number | null, unit: string | null) => JSON.stringify({ ServiceName: service, ConsumedQuantity: quantity, ConsumedUnit: unit });

describe("the Vercel usage report", () => {
  it("adds up each service over the days and skips lines it cannot read", () => {
    const text = [line("Edge Requests", 100, "Requests"), line("Edge Requests", 250, "Requests"), "not json", "", line("Pro Seat", null, null)].join("\n");
    expect(parseCharges(text)).toEqual([{ service: "Edge Requests", unit: "Requests", quantity: 350 }]);
  });
  it("matches the report to the limits and says what is used", () => {
    const charges = parseCharges(
      [line("Edge Requests", 10_000, "Requests"), line("Function Invocations", 3900, "Invocations"), line("Fast Origin Transfer", 102 * 1024 * 1024, "Bytes"), line("Fluid Active CPU", 535, "Seconds"), line("Image Optimization Transformations", 171, "Images")].join("\n"),
    );
    const rows = Object.fromEntries(vercelUse(charges).map((r) => [r.name, r.words]));
    expect(rows["Page visits"]).toBe("10K of 1M");
    expect(rows["Times the site ran"]).toBe("3.9K of 1M");
    expect(rows["Data from the server"]).toBe("0.1 GB of 10 GB");
    expect(rows["Server working time"]).toBe("9m of 4h");
    expect(rows["Photos resized"]).toBe("171 of 5K");
  });
  it("leaves out a limit the report does not name, and any unit it does not know", () => {
    expect(vercelUse([])).toEqual([]);
    expect(vercelUse([{ service: "Edge Requests", unit: "parsecs", quantity: 5 }])).toEqual([]);
    expect(VERCEL_LIMITS.every((l) => l.max > 0 && l.match.length > 0)).toBe(true);
  });
});
