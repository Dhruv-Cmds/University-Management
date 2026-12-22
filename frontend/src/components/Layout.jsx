import { useState } from "react";
import { NavLink, Outlet } from "react-router";
import { BookOpen, ClipboardList, LayoutDashboard, LogOut, Menu, Presentation, Users, X } from "lucide-react";
import { useAuth } from "../lib/auth";
import { Brand, IconButton } from "./ui";

const NAV = [
  { to: "/", label: "Overview", icon: LayoutDashboard },
  { to: "/students", label: "Students", icon: Users },
  { to: "/faculty", label: "Faculty", icon: Presentation },
  { to: "/courses", label: "Courses", icon: BookOpen },
  { to: "/enrollments", label: "Enrollments", icon: ClipboardList },
];

const LINKS = [
  { href: "https://dhruvcore.com", label: "Website" },
  { href: "https://github.com/Dhruv-Cmds/", label: "GitHub" },
  { href: "mailto:pd1900565@gmail.com", label: "Email" },
];

export default function Layout() {
  const { email, role, logout } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-dvh bg-canvas text-ink lg:pl-64">
      <aside className="sticky top-0 z-20 bg-navy lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-64 lg:flex-col">
        <div className="flex h-16 items-center justify-between px-5">
          <Brand />
          <IconButton
            label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="menu"
            onClick={() => setOpen(!open)}
            className="-mr-2 text-white hover:bg-white/10 lg:hidden"
          >
            {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
          </IconButton>
        </div>

        <div id="menu" className={`${open ? "flex" : "hidden"} flex-1 flex-col px-3 pb-4 lg:flex lg:pt-4`}>
          <nav aria-label="Main" className="space-y-1">
            {NAV.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-white ${
                    isActive ? "bg-white/15 text-white" : "text-white/75 hover:bg-white/10 hover:text-white"
                  }`
                }
              >
                <Icon className="size-[18px]" aria-hidden />
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-4 border-t border-white/15 pt-4 lg:mt-auto">
            <div className="flex items-center gap-2 pl-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-white" title={email ?? undefined}>
                  {email ?? "Signed in"}
                </p>
                <p className="text-sm text-white/70 capitalize">{role}</p>
              </div>
              <IconButton label="Sign out" onClick={() => logout()} className="text-white/75 hover:bg-white/10 hover:text-white">
                <LogOut className="size-[18px]" aria-hidden />
              </IconButton>
            </div>
            <div className="mt-3 flex gap-4 pl-3 text-sm">
              {LINKS.map(({ href, label }) => (
                <a
                  key={href}
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel="noreferrer"
                  className="py-1 text-white/70 underline-offset-4 hover:text-white hover:underline"
                >
                  {label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </aside>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
        <Outlet />
      </main>
    </div>
  );
}
