import { describe, it, expect } from "vitest";
import { charForCode, calcWpm, calcAccuracy } from "@/lib/keyboard";

describe("keyboard", () => {
  it("maps physical keys to Ukrainian letters regardless of OS layout", () => {
    expect(charForCode("uk", "KeyQ", false, false)).toBe("й");
    expect(charForCode("uk", "Backslash", true, false)).toBe("Ґ");
    expect(charForCode("en", "KeyQ", true, false)).toBe("Q");
    expect(charForCode("en", "KeyA", false, true)).toBe("A");
  });
  it("computes wpm and accuracy", () => {
    expect(calcWpm(300, 60000)).toBe(60);
    expect(calcAccuracy(100, 5)).toBe(95);
  });
});
