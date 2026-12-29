import { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode, useRef } from "react";
import { cn } from "../../lib/utils";
import { useMagnetic } from "../../lib/gsap";

type Variant = "primary" | "secondary" | "ghost";
type Size = "m" | "l";

const base =
    "group/button relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-token-md font-semibold transition-[background-color,border-color,color,box-shadow] duration-300 disabled:cursor-not-allowed";

const variants: Record<Variant, string> = {
    primary:
        "bg-violet-300 text-ink-900 hover:bg-violet-200 hover:shadow-glow-soft disabled:bg-ink-500 disabled:text-fg-disabled disabled:shadow-none",
    secondary:
        "border border-line-accent/70 text-fg hover:border-violet-300 hover:bg-violet-500/10",
    ghost: "text-fg-accent hover:text-violet-200",
};

const sizes: Record<Size, string> = {
    m: "h-10 px-4 text-label-m",
    l: "h-12 px-5 text-[1rem]",
};

type Common = { variant?: Variant; size?: Size; magnetic?: boolean; children: ReactNode; className?: string };

type ButtonProps = Common & ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };
type LinkProps = Common & AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

/** Button from the Figma "Button" component set: Style × Size. Pass `href` for a link. */
export function Button(props: ButtonProps | LinkProps) {
    const { variant = "primary", size = "l", magnetic = false, className, children, ...rest } = props;
    const ref = useRef<HTMLElement>(null);
    useMagnetic(ref, 0.25, magnetic);

    const classes = cn(base, variants[variant], sizes[size], className);
    const content = <span className="relative z-10 inline-flex items-center gap-2">{children}</span>;

    if ("href" in rest && rest.href !== undefined) {
        return (
            <a ref={ref as React.RefObject<HTMLAnchorElement>} className={classes} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}>
                {content}
            </a>
        );
    }
    return (
        <button ref={ref as React.RefObject<HTMLButtonElement>} className={classes} {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}>
            {content}
        </button>
    );
}
