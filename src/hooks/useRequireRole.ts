import { useEffect } from "react";
import { useLocation, useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth-context";

type RequiredRole = "editor" | "docente";

export function useRequireRole(required: RequiredRole): void {
  const { user, isEditor, isDocente, isLoading } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const allowed = required === "editor" ? isEditor : isDocente;

  useEffect(() => {
    if (isLoading || pathname === "/admin/login") return;
    if (required === "docente" && (!user || !allowed)) {
      navigate({
        to: "/admin/login",
        search: { redirect: pathname, reason: "requiere_docente" },
      });
      return;
    }
    if (!user) {
      navigate({ to: "/admin/login", search: { redirect: pathname } });
      return;
    }
    if (!allowed) {
      navigate({
        to: "/admin/login",
        search: { redirect: pathname, reason: "requiere_admin" },
      });
    }
  }, [user, allowed, isLoading, pathname, required, navigate]);
}

export function useRedirectOnAuth(href: string | null): void {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    if (!href || pathname !== "/admin/login") return;
    void navigate({ href, replace: true });
  }, [href, pathname, navigate]);
}
