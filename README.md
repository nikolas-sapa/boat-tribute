# boat.dev — hero scene tribute

The boat.dev landing page, unmodified apart from one thing: the hero lake scene
is replaced by an original, animated pixel-art harbor — and the monument on the
island matches the visitor's timezone. The Parthenon for Athens, the Eiffel
Tower for Paris, Big Ben for London, Liberty for New York, a torii for Tokyo,
the Pyramids for Cairo, Christ the Redeemer for Rio, the Opera House for
Sydney. Pills in the corner visit the other cities; the visitor's own city is
tagged "· you".

**Why:** a demo built for the boat.dev team (an internship application).
The page content, branding, and bundled assets belong to boat.dev — this
repo exists to show what I built on top of their page, and I'll take it
down on request. Everything in `hero/scenes/` is original artwork drawn
cell by cell in code.

## Run it

```sh
cd boat.dev
python3 -m http.server 5201
# open http://localhost:5201/index.html
```

No build step, no dependencies, no network calls. Any static file server works.

## What's original vs. mirrored

| Mirrored from boat.dev (their content) | Original (this repo) |
| --- | --- |
| All page copy, layout, branding, fonts | The entire hero scene: sky, water, village, dock, ships, birds, and all 8 monuments |
| All `_next` chunks, images, SVGs | `hero/scenes/scene.js` (the whole scene, one file, ~1,600 lines) |
| The lake scene's *composition* (echoed, not copied) | The city pills + timezone detection |

## How it works

The real boat.dev hero renders its lake from a module Worker. Three tiny edits
to `index.html` neutralize that and load the tribute scene instead:

1. A `Worker` stub at the top of `<head>` — the original lake stays blank and inert.
2. Their inline lake-bootstrap script swapped for `<script src="hero/scenes/scene.js">`.
3. A small `<style>` block hiding the original lake and styling the overlay.

`scene.js` then draws everything on a 2D canvas in a chunky 6×12 px grid, using
only colors sampled from boat.dev's public palette. Static layers (sky, hills,
shore, village, monument) are pre-rendered; the dynamic layer animates boats
with wakes and bobbing pennants, birds, buoys, drifting clouds, water shimmer,
and sun glitter. The timezone → city map uses `Intl.DateTimeFormat`, with
continent-level fallbacks. `prefers-reduced-motion` renders a single static
frame.

## Limitations — being honest here

- **I don't have boat.dev's source code.** This is a static mirror of the
  public page. The scene is injected from the outside, so it's an overlay
  hack, not an integration: a `Worker` stub, one swapped script tag, a
  MutationObserver re-appending the overlay when React hydration recovers
  (and wipes injected DOM — see `scene.js`).
- **The art can be massively improved.** Each monument is drawn
  programmatically, cell by cell, in a single file. There's a working test
  harness (`hero/scenes/drafts/`) with per-monument drafts and screenshots —
  the drafts show the iteration history. With a real sprite pipeline, a
  proper build step, and access to the actual hero code, this could be far
  more detailed and far smoother.
- **No day/night, weather, or seasons.** The original scene's palette and
  mood is fixed; night mode, sunrise, fog, and holiday variants would be the
  next step.
- **Timezone coverage is coarse.** Eight cities plus continent fallbacks —
  the rest of the world defaults to Athens.
- **It's a demo, not a product.** The mirror is a snapshot; if boat.dev
  ships a new landing page, the mirror ages.

## Ideas if this were built properly

- Render the scene inside the real hero as a first-party module (no Worker
  stub, no overlay).
- A sprite/asset pipeline for the monuments instead of programmatic drawing.
- Day/night cycle tied to the visitor's local time — sunrise in Athens,
  midnight in Tokyo.
- More cities, and boats that carry the visitor between them.
