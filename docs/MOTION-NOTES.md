# Motion notes — Amrith Gold portfolio (refined dark redesign)

Stack: Vite · React 18 + TypeScript · GSAP (ScrollTrigger, SplitText, ScrollToPlugin, via `useGSAP`) · Framer Motion for the Aceternity UI pieces (`src/components/ui/aceternity/`) and the project detail view · Tailwind for the looping CSS effects. Helpers live in `src/lib/gsap.ts`: `useHeadingReveal`, `useReveal`, `useMagnetic`, `trackPointer`, `scrollToSection`.

## Preloader

Unchanged. A plain-CSS halo, spinning core and tilted ripple rings, held by `LoaderGate`, then the rings burst past the viewport while the backdrop dissolves into the hero.

## Nav

Based on Aceternity's **Resizable Navbar**. The bar drops in from above once the page mounts. At the top of the page it is a full-width, transparent row. After the first 40px of scroll it tightens over 700ms (a soft ease-out) into a centred frosted pill: narrower, shorter, rounded, with a hairline border, a blur and a drop shadow. The logo mark shrinks slightly and the Résumé button turns solid violet.

The logo (`BrandMark`) is a violet "AG" monogram in glassy gradient strokes on a dark disc, with a thin conic light orbiting the disc every 5s. On load the disc pops in, the A and then the G draw themselves, a soft bloom fades up behind them, and the letters of the name rise in one by one. At rest the mark floats a pixel or two and rocks 4°. On hover it makes one full turn on its vertical axis, a highlight sweeps across the disc and the letters of the name ripple. Under reduced motion it stays still and the ring stops. The pill stays in place while you scroll, so the links are always one click away. A soft highlight slides under the link for the section in view (the last section wins at the very bottom). Links scroll smoothly to their section with ScrollToPlugin, leaving room for the bar. On mobile the pill holds only the logo and the menu button. The menu wipes down with a clip-path, its numbered links rise in one by one, and it reverses at 1.6× speed on close.

## Hero

The headline is split into lines, words and characters. Characters rise out of line masks with a blur that clears, 14ms apart. The lede follows line by line, then the two buttons pop with a slight overshoot. In parallel the portrait wipes up from the bottom while the photo settles from 1.35× zoom, and its violet glow blooms behind it. A "Scroll" cue fades in last and its line loops downward.

On desktop with a mouse:
- the portrait tilts up to 10° toward the pointer;
- a soft glow trails the cursor across the backdrop;
- both buttons are magnetic.

Scrolling away, the intro lifts and fades while the photo drifts at a slower rate than the page. Behind everything, Aceternity's **Spotlight New** sweeps two pairs of violet light beams in from the top corners on a 7s loop. The beams hold still under reduced motion. A single large glow also drifts slowly on a CSS loop.

## Section headers

Shared by every section. The eyebrow rule draws left to right, the "01 — MY JOURNEY" label slides in, the title's characters rise from masks with a soft blur, and the lede lifts in last. It all plays once, when the header reaches 80% of the viewport.

## Journey

The story paragraph lights up word by word as you read down it, from 18% to full opacity, scrubbed to scroll. The desk photo opens from an inset clip-path to full bleed as it enters, and the image drifts inside its frame while it crosses the screen. The header sticks beside the text on large screens.

## Experience

The rail draws downward with scroll. Each dot it reaches lights up with a ring and a glow, and scrolling back dims them again. Cards slide in from the right on desktop and rise from below on mobile. Each card's logo pops in with a counter-rotation and an overshoot, and its role, meta and description follow in a short stagger. On hover a card lifts 4px, a soft spotlight follows the pointer inside it, and Aceternity's **Glowing Effect** traces the border nearest the cursor with a violet conic gradient. The glow is active within 64px of the card and swings to the pointer's angle over 2s. The header sticks on large screens.

## Toolkit

Two marquee rows loop in opposite directions on GSAP tweens. A fast scroll briefly speeds them up (up to 7×) and they ease back to normal. Hovering a row eases it to a stop so a card can be read or clicked. The edges fade out with a CSS mask. The rows rise in with a small overshoot. Each card's icon chip lifts slightly on hover.

## Work

Cards rise in batches as they reach 88% of the viewport. "Load more" animates only the newly added cards. Each card sits on Aceternity's **3D Pin**: on hover, or on keyboard focus, the card tips back about 40° onto a tilted plane and shrinks a little. A "View project" pill rises above it on a violet stem, and three violet rings pulse outward underneath. Leaving flattens it again. The tilt and the pulse stay off under reduced motion. Clicking flattens the card, then the detail panel springs out of the card's position into the centre of the screen, and the links, description, full tech stack and extra screenshots fade in after it. The backdrop blurs the page. Escape, the close button or a click outside shrinks it back into the card, and focus returns to the card without re-tilting it.

## Contact

Details and the form card rise in with `useReveal`. The email underline draws in on hover. Inside the form card a faint spotlight follows the pointer, and the Glowing Effect traces its border. Fields brighten their border on hover and show a violet focus ring. The submit button stays disabled until the name, a valid email and a message are filled, and while disabled a hint rises in on hover. On submit the icon becomes a spinner and the label reads "Sending…". On success the label switches to "Message sent ✓" for 3.5s, alongside the toast.

## Global

- Every GSAP effect sits inside a `prefers-reduced-motion: no-preference` match, and the resting look is plain CSS, so reduced motion skips all of it. The marquee becomes a static, horizontally scrollable row.
- Entrance tweens clear their inline transforms when they finish, so hover effects keep working.
- A ResizeObserver refreshes ScrollTrigger whenever the page height settles after the API data arrives.
- Pointer-driven effects (portrait tilt, magnetic buttons, cursor glow, Glowing Effect) only run on devices with a fine pointer that can hover.
- The Aceternity components are adapted copies, not installed packages. Their source targets React 19, Tailwind v4 and `motion`; here they import from `framer-motion` and use the violet tokens.
