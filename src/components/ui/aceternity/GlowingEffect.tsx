/**
 * Glowing Effect — adapted from Aceternity UI (https://ui.aceternity.com/components/glowing-effect).
 * Changes: the multicolour gradient is replaced by the violet brand ramp, it uses framer-motion's
 * `animate`, and it switches itself off on touch screens and for reduced motion (the static border stays).
 * Put it inside a `relative` container with a border radius; it follows that radius.
 */
import { CSSProperties, memo, useCallback, useEffect, useRef, useState } from "react";
import { animate } from "framer-motion";
import { cn } from "../../../lib/utils";

type GlowingEffectProps = {
    blur?: number;
    inactiveZone?: number;
    proximity?: number;
    spread?: number;
    className?: string;
    movementDuration?: number;
    borderWidth?: number;
};

const ENABLED_QUERY = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

const VIOLET_GRADIENT = `radial-gradient(circle, #e2cbff 10%, #e2cbff00 20%),
    radial-gradient(circle at 40% 40%, #a989f0 5%, #a989f000 15%),
    radial-gradient(circle at 60% 60%, #8463e6 10%, #8463e600 20%),
    radial-gradient(circle at 40% 60%, #393bb2 10%, #393bb200 20%),
    repeating-conic-gradient(
        from 236.84deg at 50% 50%,
        #e2cbff 0%,
        #a989f0 calc(25% / var(--repeating-conic-gradient-times)),
        #8463e6 calc(50% / var(--repeating-conic-gradient-times)),
        #393bb2 calc(75% / var(--repeating-conic-gradient-times)),
        #e2cbff calc(100% / var(--repeating-conic-gradient-times))
    )`;

export const GlowingEffect = memo(function GlowingEffect({
    blur = 0,
    inactiveZone = 0.01,
    proximity = 64,
    spread = 40,
    className,
    movementDuration = 2,
    borderWidth = 1,
}: GlowingEffectProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const lastPosition = useRef({ x: 0, y: 0 });
    const animationFrameRef = useRef(0);
    const [enabled, setEnabled] = useState(false);

    useEffect(() => {
        const query = window.matchMedia(ENABLED_QUERY);
        const update = () => setEnabled(query.matches);
        update();
        query.addEventListener("change", update);
        return () => query.removeEventListener("change", update);
    }, []);

    const handleMove = useCallback(
        (event?: PointerEvent | { x: number; y: number }) => {
            if (!containerRef.current) return;
            if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);

            animationFrameRef.current = requestAnimationFrame(() => {
                const element = containerRef.current;
                if (!element) return;

                const { left, top, width, height } = element.getBoundingClientRect();
                const mouseX = event?.x ?? lastPosition.current.x;
                const mouseY = event?.y ?? lastPosition.current.y;
                if (event) lastPosition.current = { x: mouseX, y: mouseY };

                const center = [left + width * 0.5, top + height * 0.5];
                const distanceFromCenter = Math.hypot(mouseX - center[0], mouseY - center[1]);
                const inactiveRadius = 0.5 * Math.min(width, height) * inactiveZone;

                if (distanceFromCenter < inactiveRadius) {
                    element.style.setProperty("--active", "0");
                    return;
                }

                const isActive =
                    mouseX > left - proximity &&
                    mouseX < left + width + proximity &&
                    mouseY > top - proximity &&
                    mouseY < top + height + proximity;

                element.style.setProperty("--active", isActive ? "1" : "0");
                if (!isActive) return;

                const currentAngle = parseFloat(element.style.getPropertyValue("--start")) || 0;
                const targetAngle = (180 * Math.atan2(mouseY - center[1], mouseX - center[0])) / Math.PI + 90;
                const angleDiff = ((targetAngle - currentAngle + 180) % 360) - 180;

                animate(currentAngle, currentAngle + angleDiff, {
                    duration: movementDuration,
                    ease: [0.16, 1, 0.3, 1],
                    onUpdate: (value) => element.style.setProperty("--start", String(value)),
                });
            });
        },
        [inactiveZone, proximity, movementDuration]
    );

    useEffect(() => {
        if (!enabled) return;

        const handleScroll = () => handleMove();
        const handlePointerMove = (event: PointerEvent) => handleMove(event);

        window.addEventListener("scroll", handleScroll, { passive: true });
        document.body.addEventListener("pointermove", handlePointerMove, { passive: true });

        return () => {
            if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
            window.removeEventListener("scroll", handleScroll);
            document.body.removeEventListener("pointermove", handlePointerMove);
        };
    }, [handleMove, enabled]);

    if (!enabled) return null;

    return (
        <div
            ref={containerRef}
            aria-hidden="true"
            style={
                {
                    "--blur": `${blur}px`,
                    "--spread": spread,
                    "--start": "0",
                    "--active": "0",
                    "--glowingeffect-border-width": `${borderWidth}px`,
                    "--repeating-conic-gradient-times": "5",
                    "--gradient": VIOLET_GRADIENT,
                } as CSSProperties
            }
            className={cn(
                "pointer-events-none absolute inset-0 z-20 rounded-[inherit] opacity-100 transition-opacity",
                blur > 0 && "blur-[var(--blur)]",
                className
            )}
        >
            <div
                className={cn(
                    "glow rounded-[inherit]",
                    'after:absolute after:inset-[calc(-1*var(--glowingeffect-border-width))] after:rounded-[inherit] after:content-[""]',
                    "after:[border:var(--glowingeffect-border-width)_solid_transparent]",
                    "after:[background:var(--gradient)] after:[background-attachment:fixed]",
                    "after:opacity-[var(--active)] after:transition-opacity after:duration-300",
                    "after:[mask-clip:padding-box,border-box]",
                    "after:[mask-composite:intersect]",
                    "after:[mask-image:linear-gradient(#0000,#0000),conic-gradient(from_calc((var(--start)-var(--spread))*1deg),#00000000_0deg,#fff,#00000000_calc(var(--spread)*2deg))]"
                )}
            />
        </div>
    );
});
