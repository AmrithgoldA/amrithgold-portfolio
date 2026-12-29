import { useId, useRef } from "react";
import { cn } from "../../lib/utils";
import { MOTION_OK, gsap, useGSAP } from "../../lib/gsap";

const NAME = "Amrith Gold";
const FINE_POINTER = "(hover: hover) and (pointer: fine)";

// The monogram as strokes, so it can draw itself in: an A and a G overlapping on a 48px grid
const A = "M8 38 L17 10 L26 38 M11.6 28.5 H22.4";
const G = "M40.4 16.9 A11 11 0 1 0 43 25 H34";

/**
 * The header logo: a violet "AG" monogram drawn in glassy gradient strokes on a dark disc, ringed by a
 * slowly orbiting light, next to the name.
 *
 * Motion: the disc pops in, the A and then the G draw themselves, and the letters of the name rise in
 * after. At rest the mark floats gently. On hover it makes one full turn on its vertical axis, a highlight
 * sweeps across the disc and the letters of the name ripple. Reduced motion keeps only the still logo.
 */
export function BrandMark({ compact }: { compact: boolean }) {
    const rootRef = useRef<HTMLSpanElement>(null);
    const id = useId().replace(/:/g, "");

    useGSAP(() => {
        const root = rootRef.current;
        if (!root) return;
        const q = gsap.utils.selector(root);
        const mm = gsap.matchMedia();

        mm.add(MOTION_OK, () => {
            const float = gsap.to(q(".gsap-mark-svg"), {
                y: -1.5,
                rotation: 4,
                duration: 2.6,
                ease: "sine.inOut",
                yoyo: true,
                repeat: -1,
                paused: true,
            });

            gsap.timeline({ delay: 0.45, onComplete: () => void float.play() })
                .from(q(".gsap-mark-disc"), { scale: 0.3, opacity: 0, duration: 0.7, ease: "back.out(2)" })
                .fromTo(
                    q(".gsap-mark-path"),
                    { strokeDashoffset: 1 },
                    { strokeDashoffset: 0, duration: 0.9, ease: "power2.inOut", stagger: 0.18 },
                    0.2
                )
                .from(q(".gsap-mark-bloom"), { opacity: 0, duration: 0.8, ease: "power2.out" }, 0.8)
                .from(q(".gsap-mark-ring"), { opacity: 0, scale: 1.4, duration: 0.8, ease: "power3.out" }, 0.45)
                .from(q(".gsap-name-char"), { yPercent: 110, opacity: 0, duration: 0.6, ease: "power3.out", stagger: 0.025 }, 0.35);
        });

        mm.add(`${MOTION_OK} and ${FINE_POINTER}`, () => {
            const link = root.closest("a");
            if (!link) return;
            const spin = gsap
                .timeline({ paused: true })
                .fromTo(q(".gsap-mark-svg"), { rotationY: 0 }, { rotationY: 360, duration: 0.9, ease: "power3.inOut" })
                .fromTo(q(".gsap-mark-shine"), { xPercent: -160 }, { xPercent: 260, duration: 0.8, ease: "power2.inOut" }, 0.05);

            const onEnter = () => {
                if (!spin.isActive()) spin.restart();
                gsap.fromTo(
                    q(".gsap-name-char"),
                    { y: 0 },
                    { y: -3, duration: 0.18, ease: "power2.out", yoyo: true, repeat: 1, stagger: 0.025, overwrite: "auto" }
                );
            };
            link.addEventListener("mouseenter", onEnter);
            return () => link.removeEventListener("mouseenter", onEnter);
        });
    }, { scope: rootRef });

    return (
        <span ref={rootRef} className="flex items-center gap-3">
            <span
                className={cn(
                    "relative grid shrink-0 place-items-center transition-[width,height] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] [perspective:400px]",
                    compact ? "h-10 w-10" : "h-11 w-11"
                )}
            >
                {/* orbiting light, masked down to a 1.5px ring */}
                <span
                    aria-hidden="true"
                    className="gsap-mark-ring absolute -inset-[2px] animate-[spin_5s_linear_infinite] rounded-full bg-[conic-gradient(from_0deg,transparent_0deg,#c4b5fd_70deg,#7c3aed_120deg,transparent_180deg,transparent_360deg)] [mask:radial-gradient(farthest-side,transparent_calc(100%-1.5px),#000_calc(100%-1px))] motion-reduce:animate-none"
                />
                <span
                    aria-hidden="true"
                    className="gsap-mark-disc absolute inset-0 overflow-hidden rounded-full bg-[radial-gradient(circle_at_35%_30%,#2a2350,#0b0a1f_70%)] shadow-[0_0_18px_rgba(139,92,246,0.35),inset_0_0_0_1px_rgba(255,255,255,0.08)]"
                >
                    <span className="gsap-mark-shine absolute inset-y-0 left-0 w-1/2 -translate-x-[160%] -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent" />
                </span>
                <svg viewBox="0 0 51 48" aria-hidden="true" className="gsap-mark-svg relative h-[64%] w-[64%] overflow-visible">
                    <defs>
                        <linearGradient id={`${id}-a`} x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0" stopColor="#ede9fe" />
                            <stop offset="0.55" stopColor="#c4b5fd" />
                            <stop offset="1" stopColor="#8b5cf6" />
                        </linearGradient>
                        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0" stopColor="#ddd6fe" />
                            <stop offset="0.5" stopColor="#a78bfa" />
                            <stop offset="1" stopColor="#6d28d9" />
                        </linearGradient>
                        <filter id={`${id}-glow`} x="-30%" y="-30%" width="160%" height="160%">
                            <feGaussianBlur stdDeviation="2.2" />
                        </filter>
                    </defs>
                    <g transform="translate(0.5 0)" fill="none" strokeLinecap="round" strokeLinejoin="round">
                        {/* soft violet bloom behind the strokes */}
                        <g className="gsap-mark-bloom" filter={`url(#${id}-glow)`} opacity="0.7" stroke="#8b5cf6" strokeWidth="5">
                            <path d={A} />
                            <path d={G} />
                        </g>
                        <path className="gsap-mark-path" d={A} pathLength={1} strokeDasharray="1 1" stroke={`url(#${id}-a)`} strokeWidth="5" />
                        <path className="gsap-mark-path" d={G} pathLength={1} strokeDasharray="1 1" stroke={`url(#${id}-g)`} strokeWidth="5" />
                        {/* thin glassy highlight along the strokes */}
                        <g className="gsap-mark-bloom" stroke="white" strokeOpacity="0.45" strokeWidth="1" transform="translate(-0.6 -0.6)">
                            <path d={A} />
                            <path d={G} />
                        </g>
                    </g>
                </svg>
            </span>
            <span className="text-heading-s text-fg" aria-label={NAME}>
                <span aria-hidden="true" className="inline-flex overflow-hidden py-0.5">
                    {NAME.split("").map((char, index) => (
                        <span key={index} className="gsap-name-char inline-block whitespace-pre">
                            {char}
                        </span>
                    ))}
                </span>
            </span>
        </span>
    );
}
