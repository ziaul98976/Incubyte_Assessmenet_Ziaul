import { Navigate, NavLink, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

const tab = ({ isActive }: { isActive: boolean }) =>
  `rounded-full px-4 py-1.5 text-sm font-semibold transition-all duration-200 ${
    isActive
      ? "bg-paper text-ink shadow-sm"
      : "text-paper/75 hover:bg-white/10 hover:text-paper"
  }`;

/** Signed-in shell. Visitors without a session are sent to the login page. */
export function Layout() {
  const { user, signOut } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace />;

  const initials = user.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-ink/95 text-paper shadow-[0_10px_30px_-15px_rgb(29_24_54/0.7)] backdrop-blur-md">
        <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-5 py-3.5">
          <NavLink to="/" end className="group flex items-center gap-2 font-display text-2xl font-extrabold tracking-tight">
            <span className="inline-flex size-8 items-center justify-center rounded-xl bg-accent text-sm text-white shadow-sm transition-transform duration-200 group-hover:rotate-6">
              M
            </span>
            <span>
              Marquee<span className="text-accent">.</span>
            </span>
          </NavLink>

          <div className="order-last flex w-full gap-1.5 rounded-full bg-white/8 p-1 sm:order-none sm:w-auto">
            <NavLink to="/" end className={tab}>Events</NavLink>
            <NavLink to="/bookings" className={tab}>My bookings</NavLink>
            {user.role === "admin" && <NavLink to="/admin" className={tab}>Manage</NavLink>}
          </div>

          <div className="ml-auto flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/6 py-1 pr-3 pl-1.5">
              <span className="flex size-6 items-center justify-center rounded-full bg-gold/90 text-xs font-extrabold text-ink">
                {initials || "U"}
              </span>
              <span className="text-sm font-medium text-paper/85">{user.name}</span>
              {user.role === "admin" && (
                <span className="rounded-full bg-accent/25 px-2 py-0.5 text-[10px] font-bold tracking-wider text-gold uppercase">
                  Admin
                </span>
              )}
            </div>
            <button
              onClick={signOut}
              className="cursor-pointer rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-semibold text-paper/85 transition hover:border-white/35 hover:bg-white/10 hover:text-paper"
            >
              Sign out
            </button>
          </div>
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-10">
        <div key={location.pathname} className="animate-page">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
