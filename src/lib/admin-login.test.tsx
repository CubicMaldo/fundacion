import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import {
  Outlet,
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  useLocation,
} from "@tanstack/react-router";
import { AuthProvider, useAuth } from "@/lib/auth-context";
import { Route as AdminLoginRoute } from "@/routes/admin/login";

function TestRoot() {
  useLocation();
  return (
    <AuthProvider>
      <Outlet />
    </AuthProvider>
  );
}

function TestAdminDashboard() {
  const { user, role } = useAuth();
  return (
    <div>
      <h1>Dashboard General</h1>
      <p>{user?.email}</p>
      <p>{role}</p>
    </div>
  );
}

function TestStudentPortal() {
  return <h1>Portal Estudiantil</h1>;
}

function buildTestRouter(initialEntry: string) {
  const rootRoute = createRootRoute({ component: TestRoot });
  const LoginComponent = AdminLoginRoute.options.component!;
  const loginRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/admin/login",
    validateSearch: AdminLoginRoute.options.validateSearch!,
    component: LoginComponent,
  });
  const adminRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/admin",
    component: TestAdminDashboard,
  });
  const studentRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/portal-estudiantil",
    component: TestStudentPortal,
  });
  const adminBlogRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/admin/blog",
    component: () => <h1>Admin Blog</h1>,
  });
  const homeRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/",
    component: () => <h1>Inicio</h1>,
  });

  const routeTree = rootRoute.addChildren([
    homeRoute,
    loginRoute,
    adminRoute,
    adminBlogRoute,
    studentRoute,
  ]);
  return createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [initialEntry] }),
  });
}

describe("AdminLogin redirect and hydration stability", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("navigates to /admin after submitting credentials without infinite re-navigation loop", async () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const router = buildTestRouter("/admin/login");
    await router.load();
    render(<RouterProvider router={router} />);

    const idInput = await screen.findByLabelText(/correo o usuario administrador/i);
    const pwdInput = screen.getByLabelText(/contraseña/i);
    const submitBtn = screen.getByRole("button", { name: /ingresar al panel administrativo/i });

    fireEvent.change(idInput, { target: { value: "admin@funasf.org" } });
    fireEvent.change(pwdInput, { target: { value: "123456" } });
    fireEvent.click(submitBtn);

    await waitFor(
      () => {
        expect(router.state.location.pathname).toBe("/admin");
        expect(screen.getByText("Dashboard General")).toBeTruthy();
      },
      { timeout: 3000 },
    );

    const fromWarnings = warnSpy.mock.calls.filter((args) =>
      String(args[0]).includes("Could not find match for from"),
    );
    const maxDepthErrors = errorSpy.mock.calls.filter((args) =>
      String(args[0]).includes("Maximum update depth exceeded"),
    );

    expect(fromWarnings).toHaveLength(0);
    expect(maxDepthErrors).toHaveLength(0);
  });

  it("defers localStorage hydration until after mount so SSR and client initial renders match", async () => {
    localStorage.setItem(
      "funasf_auth_session",
      JSON.stringify({
        user: {
          id: "admin-session-id",
          email: "admin@funasf.org",
          app_metadata: {},
          user_metadata: { nombre_completo: "Administrador FUNASF (Demo)", rol: "admin" },
          aud: "authenticated",
          created_at: new Date().toISOString(),
        },
        profile: {
          id: "admin-session-id",
          email: "admin@funasf.org",
          nombre_completo: "Administrador FUNASF (Demo)",
          rol: "admin",
          avatar_url: null,
          usuario: "admin",
          activo: true,
        },
      }),
    );

    const snapshots: Array<{ isLoading: boolean; hasUser: boolean }> = [];
    function Probe() {
      const { isLoading, user } = useAuth();
      snapshots.push({ isLoading, hasUser: Boolean(user) });
      return null;
    }

    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    );

    expect(snapshots[0]).toEqual({ isLoading: true, hasUser: false });

    await waitFor(() => {
      expect(snapshots.at(-1)).toEqual({ isLoading: false, hasUser: true });
    });
  });

  it("redirects an already-stored session without looping or crashing", async () => {
    localStorage.setItem(
      "funasf_auth_session",
      JSON.stringify({
        user: {
          id: "admin-session-id",
          email: "admin@funasf.org",
          app_metadata: {},
          user_metadata: { nombre_completo: "Administrador FUNASF (Demo)", rol: "admin" },
          aud: "authenticated",
          created_at: new Date().toISOString(),
        },
        profile: {
          id: "admin-session-id",
          email: "admin@funasf.org",
          nombre_completo: "Administrador FUNASF (Demo)",
          rol: "admin",
          avatar_url: null,
          usuario: "admin",
          activo: true,
        },
      }),
    );

    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const router = buildTestRouter("/admin/login");
    await router.load();
    render(<RouterProvider router={router} />);

    await waitFor(
      () => {
        expect(router.state.location.pathname).toBe("/admin");
        expect(screen.getByText("Dashboard General")).toBeTruthy();
      },
      { timeout: 3000 },
    );

    const fromWarnings = warnSpy.mock.calls.filter((args) =>
      String(args[0]).includes("Could not find match for from"),
    );
    const maxDepthErrors = errorSpy.mock.calls.filter((args) =>
      String(args[0]).includes("Maximum update depth exceeded"),
    );

    expect(fromWarnings).toHaveLength(0);
    expect(maxDepthErrors).toHaveLength(0);
  });

  it("honors redirect query param on login without overwriting it with default role home", async () => {
    const router = buildTestRouter("/admin/login?redirect=%2Fadmin%2Fblog");
    await router.load();
    render(<RouterProvider router={router} />);

    const idInput = await screen.findByLabelText(/correo o usuario administrador/i);
    const pwdInput = screen.getByLabelText(/contraseña/i);
    fireEvent.change(idInput, { target: { value: "admin@funasf.org" } });
    fireEvent.change(pwdInput, { target: { value: "123456" } });
    fireEvent.click(screen.getByRole("button", { name: /ingresar al panel administrativo/i }));

    await waitFor(
      () => {
        expect(router.state.location.pathname).toBe("/admin/blog");
        expect(screen.getByText("Admin Blog")).toBeTruthy();
      },
      { timeout: 3000 },
    );
  });

  it("navigates student login cleanly to /portal-estudiantil", async () => {
    const router = buildTestRouter("/admin/login?portal=estudiante");
    await router.load();
    render(<RouterProvider router={router} />);

    const idInput = await screen.findByLabelText(/usuario o correo de estudiante/i);
    const pwdInput = screen.getByLabelText(/contraseña/i);
    fireEvent.change(idInput, { target: { value: "estudiante.demo" } });
    fireEvent.change(pwdInput, { target: { value: "123456" } });
    fireEvent.click(screen.getByRole("button", { name: /ingresar a mi expediente/i }));

    await waitFor(
      () => {
        expect(router.state.location.pathname).toBe("/portal-estudiantil");
        expect(screen.getByText("Portal Estudiantil")).toBeTruthy();
      },
      { timeout: 3000 },
    );
  });
});
