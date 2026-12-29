/**
 * Spotlight New — adapted from Aceternity UI (https://ui.aceternity.com/components/spotlight-new).
 * Changes: violet gradients from the design tokens, framer-motion import (the project's motion
 * library), and the sweep stops for visitors who prefer reduced motion.
 */
import { motion, useReducedMotion } from "framer-motion";

type SpotlightProps = {
    gradientFirst?: string;
    gradientSecond?: string;
    gradientThird?: string;
    translateY?: number;
    width?: number;
    height?: number;
    smallWidth?: number;
    duration?: number;
    xOffset?: number;
};

export function SpotlightNew({
    gradientFirst = "radial-gradient(68.54% 68.72% at 55.02% 31.46%, hsla(266, 100%, 86%, .10) 0, hsla(258, 80%, 62%, .03) 50%, hsla(250, 70%, 45%, 0) 80%)",
    gradientSecond = "radial-gradient(50% 50% at 50% 50%, hsla(266, 100%, 86%, .07) 0, hsla(258, 80%, 62%, .02) 80%, transparent 100%)",
    gradientThird = "radial-gradient(50% 50% at 50% 50%, hsla(266, 100%, 86%, .05) 0, hsla(250, 70%, 45%, .02) 80%, transparent 100%)",
    translateY = -350,
    width = 560,
    height = 1380,
    smallWidth = 240,
    duration = 7,
    xOffset = 100,
}: SpotlightProps = {}) {
    const reduceMotion = useReducedMotion();
    const sweep = (direction: 1 | -1) =>
        reduceMotion
            ? {}
            : {
                animate: { x: [0, direction * xOffset, 0] },
                transition: { duration, repeat: Infinity, repeatType: "reverse" as const, ease: "easeInOut" },
            };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.5 }}
            className="pointer-events-none absolute inset-0 h-full w-full"
        >
            <motion.div {...sweep(1)} className="pointer-events-none absolute left-0 top-0 h-screen w-screen">
                <div
                    style={{ transform: `translateY(${translateY}px) rotate(-45deg)`, background: gradientFirst, width, height }}
                    className="absolute left-0 top-0"
                />
                <div
                    style={{ transform: "rotate(-45deg) translate(5%, -50%)", background: gradientSecond, width: smallWidth, height }}
                    className="absolute left-0 top-0 origin-top-left"
                />
                <div
                    style={{ transform: "rotate(-45deg) translate(-180%, -70%)", background: gradientThird, width: smallWidth, height }}
                    className="absolute left-0 top-0 origin-top-left"
                />
            </motion.div>

            <motion.div {...sweep(-1)} className="pointer-events-none absolute right-0 top-0 h-screen w-screen">
                <div
                    style={{ transform: `translateY(${translateY}px) rotate(45deg)`, background: gradientFirst, width, height }}
                    className="absolute right-0 top-0"
                />
                <div
                    style={{ transform: "rotate(45deg) translate(-5%, -50%)", background: gradientSecond, width: smallWidth, height }}
                    className="absolute right-0 top-0 origin-top-right"
                />
                <div
                    style={{ transform: "rotate(45deg) translate(180%, -70%)", background: gradientThird, width: smallWidth, height }}
                    className="absolute right-0 top-0 origin-top-right"
                />
            </motion.div>
        </motion.div>
    );
}
