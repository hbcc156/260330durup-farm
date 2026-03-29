import { describe, expect, it } from "vitest";
import { validateStrongPassword } from "./passwordPolicy";

describe("validateStrongPassword", () => {
  it("accepts valid password", () => {
    expect(validateStrongPassword("Abcd1234!").ok).toBe(true);
  });
  it("rejects short password", () => {
    expect(validateStrongPassword("Ab1!").ok).toBe(false);
  });
  it("rejects without digit", () => {
    expect(validateStrongPassword("Abcdefgh!").ok).toBe(false);
  });
});
