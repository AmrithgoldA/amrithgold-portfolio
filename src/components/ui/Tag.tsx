import { cn } from "../../lib/utils";

/** Tech-stack chip from the Figma "Tag" component. */
export function Tag({ children, className }: { children: string; className?: string }) {
    return (
        <span
            className={cn(
                "inline-flex h-7 items-center rounded-token-sm border border-line-subtle bg-raised px-2.5 text-[0.75rem] font-medium text-paper-200",
                className
            )}
        >
            {children}
        </span>
    );
}
