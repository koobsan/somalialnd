import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, X, Lock } from "lucide-react";
import { useSite } from "../context/SiteContext";
import BrandLogo from "./BrandLogo";

const NAV_LINKS = [
  { label: "Home", to: "/" },
  { label: "Books", to: "/books" },
  { label: "Exams", to: "/exams" },
  { label: "Quiz", to: "/quiz" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { settings, footerLinks } = useSite();
  const socialLinks = footerLinks.filter((l) => l.category === "social" && l.enabled);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white shadow-sm">
      {/* Top Bar */}
      <div className="bg-navy-900 text-xs text-slate-200">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2 sm:px-6 lg:px-8">
          <span className="font-medium tracking-wide text-gold-400">{settings.tagline}</span>
          <div className="flex items-center gap-4">
            {socialLinks.map((item) => (
              <a
                key={item._id}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-gold-400 transition-colors"
              >
                {item.label}
              </a>
            ))}
            <Link to="/admin" className="inline-flex items-center gap-1 hover:text-white">
              <Lock className="h-3 w-3" />
              <span>login</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Nav */}
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" onClick={() => setOpen(false)}>
          <BrandLogo siteName={settings.siteName} logoUrl={settings.logoUrl} />
        </Link>

        <div className="hidden items-center gap-1 md:flex lg:gap-2">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                `rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-royal-50 font-semibold text-royal-600"
                    : "text-slate-700 hover:bg-slate-100 hover:text-navy-900"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <Link
            to="/admin/login"
            className="ml-2 rounded-lg bg-navy-900 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-800"
          >
             Login
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label="Toggle Menu"
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-navy-900 hover:bg-slate-100 md:hidden"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {/* Mobile Drawer */}
      {open && (
        <div className="border-t border-slate-100 bg-white px-4 pb-5 pt-2 md:hidden">
          <div className="flex flex-col space-y-1">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-4 py-3 text-base font-medium ${
                    isActive ? "bg-royal-50 text-royal-600" : "text-slate-700 hover:bg-slate-50"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              to="/admin/login"
              onClick={() => setOpen(false)}
              className="mt-2 rounded-lg bg-navy-900 px-4 py-3 text-center text-base font-semibold text-white"
            >
               Login
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}