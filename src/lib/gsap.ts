import type { PointerEvent as ReactPointerEvent, RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, ScrollToPlugin);

export { gsap, ScrollTrigger, SplitText, useGSAP };

/** Smoothly scrolls to a section id, leaving room for the fixed nav. */
export function scrollToSection(id: string) {
    const reduce = !window.matchMedia(MOTION_OK).matches;
    if (id === "top") {
        gsap.to(window, { scrollTo: 0, duration: reduce ? 0 : 1.1, ease: "power3.inOut" });
        return;
    }
    const target = document.getElementById(id);
    if (!target) return;
    gsap.to(window, {
        scrollTo: { y: target, offsetY: 64 },
        duration: reduce ? 0 : 1.1,
        ease: "power3.inOut",
    });
}


export const MOTION_OK = "(prefers-reduced-motion: no-preference)";

/** Inline styles set by entrance tweens are cleared when they finish, so hover effects work as before. */
export const CLEAR_ENTRANCE = "transform,opacity";

// Sections fill in from the API after mount, which moves everything below them.
// Re-measure trigger positions whenever the page height settles on a new value.
if (typeof window !== "undefined" && "ResizeObserver" in window) {
    let lastHeight = 0;
    let refreshTimer: number | undefined;

    new ResizeObserver(() => {
        const height = document.documentElement.scrollHeight;
        if (Math.abs(height - lastHeight) < 2) return;
        lastHeight = height;
        window.clearTimeout(refreshTimer);
        refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 150);
    }).observe(document.body);
}

/**
 * Reveals a section heading letter by letter as it scrolls into view.
 * Does nothing when the visitor prefers reduced motion.
 */
export function useHeadingReveal(ref: RefObject<HTMLElement>) {
    useGSAP(() => {
        const heading = ref.current;
        if (!heading) return;

        gsap.matchMedia().add(MOTION_OK, () => {
            SplitText.create(heading, {
                type: "words,chars",
                mask: "chars",
                autoSplit: true,
                // Returning the tween lets SplitText keep its progress if it re-splits (fonts, resize)
                onSplit: (split) =>
                    gsap.from(split.chars, {
                        yPercent: 100,
                        opacity: 0,
                        filter: "blur(6px)",
                        duration: 0.6,
                        ease: "power3.out",
                        stagger: 0.03,
                        scrollTrigger: { trigger: heading, start: "top 80%", once: true },
                    }),
            });
        });
    }, { scope: ref });
}

/**
 * Fades and lifts every `[data-reveal]` element inside the scope as it scrolls into view.
 * Elements sharing a batch stagger in reading order. `data-reveal-delay` adds a fixed delay.
 */
export function useReveal(ref: RefObject<HTMLElement>, dependencies: unknown[] = []) {
    useGSAP(() => {
        const root = ref.current;
        if (!root) return;

        gsap.matchMedia().add(MOTION_OK, () => {
            const items = gsap.utils.toArray<HTMLElement>(root.querySelectorAll("[data-reveal]"));
            if (!items.length) return;
            gsap.set(items, { y: 32, opacity: 0 });
            ScrollTrigger.batch(items, {
                start: "top 88%",
                once: true,
                onEnter: (batch) =>
                    gsap.to(batch, {
                        y: 0,
                        opacity: 1,
                        duration: 0.9,
                        ease: "power3.out",
                        stagger: 0.08,
                        delay: (_i, el: HTMLElement) => Number(el.dataset.revealDelay ?? 0),
                        clearProps: CLEAR_ENTRANCE,
                    }),
            });
        });
    }, { scope: ref, dependencies, revertOnUpdate: true });
}

/**
 * Pulls an element a little toward the pointer while it hovers, then springs back.
 * Only on devices with a real hover pointer.
 */
export function useMagnetic<T extends HTMLElement>(ref: RefObject<T>, strength = 0.3, enabled = true) {
    useGSAP(() => {
        const el = ref.current;
        if (!el || !enabled) return;

        gsap.matchMedia().add(`(hover: hover) and (pointer: fine) and ${MOTION_OK}`, () => {
            const xTo = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3.out" });
            const yTo = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" });

            const move = (event: PointerEvent) => {
                const rect = el.getBoundingClientRect();
                xTo((event.clientX - (rect.left + rect.width / 2)) * strength);
                yTo((event.clientY - (rect.top + rect.height / 2)) * strength);
            };
            const leave = () => {
                gsap.to(el, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1, 0.4)" });
            };

            el.addEventListener("pointermove", move);
            el.addEventListener("pointerleave", leave);
            return () => {
                el.removeEventListener("pointermove", move);
                el.removeEventListener("pointerleave", leave);
            };
        });
    }, { scope: ref });
}

/** Tracks the pointer inside an element as --mx / --my CSS variables (for spotlight borders). */
export function trackPointer(event: ReactPointerEvent<HTMLElement>) {
    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    el.style.setProperty("--my", `${event.clientY - rect.top}px`);
}
