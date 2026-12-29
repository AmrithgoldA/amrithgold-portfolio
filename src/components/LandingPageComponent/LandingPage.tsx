import { useRef } from "react";
import profileImage from "../../assets/images/profileImage.png";
import setupImage from "../../assets/images/SetupImage.png";
import resumePdf from "../../assets/pdf/Amrith Gold.pdf";
import { CLEAR_ENTRANCE, MOTION_OK, SplitText, gsap, scrollToSection, useGSAP } from "../../lib/gsap";
import { Button } from "../ui/Button";
import { SectionHeader } from "../ui/SectionHeader";
import { SpotlightNew } from "../ui/aceternity/SpotlightNew";

export default function LandingPage() {
    return (
        <>
            <Hero />
            <Journey />
        </>
    );
}

function Hero() {
    const heroRef = useRef<HTMLElement>(null);
    const introRef = useRef<HTMLDivElement>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);
    const ledeRef = useRef<HTMLParagraphElement>(null);
    const portraitRef = useRef<HTMLDivElement>(null);
    const glowRef = useRef<HTMLDivElement>(null);

    useGSAP(() => {
        const hero = heroRef.current;
        const intro = introRef.current;
        const title = titleRef.current;
        const lede = ledeRef.current;
        const portrait = portraitRef.current;
        if (!hero || !intro || !title || !lede || !portrait) return;

        const mm = gsap.matchMedia();

        mm.add(MOTION_OK, () => {
            // The page mounts while the boot loader is still dissolving, so this starts right away.
            // The title stays split: per-letter boxes drop kerning, so undoing it would visibly tighten the line.
            const titleSplit = SplitText.create(title, { type: "lines,words,chars", mask: "lines" });
            // Each mask is one tight line high, which cuts the bottom off letters like "g" and "p".
            // Extend it downward and pull the next line up by the same amount, so the layout doesn't move.
            gsap.set(titleSplit.masks, { paddingBottom: "0.12em", marginBottom: "-0.12em" });
            const ledeSplit = SplitText.create(lede, { type: "lines", mask: "lines" });
            const photo = portrait.querySelector("img");

            gsap.timeline({ delay: 0.35, onComplete: () => ledeSplit.revert() })
                .from(hero.querySelector(".gsap-eyebrow"), { y: 16, opacity: 0, duration: 0.6, ease: "power3.out", clearProps: CLEAR_ENTRANCE })
                .from(titleSplit.chars, {
                    yPercent: 110,
                    opacity: 0,
                    filter: "blur(8px)",
                    duration: 0.8,
                    ease: "power4.out",
                    stagger: 0.014,
                    clearProps: `${CLEAR_ENTRANCE},filter`,
                }, 0.1)
                .from(ledeSplit.lines, { yPercent: 100, opacity: 0, duration: 0.7, ease: "power3.out", stagger: 0.08 }, 0.75)
                .from(hero.querySelectorAll(".gsap-cta > *"), {
                    y: 20,
                    scale: 0.94,
                    opacity: 0,
                    duration: 0.6,
                    ease: "back.out(1.7)",
                    stagger: 0.1,
                    clearProps: CLEAR_ENTRANCE,
                }, 1.0)
                // portrait: wipes up from the bottom while the photo settles from a slight zoom
                .fromTo(portrait,
                    { clipPath: "inset(100% 0% 0% 0% round 20px)" },
                    { clipPath: "inset(0% 0% 0% 0% round 20px)", duration: 1.2, ease: "power4.inOut", clearProps: "clipPath" },
                    0.3)
                .from(photo, { scale: 1.35, duration: 1.6, ease: "power3.out" }, 0.3)
                .from(glowRef.current, { opacity: 0, scale: 0.6, duration: 1.4, ease: "power2.out" }, 0.6)
                .from(hero.querySelector(".gsap-scroll-cue"), { opacity: 0, y: -10, duration: 0.6, ease: "power2.out" }, 1.5);

            // Scroll away: the photo drifts slower than the page and the intro lifts off and fades
            gsap.to(photo, {
                yPercent: 8,
                ease: "none",
                scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
            });
            gsap.to(hero.querySelector(".gsap-scroll-cue"), {
                opacity: 0,
                ease: "none",
                scrollTrigger: { trigger: hero, start: "top top", end: "+=160", scrub: true },
            });
        });

        // Desktop pointer: the portrait tilts toward the cursor and the backdrop glow follows it
        mm.add(`(min-width: 1024px) and (hover: hover) and ${MOTION_OK}`, () => {
            gsap.set(portrait, { transformPerspective: 900 });
            const rotX = gsap.quickTo(portrait, "rotationX", { duration: 0.8, ease: "power3.out" });
            const rotY = gsap.quickTo(portrait, "rotationY", { duration: 0.8, ease: "power3.out" });
            const glow = hero.querySelector(".gsap-pointer-glow");
            const glowX = gsap.quickTo(glow, "x", { duration: 1.2, ease: "power3.out" });
            const glowY = gsap.quickTo(glow, "y", { duration: 1.2, ease: "power3.out" });

            const onMove = (event: PointerEvent) => {
                const rect = hero.getBoundingClientRect();
                const px = (event.clientX - rect.left) / rect.width - 0.5;
                const py = (event.clientY - rect.top) / rect.height - 0.5;
                rotY(px * 10);
                rotX(-py * 8);
                glowX(event.clientX - rect.left);
                glowY(event.clientY - rect.top);
            };
            const onLeave = () => {
                rotX(0);
                rotY(0);
            };
            hero.addEventListener("pointermove", onMove);
            hero.addEventListener("pointerleave", onLeave);

            gsap.to(intro, {
                y: -80,
                opacity: 0.25,
                ease: "none",
                scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
            });

            return () => {
                hero.removeEventListener("pointermove", onMove);
                hero.removeEventListener("pointerleave", onLeave);
            };
        });
    }, { scope: heroRef });

    return (
        <section ref={heroRef} id="top" className="relative isolate overflow-hidden pt-[var(--nav-height)]">
            {/* ambient backdrop: faint grid, Aceternity spotlight beams, a slow drifting glow and one that trails the pointer */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
                <div className="absolute inset-0 bg-grid-ink-600 opacity-[0.22] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_30%,#000_30%,transparent_75%)]" />
                <div className="absolute -left-40 top-1/4 h-[30rem] w-[30rem] animate-[drift_20s_ease-in-out_infinite] rounded-full bg-violet-700/20 blur-[120px]" />
                <SpotlightNew />
                <div className="gsap-pointer-glow absolute left-0 top-0 hidden h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-300/10 blur-[90px] lg:block" />
            </div>

            <div className="container-page grid items-center gap-12 pb-20 pt-12 md:pb-28 md:pt-20 lg:min-h-[calc(100svh-var(--nav-height))] lg:grid-cols-[1.3fr_0.7fr] lg:gap-14 lg:py-16">
                <div ref={introRef}>
                    <p className="gsap-eyebrow flex items-center gap-3 text-label-s uppercase text-fg-accent">
                        <span className="relative flex h-2.5 w-2.5">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-violet-300 opacity-60" />
                            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-violet-300" />
                        </span>
                        Software developer · Tamil Nadu, India
                    </p>

                    <h1
                        ref={titleRef}
                        className="mt-6 text-[2.5rem] font-black leading-[1.06] tracking-[-0.02em] text-fg sm:text-display-l lg:text-[4rem] xl:text-display-xl"
                    >
                        Hi, I'm Amrith Gold,
                        <br />
                        a self-taught
                        <br />
                        <span className="text-violet-300">software developer.</span>
                    </h1>

                    <p ref={ledeRef} className="mt-7 max-w-[34rem] text-body-l text-fg-muted">
                        Specialised in React and Node.js. Self-taught since 2022 — no mentor, no formal course — and now
                        building software independently, end to end.
                    </p>

                    <div className="gsap-cta mt-9 flex flex-col gap-3 sm:flex-row">
                        <Button magnetic onClick={() => scrollToSection("contact")}>
                            Say Hi
                            <span aria-hidden="true" className="transition-transform duration-300 group-hover/button:translate-x-1">→</span>
                        </Button>
                        <Button magnetic variant="secondary" href={resumePdf} target="_blank" rel="noreferrer">
                            Download résumé
                        </Button>
                    </div>
                </div>

                <div className="relative mx-auto w-full max-w-[24rem] lg:mr-0">
                    <div
                        ref={glowRef}
                        aria-hidden="true"
                        className="absolute inset-6 -z-10 rounded-[2rem] bg-gradient-to-br from-violet-300/50 via-violet-500/30 to-violet-700/40 blur-3xl"
                    />
                    <div
                        ref={portraitRef}
                        className="relative aspect-[4/5] overflow-hidden rounded-token-lg border border-white/10 bg-raised shadow-lifted will-change-transform"
                    >
                        <img
                            src={profileImage}
                            alt="Portrait of Amrith Gold"
                            width={640}
                            height={800}
                            {...{ fetchpriority: "high" }}
                            className="h-full w-full scale-110 object-cover"
                        />
                        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink-900/40 via-transparent to-transparent" />
                    </div>
                </div>
            </div>

            <button
                type="button"
                onClick={() => scrollToSection("journey")}
                className="gsap-scroll-cue absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 text-label-s uppercase text-fg-muted transition-colors hover:text-fg lg:flex"
            >
                Scroll
                <span className="relative block h-10 w-px overflow-hidden bg-line-subtle">
                    <span className="absolute inset-x-0 top-0 block h-1/2 animate-[scrollcue_1.8s_cubic-bezier(0.65,0,0.35,1)_infinite] bg-violet-300" />
                </span>
            </button>
        </section>
    );
}

function Journey() {
    const sectionRef = useRef<HTMLElement>(null);
    const storyRef = useRef<HTMLParagraphElement>(null);
    const photoRef = useRef<HTMLDivElement>(null);

    useGSAP(() => {
        const story = storyRef.current;
        const photo = photoRef.current;
        if (!story || !photo) return;

        gsap.matchMedia().add(MOTION_OK, () => {
            // Words light up as you read down the paragraph, scrubbed to scroll
            const split = SplitText.create(story, { type: "words", autoSplit: true });
            gsap.fromTo(split.words, { opacity: 0.18 }, {
                opacity: 1,
                ease: "none",
                stagger: 0.1,
                scrollTrigger: { trigger: story, start: "top 80%", end: "bottom 45%", scrub: 0.6 },
            });

            // Photo unveils from the centre outwards, then drifts inside its frame while it crosses the screen
            const image = photo.querySelector("img");
            gsap.fromTo(photo,
                { clipPath: "inset(12% 8% 12% 8% round 20px)" },
                {
                    clipPath: "inset(0% 0% 0% 0% round 20px)",
                    ease: "none",
                    scrollTrigger: { trigger: photo, start: "top 95%", end: "top 45%", scrub: 0.6 },
                });
            gsap.fromTo(image, { yPercent: -8 }, {
                yPercent: 8,
                ease: "none",
                scrollTrigger: { trigger: photo, start: "top bottom", end: "bottom top", scrub: true },
            });
        });
    }, { scope: sectionRef });

    return (
        <section ref={sectionRef} id="journey" className="section">
            <div className="container-page grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
                <div className="lg:sticky lg:top-28 lg:self-start">
                    <SectionHeader index="01" eyebrow="My journey" title="Persistence drives success." />
                </div>

                <div>
                    <p ref={storyRef} className="text-body-l text-fg-body md:text-[1.25rem] md:leading-[1.65]">
                        My journey began in 2022 when I decided to become a software developer, starting on my own without any
                        teacher or mentor. At that time, I had no prior knowledge of programming. I took the initiative to learn
                        something new, and it turned out to be an incredible journey. I have learned extensively from online
                        resources without taking any formal courses. Now, I specialize in React and Node.js and am capable of
                        creating software independently.
                    </p>

                    <div
                        ref={photoRef}
                        className="relative mt-12 aspect-[16/9] overflow-hidden rounded-token-lg border border-line-subtle bg-raised"
                    >
                        <img
                            src={setupImage}
                            alt="Amrith's desk setup: two monitors full of code, a laptop and a backlit keyboard"
                            width={1280}
                            height={720}
                            loading="lazy"
                            decoding="async"
                            className="photo-cool absolute inset-x-0 -top-[8%] h-[116%] w-full object-cover"
                        />
                        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-tr from-violet-700/25 via-transparent to-transparent mix-blend-color" />
                    </div>
                </div>
            </div>
        </section>
    );
}
