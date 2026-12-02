import type { UserRole } from "@/lib/auth-context";

export const ROLE_HOME = {
  docente: "/docente",
  estudiante: "/portal-estudiantil",
  admin: "/admin",
  editor: "/admin",
} as const satisfies Record<UserRole, string>;

const SECTION_ROLES: ReadonlyArray<readonly [prefix: string, roles: readonly UserRole[]]> = [
  ["/admin", ["admin", "editor"]],
  ["/docente", ["admin", "docente"]],
  ["/portal-estudiantil", ["admin", "editor", "docente", "estudiante"]],
];

function sectionOf(raw: string) {
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\")) return undefined;
  const pathname = raw.split(/[?#]/)[0] ?? "";
  if (pathname === "/admin/login") return undefined;
  return SECTION_ROLES.find(([prefix]) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

export type LoginDestination =
  { kind: "go"; href: string } | { kind: "denied"; href: string; home: string };

/** Decide adónde enviar a un usuario con sesión; nunca devuelve una ruta que su rol no puede abrir. */
export function resolveLoginDestination(role: UserRole, redirect?: string): LoginDestination {
  const home = ROLE_HOME[role];
  const section = redirect ? sectionOf(redirect) : undefined;
  if (!redirect || !section) return { kind: "go", href: home };
  return section[1].includes(role)
    ? { kind: "go", href: redirect }
    : { kind: "denied", href: redirect, home };
}
