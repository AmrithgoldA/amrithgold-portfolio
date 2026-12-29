import { useEffect, useRef, useState } from "react";
import resumePdf from "../../assets/pdf/Amrith Gold.pdf";
import { cn } from "../../lib/utils";
import { MOTION_OK, gsap, scrollToSection, useGSAP } from "../../lib/gsap";
import { BrandMark } from "./BrandMark";

const LINKS = [
    { id: "journey", label: "Journey" },
    { id: "experience", label: "Experience" },
    { id: "projects", label: "Work" },
    { id: "contact", label: "Contact" },
];

const EASE = "ease-[cubic-bezier(0.22,1,0.36,1)]";

/**
 * Top navigation in the style of Aceternity UI's "Resizable Navbar": a full-width, transparent bar at the
 * top of the page that tightens into a centred frosted pill once you scroll, and stays there.
 * A soft highlight slides under the section being read. Below 768px the links move into a full-screen menu.
 */
export default function Nav() {
    const navRef = useRef<HTMLElement>(null);
    const pillRef = useRef<HTMLSpanElement>(null);
    const linksRef = useRef<HTMLDivElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const menuTimeline = useRef<gsap.core.Timeline>();
    const [active, setActive] = useState<string | null>(null);
    const [scrolled, setScrolled] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);

    // Entrance: the bar drops in once the loader has gone
    useGSAP(() => {
        const nav = navRef.current;
        if (!nav) return;
        gsap.matchMedia().add(MOTION_OK, () => {
            gsap.from(nav, { yPercent: -120, opacity: 0, duration: 0.9, ease: "power3.out", delay: 0.2, clearProps: "transform,opacity" });
        });
    }, { scope: navRef });

    // Which section sits under the top 40% of the screen. A plain scroll listener, because sections mount
    // lazily and change the page height; at the very bottom the last section wins even if it is short.
    useEffect(() => {
        const update = () => {
            const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
            let current: string | null = null;
            for (const { id } of LINKS) {
                const section = document.getElementById(id);
                if (section && (atBottom || section.getBoundingClientRect().top < window.innerHeight * 0.4)) current = id;
            }
            setActive(current);
            setScrolled(window.scrollY > 40);
        };
        update();
        window.addEventListener("scroll", update, { passive: true });
        window.addEventListener("resize", update);
        return () => {
            window.removeEventListener("scroll", update);
            window.removeEventListener("resize", update);
        };
    }, []);

    // Slide the highlight under the active link (re-measured when the bar resizes)
    useEffect(() => {
        const pill = pillRef.current;
        const links = linksRef.current;
        if (!pill || !links) return;
        const link = active ? links.querySelector<HTMLElement>(`[data-link="${active}"]`) : null;
        const reduce = !window.matchMedia(MOTION_OK).matches;
        if (!link) {
            gsap.to(pill, { opacity: 0, duration: 0.3 });
            return;
        }
        gsap.to(pill, { x: link.offsetLeft, width: link.offsetWidth, opacity: 1, duration: reduce ? 0 : 0.5, ease: "power3.out" });
    }, [active, scrolled]);

    // Mobile menu: the panel wipes down, then the links rise in one after another
    useGSAP(() => {
        const menu = menuRef.current;
        if (!menu) return;
        menuTimeline.current = gsap
            .timeline({ paused: true })
            .set(menu, { display: "flex" })
            .fromTo(menu, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.55, ease: "power3.inOut" })
            .from(menu.querySelectorAll(".gsap-menu-item"), { yPercent: 120, opacity: 0, duration: 0.5, ease: "power3.out", stagger: 0.06 }, 0.25);
    }, { scope: menuRef });

    useEffect(() => {
        const timeline = menuTimeline.current;
        if (!timeline) return;
        if (menuOpen) timeline.timeScale(1).play();
        else timeline.timeScale(1.6).reverse();
        document.body.style.overflow = menuOpen ? "hidden" : "";
    }, [menuOpen]);

    const go = (id: string) => {
        setMenuOpen(false);
        scrollToSection(id);
    };

    const compact = scrolled && !menuOpen;

    return (
        <>
            <header ref={navRef} className="pointer-events-none fixed inset-x-0 top-0 z-40 flex justify-center px-3">
                <nav
                    aria-label="Main"
                    className={cn(
                        "pointer-events-auto flex w-full items-center justify-between border transition-[max-width,height,margin,padding,background-color,border-color,box-shadow,border-radius] duration-700",
                        EASE,
                        compact
                            ? "mt-3 h-14 max-w-[56rem] rounded-full border-white/10 bg-ink-800/70 pl-2 pr-2 shadow-[0_16px_40px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl"
                            : "mt-0 h-[var(--nav-height)] max-w-[1200px] rounded-none border-transparent bg-transparent px-2 md:px-5"
                    )}
                >
                    <a
                        href="#top"
                        onClick={(event) => {
                            event.preventDefault();
                            go("top");
                        }}
                        className="flex items-center rounded-full pr-2"
                    >
                        <BrandMark compact={compact} />
                    </a>

                    <div ref={linksRef} className="relative hidden items-center md:flex">
                        <span
                            ref={pillRef}
                            aria-hidden="true"
                            className="pointer-events-none absolute left-0 top-0 h-full rounded-full bg-white/[0.06] opacity-0 ring-1 ring-inset ring-white/10"
                        />
                        {LINKS.map((link) => (
                            <a
                                key={link.id}
                                data-link={link.id}
                                href={`#${link.id}`}
                                onClick={(event) => {
                                    event.preventDefault();
                                    go(link.id);
                                }}
                                aria-current={active === link.id ? "true" : undefined}
                                className={cn(
                                    "relative rounded-full px-4 py-2 text-label-m transition-colors duration-300",
                                    active === link.id ? "text-fg" : "text-fg-muted hover:text-fg"
                                )}
                            >
                                {link.label}
                            </a>
                        ))}
                    </div>

                    <div className="flex items-center gap-2">
                        <a
                            href={resumePdf}
                            target="_blank"
                            rel="noreferrer"
                            className={cn(
                                "group hidden h-10 items-center gap-1.5 rounded-full px-4 text-label-m font-semibold transition-all duration-500 md:inline-flex",
                                compact
                                    ? "bg-violet-300 text-ink-900 hover:bg-violet-200 hover:shadow-glow-soft"
                                    : "border border-white/15 text-fg hover:border-violet-300/60 hover:bg-white/5"
                            )}
                        >
                            Résumé
                            <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-y-0.5">
                                ↓
                            </span>
                        </a>

                        <button
                            type="button"
                            onClick={() => setMenuOpen((open) => !open)}
                            aria-expanded={menuOpen}
                            aria-controls="mobile-menu"
                            aria-label={menuOpen ? "Close menu" : "Open menu"}
                            className="relative grid h-10 w-10 place-items-center rounded-full transition-colors hover:bg-white/5 md:hidden"
                        >
                            <span
                                className={cn(
                                    "absolute h-0.5 w-5 rounded-full bg-fg transition-transform duration-300",
                                    menuOpen ? "rotate-45" : "-translate-y-[4px]"
                                )}
                            />
                            <span
                                className={cn(
                                    "absolute h-0.5 w-5 rounded-full bg-fg transition-transform duration-300",
                                    menuOpen ? "-rotate-45" : "translate-y-[4px]"
                                )}
                            />
                        </button>
                    </div>
                </nav>
            </header>

            <div
                id="mobile-menu"
                ref={menuRef}
                className="fixed inset-0 z-30 hidden flex-col justify-between bg-page px-5 pb-10 pt-[calc(var(--nav-height)+2.5rem)] md:hidden"
            >
                <ul className="flex flex-col gap-2">
                    {LINKS.map((link, index) => (
                        <li key={link.id} className="overflow-hidden">
                            <a
                                href={`#${link.id}`}
                                onClick={(event) => {
                                    event.preventDefault();
                                    go(link.id);
                                }}
                                className="gsap-menu-item flex items-baseline gap-4 py-2 text-display-m text-fg"
                            >
                                <span className="text-label-s text-fg-accent">0{index + 1}</span>
                                {link.label}
                            </a>
                        </li>
                    ))}
                </ul>
                <div className="gsap-menu-item">
                    <a
                        href={resumePdf}
                        target="_blank"
                        rel="noreferrer"
                        className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-violet-300 font-semibold text-ink-900"
                    >
                        Download résumé ↓
                    </a>
                </div>
            </div>
        </>
    );
}
