/**
 * 3D Pin — adapted from Aceternity UI (https://ui.aceternity.com/components/3d-pin).
 * Changes: a <button> (it opens the project view) instead of a link, violet colours from the design
 * tokens, framer-motion import, keyboard focus tilts it like hover does, the tilt and pulse stay off
 * for reduced motion, and the hover pin sizes itself to the container instead of a fixed w-96.
 */
import { ReactNode, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "../../../lib/utils";

const FLAT = "translate(-50%,-50%) rotateX(0deg) scale(1)";
const TILTED = "translate(-50%,-50%) rotateX(40deg) scale(0.8)";

type PinContainerProps = {
    children: ReactNode;
    title?: string;
    className?: string;
    containerClassName?: string;
    onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
    ariaLabel?: string;
};

export function PinContainer({ children, title, className, containerClassName, onClick, ariaLabel }: PinContainerProps) {
    const reduceMotion = useReducedMotion();
    const [transform, setTransform] = useState(FLAT);

    const tilt = () => {
        if (!reduceMotion) setTransform(TILTED);
    };
    const flatten = () => setTransform(FLAT);

    return (
        <button
            type="button"
            aria-label={ariaLabel}
            aria-haspopup="dialog"
            className={cn("group/pin relative z-10 block w-full cursor-pointer text-left focus-visible:outline-none", containerClassName)}
            onMouseEnter={tilt}
            onMouseLeave={flatten}
            // keyboard focus only: focus handed back after closing the project view shouldn't tilt it
            onFocus={(event) => {
                if (event.currentTarget.matches(":focus-visible")) tilt();
            }}
            onBlur={flatten}
            onClick={(event) => {
                // land flat before the detail view measures where it opens from
                flatten();
                onClick?.(event);
            }}
        >
            <div
                style={{ perspective: "1000px", transform: "rotateX(70deg) translateZ(0deg)" }}
                className="absolute left-1/2 top-1/2 ml-[0.09375rem] mt-4 -translate-x-1/2 -translate-y-1/2"
            >
                <div
                    style={{ transform }}
                    className="gsap-pin-card absolute left-1/2 top-1/2 flex items-start justify-start overflow-hidden rounded-token-lg border border-line-subtle bg-surface p-4 shadow-card transition duration-700 group-hover/pin:border-line-accent/60 group-focus-visible/pin:border-violet-300"
                >
                    <div className={cn("relative z-10", className)}>{children}</div>
                </div>
            </div>
            <PinPerspective title={title} animate={!reduceMotion} />
        </button>
    );
}

function PinPerspective({ title, animate }: { title?: string; animate: boolean }) {
    const pulse = (delay: number) =>
        animate
            ? {
                initial: { opacity: 0, scale: 0, x: "-50%", y: "-50%" },
                animate: { opacity: [0, 1, 0.5, 0], scale: 1, z: 0 },
                transition: { duration: 6, repeat: Infinity, delay },
            }
            : { initial: { opacity: 0, x: "-50%", y: "-50%" } };

    return (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center opacity-0 transition duration-500 group-hover/pin:opacity-100 group-focus-visible/pin:opacity-100">
            <div className="h-full w-full flex-none">
                {title && (
                    <div className="absolute inset-x-0 top-0 flex justify-center">
                        <span className="relative z-10 flex items-center rounded-full bg-ink-900 px-4 py-0.5 ring-1 ring-white/10">
                            <span className="relative z-20 inline-block py-0.5 text-[0.75rem] font-bold text-fg">{title}</span>
                            <span className="absolute -bottom-0 left-[1.125rem] h-px w-[calc(100%-2.25rem)] bg-gradient-to-r from-violet-300/0 via-violet-300/90 to-violet-300/0" />
                        </span>
                    </div>
                )}

                <div
                    style={{ perspective: "1000px", transform: "rotateX(70deg) translateZ(0)" }}
                    className="absolute left-1/2 top-1/2 ml-[0.09375rem] mt-4 -translate-x-1/2 -translate-y-1/2"
                >
                    {[0, 2, 4].map((delay) => (
                        <motion.div
                            key={delay}
                            {...pulse(delay)}
                            className="absolute left-1/2 top-1/2 h-[11.25rem] w-[11.25rem] rounded-[50%] bg-violet-400/[0.12] shadow-[0_8px_16px_rgb(0_0_0/0.4)]"
                        />
                    ))}
                </div>

                <span className="absolute bottom-1/2 right-1/2 h-20 w-px translate-y-[14px] bg-gradient-to-b from-transparent to-violet-400 blur-[2px] transition-[height] duration-500 group-hover/pin:h-40" />
                <span className="absolute bottom-1/2 right-1/2 h-20 w-px translate-y-[14px] bg-gradient-to-b from-transparent to-violet-400 transition-[height] duration-500 group-hover/pin:h-40" />
                <span className="absolute bottom-1/2 right-1/2 z-40 h-[4px] w-[4px] translate-x-[1.5px] translate-y-[14px] rounded-full bg-violet-500 blur-[3px]" />
                <span className="absolute bottom-1/2 right-1/2 z-40 h-[2px] w-[2px] translate-x-[0.5px] translate-y-[14px] rounded-full bg-violet-200" />
            </div>
        </div>
    );
}
