import { useCallback, useEffect, useRef, useState } from "react";
import { MotionConfig } from "framer-motion";
import { getProjectsDetails } from "../../api/routes/ProjectRoute";
import { Project } from "../../types/Project";
import { ProjectCard } from "./ProjectCard";
import { getLocalImage } from "../../lib/getLocalAsset";
import { localProjects } from "../../data/localProjects";
import { ExpandedProject } from "./ExpandedProject";
import { CLEAR_ENTRANCE, MOTION_OK, ScrollTrigger, gsap, useGSAP } from "../../lib/gsap";
import { SectionHeader } from "../ui/SectionHeader";
import { Button } from "../ui/Button";

const PAGE_SIZE = 3;
const EMPTY_PROJECT: Project = { title: "", description: "", images: [], techStack: [], priority: 0 };

export default function Projects() {
    const [active, setActive] = useState<Project | null>(null);
    const [origin, setOrigin] = useState<DOMRect | null>(null);
    const openedFrom = useRef<HTMLButtonElement | null>(null);

    const [projects, setProjects] = useState<Project[]>([EMPTY_PROJECT, EMPTY_PROJECT, EMPTY_PROJECT]);
    const [shown, setShown] = useState(PAGE_SIZE);

    const gridRef = useRef<HTMLDivElement>(null);
    const shownCount = useRef(shown);

    // Entrance: cards rise in batches as they reach the viewport
    useGSAP(() => {
        gsap.matchMedia().add(MOTION_OK, () => {
            const cards = gridRef.current?.querySelectorAll(".gsap-work-card");
            if (!cards?.length) return;

            // Trigger on the wrapper but move its inner div, so the offset never skews trigger positions
            const inner = (elements: Element[]) => elements.map((card) => card.firstElementChild);

            gsap.set(inner(Array.from(cards)), { y: 80, opacity: 0 });
            ScrollTrigger.batch(cards, {
                start: "top 88%",
                once: true,
                onEnter: (batch) => gsap.to(inner(batch), {
                    y: 0,
                    opacity: 1,
                    duration: 0.9,
                    ease: "power3.out",
                    stagger: 0.12,
                    clearProps: CLEAR_ENTRANCE,
                }),
            });
        });
    }, { dependencies: [projects], revertOnUpdate: true });

    // Load more: animate only the cards that were just added
    useGSAP(() => {
        const previous = shownCount.current;
        shownCount.current = shown;
        if (shown <= previous || !window.matchMedia(MOTION_OK).matches) return;

        const newCards = Array.from(gridRef.current?.querySelectorAll(".gsap-work-card") ?? [])
            .slice(previous)
            .map((card) => card.firstElementChild);
        gsap.from(newCards, {
            y: 60,
            opacity: 0,
            scale: 0.96,
            duration: 0.8,
            ease: "power3.out",
            stagger: 0.1,
            clearProps: CLEAR_ENTRANCE,
        });
    }, { dependencies: [shown] });

    useEffect(() => {
        const load = async () => {
            const response = (await getProjectsDetails()) as { data?: unknown } | undefined;
            const apiProjects: Project[] = Array.isArray(response?.data) ? (response.data as Project[]) : [];

            // Local projects fill in anything the database doesn't have yet (matched by title)
            const apiTitles = new Set(apiProjects.map((project) => project.title.trim().toLowerCase()));
            const missingLocal = localProjects.filter((project) => !apiTitles.has(project.title.trim().toLowerCase()));

            const merged = [...apiProjects, ...missingLocal].map((project) => ({
                ...project,
                images: project.images.map((image: string) => getLocalImage(image) || image),
            }));

            // Lower priority value shows first (priority comes back from Postgres as a string)
            merged.sort((a, b) => Number(a.priority) - Number(b.priority));
            if (merged.length) setProjects(merged);
        };
        load();
    }, []);

    const openProject = (project: Project, trigger: HTMLButtonElement) => {
        openedFrom.current = trigger;
        // the visible card, not the taller pin container around it
        setOrigin((trigger.querySelector(".gsap-pin-card") ?? trigger).getBoundingClientRect());
        setActive(project);
    };

    const closeProject = useCallback(() => {
        setActive(null);
        // hand focus back to the card that opened it, once it has morphed back
        window.setTimeout(() => openedFrom.current?.focus({ preventScroll: true }), 350);
    }, []);

    return (
        <section className="section" id="projects">
            <div className="container-page">
                <SectionHeader
                    index="04"
                    eyebrow="Selected work"
                    title="Explore my latest projects"
                    lede="Shipped products for real clients — commerce, bookings and a learning platform."
                />

                <MotionConfig reducedMotion="user">
                        <div ref={gridRef} className="mt-10 grid gap-x-6 gap-y-2 md:grid-cols-2 lg:grid-cols-3">
                            {projects.slice(0, shown).map((project, index) => (
                                <div key={project.title || index} className="gsap-work-card">
                                    <div className="h-full">
                                        <ProjectCard project={project} onOpen={openProject} />
                                    </div>
                                </div>
                            ))}
                        </div>
                        <ExpandedProject project={active} origin={origin} onClose={closeProject} />
                </MotionConfig>

                {shown < projects.length && (
                    <div className="mt-12 flex justify-center">
                        <Button variant="secondary" size="m" onClick={() => setShown((count) => count + PAGE_SIZE)}>
                            Load more projects
                        </Button>
                    </div>
                )}
            </div>
        </section>
    );
}
