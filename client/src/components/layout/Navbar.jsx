import { Menu, User, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useDemo } from "../../context/DemoContext";
import { NAV_LEFT, NAV_LINKS, NAV_RIGHT, SECTION_IDS } from "../../data/content";
import { useActiveSection } from "../../hooks/useActiveSection";
import { cx } from "../../utils/helpers";
import Button from "../ui/Button";
import Logo from "../ui/Logo";

function NavLink({ link, active }) {
  return (
    <a
      href={`#${link.id}`}
      aria-current={active ? "location" : undefined}
      className={cx(
        "text-[13px] font-medium transition-colors duration-150 hover:text-paprika",
        active ? "text-paprika" : "text-ink",
      )}
    >
      {link.label}
    </a>
  );
}

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const active = useActiveSection(SECTION_IDS);
  const { openDemo } = useDemo();
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Escape, an outside click or resizing to desktop close the mobile menu
  useEffect(() => {
    if (!menuOpen) return;
    const close = () => setMenuOpen(false);
    const onKey = (e) => e.key === "Escape" && close();
    const onClick = (e) => !e.target.closest("[data-mobile-nav]") && close();
    const onResize = () => window.matchMedia("(min-width: 1024px)").matches && close();
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
      window.removeEventListener("resize", onResize);
    };
  }, [menuOpen]);

  const handleLogout = () => {
    logout();
    navigate("/");
    setMenuOpen(false);
  };

  return (
    <header
      className={cx(
        "fixed inset-x-0 top-0 z-50 pt-[env(safe-area-inset-top,0px)] transition-[background-color,box-shadow] duration-200",
        scrolled || menuOpen ? "bg-paper/92 shadow-[0_1px_0_rgb(30_14_10/0.08)] backdrop-blur-md" : "bg-paper",
      )}
    >
      <nav className="mx-auto flex h-16 max-w-[1280px] items-center px-4 sm:px-6 lg:px-10" aria-label="Main navigation">
        {/* desktop */}
        <div className="hidden w-full items-center gap-6 lg:flex">
          <div className="flex shrink-0 items-center gap-8">
            {NAV_LEFT.map((link) => (
              <NavLink key={link.id} link={link} active={active === link.id} />
            ))}
          </div>
          <span className="h-px flex-1 bg-ink/25" aria-hidden />
          <Logo />
          <span className="h-px flex-1 bg-ink/25" aria-hidden />
          <div className="flex shrink-0 items-center gap-6">
            {/* "My profiles" scroll-link only makes sense when the section is on the page (logged-in users) */}
            {NAV_RIGHT.filter((link) => link.id !== "profiles" || isAuthenticated).map((link) => (
              <NavLink key={link.id} link={link} active={active === link.id} />
            ))}

            {isAuthenticated ? (
              <>
                <Link
                  to="/profile"
                  className="flex items-center gap-1.5 text-[13px] font-medium text-ink hover:text-paprika transition-colors"
                >
                  <User size={14} strokeWidth={1.5} />
                  {user?.username}
                </Link>
                <button
                  onClick={handleLogout}
                  className="text-[13px] font-medium text-ink-2 hover:text-bad transition-colors"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-[13px] font-medium text-ink hover:text-paprika transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  to="/signup"
                  className="rounded-lg bg-paprika px-3 py-1.5 text-[13px] font-medium text-paper hover:bg-paprika-deep transition-colors"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>

        {/* mobile */}
        <div className="relative flex w-full items-center justify-between lg:hidden" data-mobile-nav>
          <Logo />
          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
            className="flex h-10 w-10 items-center justify-center rounded-full text-ink transition-colors duration-150 hover:bg-ink/[0.06]"
          >
            {menuOpen ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
          </button>

          {menuOpen && (
            <div
              id="mobile-menu"
              className="rise-in absolute right-0 top-full mt-2 w-[min(18rem,calc(100vw-2rem))] rounded-2xl border border-line bg-card p-2 shadow-[0_12px_32px_rgb(30_14_10/0.12)]"
            >
              {NAV_LINKS.filter((link) => link.id !== "profiles" || isAuthenticated).map((link) => (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={() => setMenuOpen(false)}
                  className={cx(
                    "flex h-11 items-center rounded-xl px-3 text-[15px] hover:bg-raised",
                    active === link.id ? "text-paprika" : "text-ink",
                  )}
                >
                  {link.label}
                </a>
              ))}
              <div className="my-2 h-px bg-line" />

              {isAuthenticated ? (
                <>
                  <Link
                    to="/profile"
                    onClick={() => setMenuOpen(false)}
                    className="flex h-11 items-center gap-2 rounded-xl px-3 text-[15px] text-ink hover:bg-raised"
                  >
                    <User size={15} strokeWidth={1.5} /> My profile
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex h-11 w-full items-center rounded-xl px-3 text-[15px] text-bad hover:bg-bad-soft"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMenuOpen(false)}
                    className="flex h-11 items-center rounded-xl px-3 text-[15px] text-ink hover:bg-raised"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setMenuOpen(false)}
                    className="mt-1 flex h-11 items-center justify-center rounded-xl bg-paprika text-[15px] font-medium text-paper"
                  >
                    Sign up
                  </Link>
                </>
              )}

              <div className="my-2 h-px bg-line" />
              <Button
                onClick={() => {
                  setMenuOpen(false);
                  openDemo();
                }}
                className="w-full"
              >
                Find a restaurant
              </Button>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
