import { ReactNode, useRef } from "react";
import { cn } from "../../lib/utils";
import { MOTION_OK, gsap, useGSAP, useHeadingReveal } from "../../lib/gsap";

type SectionHeaderProps = {
    index: string;
    eyebrow: string;
    title: ReactNode;
    lede?: ReactNode;
    className?: string;
};

/**
 * "01 — MY JOURNEY" eyebrow, display title and optional lede, from the Figma "Section Header".
 * The eyebrow rule draws in, the title rises letter by letter, then the lede lifts in.
 */
export function SectionHeader({ index, eyebrow, title, lede, className }: SectionHeaderProps) {
    const rootRef = useRef<HTMLDivElement>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);

    useHeadingReveal(titleRef);

    useGSAP(() => {
        const root = rootRef.current;
        if (!root) return;
        gsap.matchMedia().add(MOTION_OK, () => {
            const timeline = gsap.timeline({ scrollTrigger: { trigger: root, start: "top 80%", once: true } });
            timeline
                .from(root.querySelector(".gsap-eyebrow-rule"), { scaleX: 0, duration: 0.7, ease: "power3.inOut" })
                .from(root.querySelector(".gsap-eyebrow-text"), { x: -12, opacity: 0, duration: 0.5, ease: "power2.out" }, 0.25);
            const lede = root.querySelector(".gsap-lede");
            if (lede) timeline.from(lede, { y: 20, opacity: 0, duration: 0.8, ease: "power3.out", clearProps: "transform,opacity" }, 0.45);
        });
    }, { scope: rootRef });

    return (
        <div ref={rootRef} className={cn("max-w-xl", className)}>
            <p className="flex items-center gap-3 text-label-s uppercase text-fg-accent">
                <span aria-hidden="true" className="gsap-eyebrow-rule block h-px w-6 origin-left bg-violet-300" />
                <span className="gsap-eyebrow-text">
                    {index} — {eyebrow}
                </span>
            </p>
            <h2 ref={titleRef} className="mt-4 text-display-m text-fg md:text-[2.75rem]">
                {title}
            </h2>
            {lede && <p className="gsap-lede mt-5 text-body-l text-fg-muted">{lede}</p>}
        </div>
    );
}
