import { useAuth } from "../../context/AuthContext";
import { useDemo } from "../../context/DemoContext";
import { FOOTER_LINKS } from "../../data/content";
import Button from "../ui/Button";
import Logo from "../ui/Logo";

const STACK = ["MongoDB", "Express", "React", "Node.js", "Google Places"];

export default function Footer() {
  const { openDemo } = useDemo();
  const { isAuthenticated } = useAuth();

  // Hide the "My profiles" footer link for guests (the section is not on the page)
  const visibleLinks = FOOTER_LINKS.filter(
    (link) => link.href !== "#profiles" || isAuthenticated,
  );

  return (
    <footer className="overflow-hidden bg-night text-night-ink">
      <div className="mx-auto max-w-[1280px] px-4 pt-16 sm:px-6 lg:px-10 lg:pt-20">
        <div className="grid gap-12 md:grid-cols-[1.6fr_1fr_1fr]">
          <div>
            <Logo tone="dark" />
            <p className="mt-5 max-w-[260px] text-[13px] leading-6 text-night-ink-2">
              Find any restaurant for any mood, occasion or budget — with personalised rankings wherever you are.
            </p>
          </div>

          <div>
            <h3 className="text-[13px] font-medium text-night-ink-3">
              Quick links
            </h3>
            <ul className="mt-5 space-y-3 text-[13px]">
              {visibleLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-night-ink transition-colors duration-150 hover:text-night-ink-2"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[13px] font-medium text-night-ink-3">
              Built with
            </h3>
            <ul className="mt-5 space-y-3 text-[13px] text-night-ink">
              {STACK.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-white/[0.08] pt-6 text-xs text-night-ink-3 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 DineMate AI · Photos from Unsplash</p>
          <Button variant="light" size="sm" onClick={() => openDemo()}>
            Find a restaurant
          </Button>
        </div>
      </div>

      {/* oversized wordmark bleeding off the bottom edge */}
      <p
        aria-hidden
        className="logo-type pointer-events-none mt-6 select-none whitespace-nowrap pl-4 text-[22vw] leading-[0.72] text-night-raised sm:pl-6 lg:pl-10 lg:text-[17vw]"
      >
        DineMate
      </p>
    </footer>
  );
}
