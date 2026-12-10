import { NavLink, Outlet } from "react-router";
import { cn } from "@/shared/lib/utils";

const LINKS = [
  { to: "/", label: "Inicio" },
  { to: "/employees", label: "Empleados" },
  { to: "/elections", label: "Elecciones" },
  { to: "/vote", label: "Sufragio" },
  { to: "/participation", label: "Consulta" },
];

export function AppLayout() {
  return (
    <>
      <header className="border-b border-slate-200 bg-white">
        <nav className="mx-auto flex max-w-5xl items-center gap-6 p-4">
          <NavLink key="/" to="/">
            <strong>GRUPOJAVAL</strong>
          </NavLink>

          {LINKS.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                cn(
                  "text-sm",
                  isActive ? "font-semibold text-indigo-600" : "text-slate-600",
                )
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-5xl p-4">
        <Outlet />
      </main>
    </>
  );
}
