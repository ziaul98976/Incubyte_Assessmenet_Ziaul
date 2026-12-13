import { Navigate, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

const tab = ({ isActive }: { isActive: boolean }) =>
  `rounded-full px-3.5 py-1.5 text-sm font-semibold ${isActive ? "bg-paper text-ink" : "text-paper/75 hover:text-paper"}`;

/** Signed-in shell. Visitors without a session are sent to the login page. */
export function Layout() {
  const { user, signOut } = useAuth();
  if (!user) return <Navigate to="/login" replace />;

  return (
    <>
      <header className="bg-ink text-paper">
        <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-5 py-4">
          <span className="font-display text-2xl font-extrabold">Marquee<span className="text-accent">.</span></span>
          <div className="order-last flex w-full gap-1 sm:order-none sm:w-auto">
            <NavLink to="/" end className={tab}>Events</NavLink>
            <NavLink to="/bookings" className={tab}>My bookings</NavLink>
            {user.role === "admin" && <NavLink to="/admin" className={tab}>Manage</NavLink>}
          </div>
          <span className="ml-auto text-sm text-paper/60">{user.name}</span>
          <button onClick={signOut} className="text-sm font-semibold underline underline-offset-4">Sign out</button>
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-10">
        <Outlet />
      </main>
    </>
  );
}
