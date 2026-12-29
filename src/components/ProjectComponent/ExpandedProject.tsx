import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FaEye, FaGithub } from "react-icons/fa";
import { Project } from "../../types/Project";
import { useOutsideClick } from "../../lib/hooks/useOutsideClick";
import { Button } from "../ui/Button";
import { Tag } from "../ui/Tag";
import { ProjectImage } from "./ProjectImage";

type ExpandedProjectProps = {
    project: Project | null;
    /** Where the clicked card sits on screen; the panel grows out of it and shrinks back into it. */
    origin: DOMRect | null;
    onClose: () => void;
};

/**
 * Project detail view, in the spirit of Aceternity UI's "Expandable Card". The 3D pin cards sit inside
 * perspective transforms, which break shared-layout morphs, so instead the panel springs out of the
 * clicked card's position and shrinks back into it; the content fades in after. Escape, the close
 * button or a click outside closes it, and focus returns to the card that opened it.
 */
export function ExpandedProject({ project, origin, onClose }: ExpandedProjectProps) {
    const panelRef = useRef<HTMLDivElement>(null);
    const closeRef = useRef<HTMLButtonElement>(null);

    useOutsideClick(panelRef, onClose);

    useEffect(() => {
        if (!project) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") onClose();
        };
        document.body.style.overflow = "hidden";
        window.addEventListener("keydown", onKeyDown);
        closeRef.current?.focus({ preventScroll: true });
        return () => {
            document.body.style.overflow = "";
            window.removeEventListener("keydown", onKeyDown);
        };
    }, [project, onClose]);

    // offset from the viewport centre to the card's centre
    const from = origin
        ? {
            x: origin.left + origin.width / 2 - window.innerWidth / 2,
            y: origin.top + origin.height / 2 - window.innerHeight / 2,
        }
        : { x: 0, y: 40 };

    return (
        <>
            <AnimatePresence>
                {project && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 bg-ink-900/75 backdrop-blur-md"
                    />
                )}
            </AnimatePresence>

            <AnimatePresence>
                {project && (
                    <div className="fixed inset-0 z-[60] grid place-items-center sm:p-6">
                        <motion.div
                            ref={panelRef}
                            initial={{ opacity: 0, scale: 0.4, ...from }}
                            animate={{ opacity: 1, scale: 1, x: 0, y: 0, transition: { type: "spring", stiffness: 260, damping: 28 } }}
                            exit={{ opacity: 0, scale: 0.4, ...from, transition: { duration: 0.3, ease: [0.4, 0, 0.2, 1] } }}
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="expanded-project-title"
                            style={{ borderRadius: 20 }}
                            className="relative flex h-full w-full max-w-[760px] flex-col overflow-hidden border border-line-subtle bg-surface shadow-lifted sm:h-auto sm:max-h-[90vh]"
                        >
                            <motion.button
                                ref={closeRef}
                                type="button"
                                onClick={onClose}
                                aria-label="Close project"
                                initial={{ opacity: 0, scale: 0.6 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, transition: { duration: 0.05 } }}
                                className="group absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-ink-900/70 backdrop-blur transition-colors hover:bg-overlay"
                            >
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="h-4 w-4 text-fg transition-transform duration-300 group-hover:rotate-90" aria-hidden="true">
                                    <path d="M18 6 6 18M6 6l12 12" />
                                </svg>
                            </motion.button>

                            <div className="relative aspect-[16/9] w-full shrink-0 overflow-hidden border-b border-line-subtle">
                                <ProjectImage src={project.images[0]} alt={`${project.title} screenshot`} className="h-full w-full rounded-none" />
                            </div>

                            <div className="no-scrollbar overflow-y-auto p-6 sm:p-8">
                                <h3 id="expanded-project-title" className="pr-6 text-heading-m text-fg">
                                    {project.title}
                                </h3>

                                <motion.div
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0, transition: { delay: 0.15, duration: 0.4 } }}
                                    exit={{ opacity: 0, transition: { duration: 0.08 } }}
                                >
                                    {(project.liveUrl || project.gitUrl) && (
                                        <div className="mt-5 flex flex-wrap gap-3">
                                            {project.liveUrl && (
                                                <Button href={project.liveUrl} target="_blank" rel="noreferrer" size="m">
                                                    <FaEye aria-hidden="true" /> Visit live site
                                                </Button>
                                            )}
                                            {project.gitUrl && (
                                                <Button href={project.gitUrl} target="_blank" rel="noreferrer" size="m" variant="secondary">
                                                    <FaGithub aria-hidden="true" /> View code
                                                </Button>
                                            )}
                                        </div>
                                    )}

                                    <p className="mt-6 text-body-m text-fg-body">{project.description}</p>

                                    <div className="mt-6 flex flex-wrap gap-2">
                                        {project.techStack.map((tech) => (
                                            <Tag key={tech}>{tech}</Tag>
                                        ))}
                                    </div>

                                    {project.images.length > 1 && (
                                        <div className="mt-8 grid gap-4 sm:grid-cols-2">
                                            {project.images.slice(1).map((image) => (
                                                <a key={image} href={image} target="_blank" rel="noreferrer" className="group block">
                                                    <ProjectImage
                                                        src={image}
                                                        alt={`${project.title} screenshot`}
                                                        className="aspect-video w-full rounded-token-md border border-line-subtle"
                                                        imgClassName="transition-transform duration-700 group-hover:scale-105"
                                                    />
                                                </a>
                                            ))}
                                        </div>
                                    )}
                                </motion.div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </>
    );
}
