import { scrollToSection } from "../../lib/gsap";

export default function Footer() {
    return (
        <footer className="border-t border-line-subtle">
            <div className="container-page flex h-24 items-center justify-between text-body-s">
                <p className="text-fg-muted">© {new Date().getFullYear()} Amrith Gold</p>
                <button
                    type="button"
                    onClick={() => scrollToSection("top")}
                    className="group inline-flex items-center gap-1.5 font-medium text-fg-accent transition-colors hover:text-violet-200"
                >
                    Back to top
                    <span aria-hidden="true" className="transition-transform duration-300 group-hover:-translate-y-1">
                        ↑
                    </span>
                </button>
            </div>
        </footer>
    );
}
