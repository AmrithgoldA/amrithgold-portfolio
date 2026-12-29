import { ChangeEvent, FormEvent, InputHTMLAttributes, TextareaHTMLAttributes, useEffect, useRef, useState } from "react";
import { IoSendSharp } from "react-icons/io5";
import { Bounce, ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { getSocialLinks, sendEmail } from "../../api/routes/ContactRoute";
import { contactInfoType } from "../../types/contactType";
import { cn } from "../../lib/utils";
import { trackPointer, useReveal } from "../../lib/gsap";
import { SectionHeader } from "../ui/SectionHeader";
import { Button } from "../ui/Button";
import { GlowingEffect } from "../ui/aceternity/GlowingEffect";

const EMPTY_FORM: contactInfoType = { name: "", email: "", subject: "", message: "" };
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type SocialLink = { title: string; url: string };

export default function Contact() {
    const sectionRef = useRef<HTMLElement>(null);
    const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
    const [form, setForm] = useState<contactInfoType>(EMPTY_FORM);
    const [sending, setSending] = useState(false);
    const [sent, setSent] = useState(false);

    useReveal(sectionRef, [socialLinks.length]);

    useEffect(() => {
        getSocialLinks()
            .then((response: { data?: unknown } | undefined) => {
                if (Array.isArray(response?.data)) setSocialLinks(response.data as SocialLink[]);
            })
            .catch(() => null);
    }, []);

    const isValid =
        form.name.trim() !== "" && form.message.trim() !== "" && EMAIL_PATTERN.test(form.email.trim());

    const update = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { id, value } = event.target;
        setForm((previous) => ({ ...previous, [id]: value }));
    };

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        if (!isValid || sending) return;
        setSending(true);

        const promise = sendEmail(form);
        toast.promise(promise, {
            pending: "Sending your message…",
            success: "Message sent — I'll reply within 24 hours.",
            error: "Couldn't send that. Please try again.",
        });

        try {
            const response = await promise;
            if (response && response.status === 200) {
                setForm({ ...EMPTY_FORM });
                setSent(true);
                window.setTimeout(() => setSent(false), 3500);
            }
        } catch {
            // toast.promise already shows the error
        } finally {
            setSending(false);
        }
    };

    return (
        <section ref={sectionRef} className="section" id="contact">
            <div className="container-page grid gap-14 lg:grid-cols-[1fr_1fr] lg:gap-20">
                <div>
                    <SectionHeader
                        index="05"
                        eyebrow="Contact"
                        title="Let's have a chat."
                        lede="Leave your email and I'll get back to you within 24 hours."
                    />

                    <dl className="mt-12 space-y-6">
                        <div data-reveal>
                            <dt className="text-label-s uppercase text-fg-muted">Email</dt>
                            <dd className="mt-1.5">
                                <a
                                    href="mailto:goldandgold1002@gmail.com"
                                    className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat text-body-l text-fg transition-[background-size] duration-500 hover:bg-[length:100%_1px]"
                                >
                                    goldandgold1002@gmail.com
                                </a>
                            </dd>
                        </div>
                        <div data-reveal>
                            <dt className="text-label-s uppercase text-fg-muted">Working hours</dt>
                            <dd className="mt-1.5 text-body-l text-fg">9:00 AM — 6:00 PM</dd>
                        </div>
                        <div data-reveal>
                            <dt className="text-label-s uppercase text-fg-muted">Based in</dt>
                            <dd className="mt-1.5 text-body-l text-fg">Tamil Nadu, India</dd>
                        </div>
                    </dl>

                    {socialLinks.length > 0 && (
                        <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-3" data-reveal>
                            {socialLinks.map((link) => (
                                <li key={link.title}>
                                    <a
                                        href={link.url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="group inline-flex items-center gap-1 text-label-m text-fg-accent transition-colors hover:text-violet-200"
                                    >
                                        {link.title}
                                        <span aria-hidden="true" className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                                            ↗
                                        </span>
                                    </a>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <form
                    data-reveal
                    data-reveal-delay="0.1"
                    onSubmit={handleSubmit}
                    onPointerMove={trackPointer}
                    noValidate
                    className="group/form relative self-start rounded-token-lg border border-line-subtle bg-surface p-6 shadow-card sm:p-8"
                >
                    <GlowingEffect borderWidth={2} spread={50} proximity={96} />
                    <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-500 group-hover/form:opacity-100"
                        style={{ background: "radial-gradient(500px circle at var(--mx) var(--my), rgba(132,99,230,0.08), transparent 60%)" }}
                    />
                    <div className="relative space-y-5">
                        <Field label="Name" id="name">
                            <TextInput id="name" autoComplete="name" placeholder="Your name" value={form.name} onChange={update} required />
                        </Field>
                        <Field label="Email" id="email">
                            <TextInput id="email" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={update} required />
                        </Field>
                        <Field label="Subject" id="subject" optional>
                            <TextInput id="subject" placeholder="What's it about?" value={form.subject} onChange={update} />
                        </Field>
                        <Field label="Message" id="message">
                            <TextArea id="message" rows={4} placeholder="Tell me about the project…" value={form.message} onChange={update} required />
                        </Field>

                        {/* the wrapper owns the hover hint, since a disabled button gets no mouse events */}
                        <div className="group/tip relative pt-1">
                            <Button type="submit" disabled={!isValid || sending} className="w-full">
                                {sent ? (
                                    <>Message sent ✓</>
                                ) : (
                                    <>
                                        {sending ? "Sending…" : "Send message"}
                                        {sending ? (
                                            <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                                        ) : (
                                            <IoSendSharp aria-hidden="true" className="transition-transform duration-300 group-hover/button:translate-x-1" />
                                        )}
                                    </>
                                )}
                            </Button>
                            {!isValid && (
                                <span
                                    role="tooltip"
                                    className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-token-sm border border-line-subtle bg-overlay px-3 py-1.5 text-body-s text-fg-body opacity-0 shadow-card transition duration-200 group-hover/tip:translate-y-0 group-hover/tip:opacity-100"
                                >
                                    Add your name, a valid email and a message
                                </span>
                            )}
                        </div>
                    </div>
                </form>
            </div>

            <ToastContainer
                position="bottom-right"
                autoClose={5000}
                newestOnTop={false}
                closeOnClick
                pauseOnFocusLoss={false}
                draggable
                pauseOnHover={false}
                theme="dark"
                transition={Bounce}
            />
        </section>
    );
}

function Field({ label, id, optional, children }: { label: string; id: string; optional?: boolean; children: React.ReactNode }) {
    return (
        <div className="flex flex-col gap-2">
            <label htmlFor={id} className="flex items-baseline justify-between text-label-m text-fg-body">
                {label}
                {optional && <span className="text-[0.75rem] text-fg-disabled">Optional</span>}
            </label>
            {children}
        </div>
    );
}

const fieldClasses =
    "w-full rounded-token-md border border-line-subtle bg-page px-3.5 text-body-m text-fg placeholder:text-fg-disabled transition-[border-color,box-shadow] duration-300 hover:border-line focus:border-violet-300 focus:outline-none focus:ring-4 focus:ring-violet-300/15";

function TextInput({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
    return <input type="text" className={cn(fieldClasses, "h-11", className)} {...props} />;
}

function TextArea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
    return <textarea className={cn(fieldClasses, "resize-none py-3", className)} {...props} />;
}
