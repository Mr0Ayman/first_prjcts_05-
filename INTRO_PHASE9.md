# Phase 9: match the approved intro preview (home page hero)

**Reference:** `reference/intro-preview.html` (owner's approved preview; open it in a browser, use the Ordinateur / Téléphone buttons, click the stage to jump to the final frame). It is a design reference only: do not ship it and do not copy its pixel sizes literally (it scales everything from a mock "stage", so its phone text is smaller than real phone text). Match **composition, proportions, order and timing**.

**This phase replaces Phase 7 of COPILOT_BRIEF.md.** Do NOT shorten the intro. The owner likes the ~7 s pacing. Keep: tap/click/Esc/Enter to skip, once per session (`sessionStorage`), `prefers-reduced-motion` skips straight to the final state.

**Do this after Phases 4, 5 and 6 are merged** (they rewrite the same hero CSS, hero markup and `home-intro.js`). Work on the merged code.

The animation sequence already exists in the repo (`home-intro.js`, same easing and same steps as the preview). What differs is listed below. Each item says what is wrong, where, and the exact change. Items marked *(tested)* were tried in a browser.

---

## 9A. Phone: the background photo does not fill the hero *(tested)*

At 390 px wide the hero is 780-844 px tall but `.hero-bg-img` is only **259 px tall**, so the lower two thirds of the hero is flat navy. Cause: the `<img>` sits inside a `<picture>` (inline, auto height), so `height:100%` on the image resolves to auto. It only looks fine on desktop because the photo's natural height happens to exceed the hero.

Fix (add near the existing `.hero-bg-wrapper` rules):

```css
.hero-bg-wrapper picture { display: block; width: 100%; height: 100%; }
```

Verified: image height equals hero height at 390x780, 390x844, 1100x619 and 1440x900.

Keep `.hero.hero--home .hero-bg-img` at `object-position: 50% 38%` and `transform-origin: 50% 45%`. The preview uses `50% 38%` on phone as well, so change the `max-width:700px` override from `48% 40%` to `50% 38%` unless the screenshot comparison shows the minaret getting cut off.

## 9B. Headline: three stacked lines, third one gold italic

Preview: `MARRAKECH` / `SÉMINAIRE` on their own lines, then **Maison d'Hôtes** smaller, italic, gold, mixed case, wide letter-spacing. Current site: after the intro ends, the three spans flow together as "MARRAKECH SÉMINAIRE MAISON D'HÔTES" (white, all caps, no italic).

Cause: in `main.css` (`.home-hero-mask, .home-hero-line { display: contents; }` around line 2746) the masks are only block-level **during** the intro. When the intro ends the classes are removed and the headline **reflows**, which is a visible jump.

Change:
- Make `.home-hero-mask` `display:block` permanently, with `overflow:hidden` only while `html.intro-active`. Make `.home-hero-line` `display:inline-block` permanently. No `display: contents` for these, so nothing reflows when the intro finishes.
- Third line (`em.home-hero-line`): `font-style: italic; text-transform: none; letter-spacing: .16em; color: var(--gold-light); font-size: .5em;` (preview ratio is 3.6 / 7, about 0.51 of the title size).
- Title line-height about 1.04. Keep the existing responsive `clamp()` for the title size.
- Same structure on desktop and phone.

## 9C. Buttons

Preview: "Demander un devis" (filled gold) and "Nos villas" (outlined) sit **side by side**, centered, on desktop and phone. Current site (≤ some breakpoint, see `.hero-actions { flex-direction: column; align-items: flex-start }` and the `width:100%` rules around line 2013): stacked vertically, large.

Change for the **home hero only**: `.hero--home .hero-actions { flex-direction: row; flex-wrap: wrap; justify-content: center; gap: 12px; }` and drop the `width:100%` there.
Accessibility floor (do not copy the preview's tiny sizes): button text at least 12-13 px, tap target at least 44 px high, wrap to two rows if they truly do not fit.

## 9D. Timings (`src/js/home-intro.js`)

Preview timeline (ms from start; durations in brackets) vs current repo:

| Step | Preview | Repo now | Change |
|---|---|---|---|
| Logo scale/fade in | 0 [900] | 0 [900] | none |
| Name fade up | delay 400 [800] | delay 400 [800] | none |
| Gold frame draws around "Maison d'Hôtes" | **1200** [900] | 600 [900] | delay 600 → 1200 |
| "Maison d'Hôtes" text fades in | **2100** [500] | 1500 [400] | delay 1500 → 2100, duration 400 → 500 |
| Reveal: frame grows to full screen, photo clip-path opens | **3500** [1500] | 2000 [1500] | first `setTimeout` 2000 → 3500 |
| Logo + name fade out | 3500 [700] | at reveal | keep |
| Photo zoom 1.3 → 1 | 3500 [**4600**] | 2000 [3600] | duration 3600 → 4600 |
| Headline lines up (stagger 140), tagline +520, buttons +760 | **4400** [1100/900/900] | 2700 | second `setTimeout` 2700 → 4400 |
| "Tap to skip" hint fades out | 4400, delay 600 [600] | same offset | keep |
| Header pill fades in | **5700** [800] | 4000 | third `setTimeout` 4000 → 5700 |
| End / cleanup | ~7500 | 7500 | keep 7500 |

Easing stays: out = `cubic-bezier(.22,1,.36,1)`, in-out = `cubic-bezier(.76,0,.24,1)`.
Put all of these numbers in one `const T = { ... }` at the top of the file (no magic numbers scattered through the code), and make the inline head script's safety timeout in `build-static-site.mjs` use a value larger than `T.end`.

## 9E. Intro brand block on phone (≤ 700 px)

Preview: logo **above** the name, both centered (column), "MAISON D'HÔTES" in its gold frame below. Desktop: logo left, name + framed "Maison d'Hôtes" to its right. Check `.home-hero-intro__brand` at ≤ 700 px and match.

## 9F. Header over the photo (verify first)

In the preview the header pill floats **over** the photo and the photo fills the whole screen. In my render of the current build with `?nointro=1` the hero started 84 px below the top (a navy band above the photo). Verify in a real browser with the intro finished. If the header takes layout space, make it overlay the hero on the home page (absolute, then fixed on scroll as it already does) so the photo starts at the top.

---

## Acceptance

1. Screenshot the final frame of `reference/intro-preview.html` (click the stage) at desktop and phone, and the real home page (`/?nointro=1`) at **1100x619** and **390x780** (also check 390x844 and 1440x900). Composition must match: photo fills the hero, minaret and mountains in the same place, three headline lines, buttons side by side.
2. Play the intro at both sizes: sequence and order match the table above, and **there is no layout jump when it ends** (CLS 0).
3. Skip works (tap, Esc, Enter). Second visit in the same session shows no intro. With reduced motion the final state shows immediately.
4. The villa ring, header and the other pages are unchanged. `npm run build` passes.
5. One commit for this phase.
