import { useEffect, useRef, useState } from "react";
import { formatDate } from "../../lib/utils";
import { getSkillsData, getCarrierDetails } from "../../api/routes/CarrierHistoryRoute";
import { localSkills, Skill } from "../../data/localSkills";
import { getLocalImage } from "../../lib/getLocalAsset";
import { JobExperience } from "../../types/carrierType";
import { CLEAR_ENTRANCE, MOTION_OK, ScrollTrigger, gsap, trackPointer, useGSAP } from "../../lib/gsap";
import { SectionHeader } from "../ui/SectionHeader";
import { GlowingEffect } from "../ui/aceternity/GlowingEffect";

type SkillWithImage = Skill & { image?: string };

const DOT_LIT = {
    backgroundColor: "#cbaef9",
    borderColor: "#cbaef9",
    boxShadow: "0 0 0 4px rgba(203, 174, 249, 0.18), 0 0 16px rgba(203, 174, 249, 0.6)",
};
const DOT_UNLIT = {
    backgroundColor: "#000319",
    borderColor: "#2e3864",
    boxShadow: "0 0 0 0px rgba(203, 174, 249, 0), 0 0 0px rgba(203, 174, 249, 0)",
};

export default function CarrerHistory() {
    const [skills, setSkills] = useState<SkillWithImage[]>([]);
    const [jobs, setJobs] = useState<JobExperience[]>([]);

    useEffect(() => {
        const loadSkills = async () => {
            const response = (await getSkillsData().catch(() => null)) as { data?: unknown } | null;
            const apiSkills: Skill[] = Array.isArray(response?.data) ? (response.data as Skill[]) : [];

            // Local skills fill in anything the database doesn't have yet (matched by name)
            const apiNames = new Set(apiSkills.map((skill) => skill.skill_name.trim().toLowerCase()));
            const missingLocal = localSkills.filter((skill) => !apiNames.has(skill.skill_name.trim().toLowerCase()));

            setSkills([...apiSkills, ...missingLocal].map((skill) => ({ ...skill, image: getLocalImage(skill.firebase_file_name) })));
        };

        const loadJobs = async () => {
            const response = (await getCarrierDetails()?.catch(() => null)) as { data?: unknown } | null;
            const items: JobExperience[] = Array.isArray(response?.data) ? (response.data as JobExperience[]) : [];
            // Nothing came back: keep the loading placeholder rather than rendering an empty list
            if (!items.length) return;
            setJobs(items.map((job) => ({ ...job, companylogo: getLocalImage(job.companylogo) || job.companylogo })));
        };

        loadSkills();
        loadJobs();
    }, []);

    return (
        <>
            <Experience jobs={jobs} />
            <Toolkit skills={skills} />
        </>
    );
}

function Experience({ jobs }: { jobs: JobExperience[] }) {
    const timelineRef = useRef<HTMLOListElement>(null);

    // The rail draws down with scroll and lights each dot it reaches; cards slide in from the right
    // (rise in on smaller screens) and their logos pop in after them. Reduced motion skips all of it.
    useGSAP(() => {
        const timeline = timelineRef.current;
        if (!timeline) return; // still showing the loading skeleton

        gsap.matchMedia().add({ isDesktop: "(min-width: 1024px)", motionOk: MOTION_OK }, (context) => {
            const { isDesktop, motionOk } = context.conditions as { isDesktop: boolean; motionOk: boolean };
            if (!motionOk) return;

            const dots = gsap.utils.toArray<HTMLElement>(timeline.querySelectorAll(".gsap-timeline-dot"));
            const fills = gsap.utils.toArray<HTMLElement>(timeline.querySelectorAll(".gsap-timeline-fill"));

            // copy: gsap.set writes tween settings into the vars object it is given
            gsap.set(dots, { ...DOT_UNLIT });
            gsap.set(fills, { scaleY: 0 });

            const line = gsap.timeline({
                scrollTrigger: { trigger: timeline, start: "top 65%", end: "bottom 55%", scrub: 0.5 },
            });
            dots.forEach((dot, index) => {
                line.to(dot, { ...DOT_LIT, duration: 0.15, ease: "none" });
                if (fills[index]) line.to(fills[index], { scaleY: 1, duration: 1, ease: "none" });
            });

            timeline.querySelectorAll<HTMLElement>(".gsap-career-card").forEach((card) => {
                gsap.timeline({
                    // the row never moves, so the card's starting offset can't skew the trigger position
                    scrollTrigger: { trigger: card.parentElement, start: "top 85%", once: true },
                })
                    .from(card, {
                        x: isDesktop ? 60 : 0,
                        y: isDesktop ? 0 : 40,
                        opacity: 0,
                        duration: 0.8,
                        ease: "power3.out",
                        clearProps: CLEAR_ENTRANCE,
                    })
                    .from(card.querySelector(".gsap-career-logo"), {
                        scale: 0.4,
                        rotate: -20,
                        opacity: 0,
                        duration: 0.6,
                        ease: "back.out(2)",
                        clearProps: CLEAR_ENTRANCE,
                    }, 0.15)
                    .from(card.querySelectorAll(".gsap-career-text > *"), {
                        y: 14,
                        opacity: 0,
                        duration: 0.5,
                        ease: "power2.out",
                        stagger: 0.06,
                        clearProps: CLEAR_ENTRANCE,
                    }, 0.2);
            });
        });
    }, { dependencies: [jobs], revertOnUpdate: true });

    return (
        // overflow-x-clip: cards sliding in from the right never add a horizontal scrollbar (and, unlike hidden, keeps sticky working)
        <section id="experience" className="section overflow-x-clip">
            <div className="container-page grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
                <div className="lg:sticky lg:top-28 lg:self-start">
                    <SectionHeader
                        index="02"
                        eyebrow="Experience"
                        title="Career history"
                        lede="From turning Figma files into React as an intern to leading front-end work as a senior engineer."
                    />
                </div>

                {jobs.length ? (
                    <ol ref={timelineRef} className="flex flex-col gap-5">
                        {jobs.map((job, index) => (
                            <li key={job.id ?? index} className="flex gap-4 sm:gap-6">
                                {/* rail: dot level with the logo's centre, line down to the next dot */}
                                <div className="relative w-3.5 shrink-0" aria-hidden="true">
                                    {index < jobs.length - 1 && (
                                        <span className="absolute left-1.5 top-[3.25rem] h-[calc(100%+1.25rem)] w-0.5 rounded-full bg-line-subtle">
                                            <span className="gsap-timeline-fill block h-full w-full origin-top rounded-full bg-gradient-to-b from-violet-200 to-violet-700 shadow-[0_0_10px_rgba(203,174,249,0.5)]" />
                                        </span>
                                    )}
                                    <span className="gsap-timeline-dot absolute left-0 top-[2.6rem] h-3.5 w-3.5 rounded-full border-2 border-violet-300 bg-violet-300 shadow-glow-accent" />
                                </div>

                                <article
                                    onPointerMove={trackPointer}
                                    className="gsap-career-card group relative min-w-0 flex-1 rounded-token-lg border border-line-subtle bg-surface p-5 transition-[transform,border-color] duration-500 hover:-translate-y-1 hover:border-line sm:p-6"
                                >
                                    {/* Aceternity glowing border, plus a soft spotlight that follows the pointer */}
                                    <GlowingEffect borderWidth={2} />
                                    <span
                                        aria-hidden="true"
                                        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                                        style={{ background: "radial-gradient(420px circle at var(--mx) var(--my), rgba(203,174,249,0.07), transparent 60%)" }}
                                    />
                                    <div className="relative flex gap-4 sm:gap-5">
                                        <img
                                            src={job.companylogo}
                                            alt=""
                                            width={56}
                                            height={56}
                                            loading="lazy"
                                            decoding="async"
                                            className="gsap-career-logo h-12 w-12 shrink-0 rounded-full bg-paper-50 object-cover sm:h-14 sm:w-14"
                                        />
                                        <div className="gsap-career-text min-w-0">
                                            <h3 className="text-heading-s text-fg sm:text-heading-m">{job.position}</h3>
                                            <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-body-s">
                                                <a
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    href={job.companyurl}
                                                    className="font-medium text-fg-accent underline-offset-4 hover:underline"
                                                >
                                                    {job.companyname}
                                                </a>
                                                <span aria-hidden="true" className="text-fg-disabled">·</span>
                                                <span className="text-fg-muted">
                                                    {formatDate(job.startdate)} — {job.enddate ? formatDate(job.enddate) : "Present"}
                                                </span>
                                            </p>
                                            <p className="mt-3 text-body-s text-fg-muted">{job.jobdescription}</p>
                                        </div>
                                    </div>
                                </article>
                            </li>
                        ))}
                    </ol>
                ) : (
                    <div className="flex flex-col gap-5" aria-busy="true" aria-label="Loading career history">
                        {[0, 1, 2].map((key) => (
                            <div key={key} className="ml-8 flex gap-5 rounded-token-lg border border-line-subtle bg-surface p-6 sm:ml-10">
                                <div className="h-14 w-14 shrink-0 animate-pulse rounded-full bg-overlay" />
                                <div className="flex-1 space-y-3">
                                    <div className="h-5 w-2/3 animate-pulse rounded-full bg-overlay" />
                                    <div className="h-4 w-1/2 animate-pulse rounded-full bg-overlay" />
                                    <div className="h-3.5 w-full animate-pulse rounded-full bg-overlay" />
                                    <div className="h-3.5 w-5/6 animate-pulse rounded-full bg-overlay" />
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}

function Toolkit({ skills }: { skills: SkillWithImage[] }) {
    const sectionRef = useRef<HTMLElement>(null);

    // Two rows loop in opposite directions. Scrolling fast speeds them up for a moment;
    // hovering a row eases it to a stop so a card can be read or clicked.
    useGSAP(() => {
        const section = sectionRef.current;
        if (!section || !skills.length) return;

        gsap.matchMedia().add(MOTION_OK, () => {
            const rows = gsap.utils.toArray<HTMLElement>(section.querySelectorAll(".gsap-marquee-row"));
            const cleanups: (() => void)[] = [];

            const loops = rows.map((row, index) => {
                const reverse = index % 2 === 1;
                const loop = gsap.fromTo(row.querySelector(".gsap-marquee-track"),
                    { xPercent: reverse ? -50 : 0 },
                    { xPercent: reverse ? 0 : -50, duration: 45, ease: "none", repeat: -1 });

                let hovered = false;
                const enter = () => {
                    hovered = true;
                    gsap.to(loop, { timeScale: 0, duration: 0.6, ease: "power2.out", overwrite: true });
                };
                const leave = () => {
                    hovered = false;
                    gsap.to(loop, { timeScale: 1, duration: 0.8, ease: "power2.in", overwrite: true });
                };
                row.addEventListener("pointerenter", enter);
                row.addEventListener("pointerleave", leave);
                cleanups.push(() => {
                    row.removeEventListener("pointerenter", enter);
                    row.removeEventListener("pointerleave", leave);
                });
                return { loop, isHovered: () => hovered };
            });

            ScrollTrigger.create({
                trigger: section,
                start: "top bottom",
                end: "bottom top",
                onUpdate: (self) => {
                    const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 350, 6);
                    loops.forEach(({ loop, isHovered }) => {
                        if (isHovered()) return;
                        gsap.killTweensOf(loop);
                        gsap.timeline()
                            .to(loop, { timeScale: boost, duration: 0.2, ease: "power1.out" })
                            .to(loop, { timeScale: 1, duration: 1.4, ease: "power2.out" });
                    });
                },
            });

            // the strip rises in with a small overshoot
            gsap.from(rows, {
                y: 40,
                opacity: 0,
                duration: 0.9,
                ease: "back.out(1.4)",
                stagger: 0.12,
                clearProps: "opacity",
                scrollTrigger: { trigger: rows[0], start: "top 90%", once: true },
            });

            return () => cleanups.forEach((cleanup) => cleanup());
        });
    }, { scope: sectionRef, dependencies: [skills.length], revertOnUpdate: true });

    const half = Math.ceil(skills.length / 2);
    const rows = [skills.slice(0, half), skills.slice(half)];

    return (
        <section ref={sectionRef} id="toolkit" className="section overflow-hidden">
            <div className="container-page">
                <SectionHeader
                    index="03"
                    eyebrow="Toolkit"
                    title="Expertise"
                    lede="The languages, frameworks and platforms I reach for — from the front of the stack to the back."
                />
            </div>

            <div className="mask-fade-x mt-14 flex flex-col gap-4">
                {skills.length
                    ? rows.map((row, rowIndex) => (
                        <div key={rowIndex} className="gsap-marquee-row no-scrollbar overflow-hidden py-1 motion-reduce:overflow-x-auto">
                            <div className="gsap-marquee-track flex w-max">
                                {[0, 1].map((copy) => (
                                    // the second copy only exists to make the loop seamless
                                    <ul key={copy} aria-hidden={copy === 1 || undefined} className={copy === 1 ? "flex motion-reduce:hidden" : "flex"}>
                                        {row.map((skill) => (
                                            <li key={skill.skill_name} className="pr-4">
                                                <SkillCard skill={skill} focusable={copy === 0} />
                                            </li>
                                        ))}
                                    </ul>
                                ))}
                            </div>
                        </div>
                    ))
                    : [0, 1].map((rowIndex) => (
                        <div key={rowIndex} className="flex gap-4 overflow-hidden px-5" aria-hidden="true">
                            {Array.from({ length: 10 }, (_, index) => (
                                <div key={index} className="h-[8.5rem] w-[8.5rem] shrink-0 animate-pulse rounded-token-md border border-line-subtle bg-surface" />
                            ))}
                        </div>
                    ))}
            </div>
        </section>
    );
}

function SkillCard({ skill, focusable }: { skill: SkillWithImage; focusable: boolean }) {
    const content = (
        <>
            <span className="grid h-14 w-14 place-items-center rounded-token-md bg-paper-50 shadow-card transition-transform duration-500 group-hover:-translate-y-1 group-hover:scale-105">
                {skill.image && (
                    <img src={skill.image} alt="" width={36} height={36} loading="lazy" decoding="async" className="h-9 w-9 object-contain" />
                )}
            </span>
            <span className="text-body-s font-medium text-paper-200 transition-colors group-hover:text-fg">{skill.skill_name}</span>
        </>
    );
    const classes =
        "group flex h-[8.5rem] w-[8.5rem] flex-col items-center justify-center gap-3 rounded-token-md border border-line-subtle bg-surface transition-[border-color,background-color] duration-300 hover:border-line-accent/60 hover:bg-raised";

    return skill.official_website ? (
        <a href={skill.official_website} target="_blank" rel="noreferrer" tabIndex={focusable ? undefined : -1} className={classes}>
            {content}
        </a>
    ) : (
        <div className={classes}>{content}</div>
    );
}
