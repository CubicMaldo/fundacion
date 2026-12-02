import { describe, expect, it } from "vitest";
import { resolveLoginDestination } from "@/lib/login-redirect";

describe("resolveLoginDestination", () => {
  it("does not send a role back to a section its guard rejects", () => {
    expect(resolveLoginDestination("estudiante", "/admin")).toEqual({
      kind: "denied",
      href: "/admin",
      home: "/portal-estudiantil",
    });
    expect(resolveLoginDestination("docente", "/admin/usuarios").kind).toBe("denied");
    expect(resolveLoginDestination("editor", "/docente").kind).toBe("denied");
  });

  it("honors a redirect the role can open", () => {
    expect(resolveLoginDestination("admin", "/admin/blog?x=1")).toEqual({
      kind: "go",
      href: "/admin/blog?x=1",
    });
    expect(resolveLoginDestination("docente", "/docente/abc")).toEqual({
      kind: "go",
      href: "/docente/abc",
    });
  });

  it("falls back to the role home for missing or unsafe redirects", () => {
    expect(resolveLoginDestination("admin")).toEqual({ kind: "go", href: "/admin" });
    expect(resolveLoginDestination("estudiante", "//evil.com")).toEqual({
      kind: "go",
      href: "/portal-estudiantil",
    });
    expect(resolveLoginDestination("docente", "/admin/login")).toEqual({
      kind: "go",
      href: "/docente",
    });
  });
});
