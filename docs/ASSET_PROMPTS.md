# AI asset prompts (Google Flow)

The site works without any of these assets: every slot shows a designed fallback. Each asset you add replaces its fallback and makes the site feel more real.

**Workflow for every asset**
1. Generate a still image in Flow first (image mode).
2. For videos, use **Frames to Video** with that still as **both the first and last frame**. This is what makes the loop seamless.
3. Iterate at draft quality, then upscale the clip you like to 1080p.
4. Download the MP4 or image, run the conversions below, put the files in `public/media/`, and set `ready: true` for that slot in `src/data/site.ts`.

**Style line** to append to every prompt for consistency:
> soft natural window light, warm cream and blush-pink palette with sage-green eucalyptus and antique gold accents, editorial patisserie photography, shallow depth of field, clean and airy, no text, no logos, no people

---

## 1. Hero background loop (`hero-loop`): video, 16:9, 8 s

Sits behind the 3D cake at about 20–30% opacity, so it should be soft and low-contrast with nothing in the centre that competes with the cake.

**Step A: still (image mode, 16:9)**
> A softly lit bakery marble countertop seen from a low angle, blurred in the background: a dusting of flour floating in a beam of warm morning sunlight, a few pale pink rose petals and baby's breath at the edges of the frame, the centre of the frame left mostly empty and creamy. [style line]

**Step B: Frames to Video (first = last = the still above)**
> Locked-off static camera, no camera movement, no cuts. Fine flour particles drift slowly and gently through the sunbeam, the light shimmers very subtly, a single rose petal sways slightly. Motion is slow, calm and continuous so the clip loops seamlessly. No objects enter or leave the frame. Silent.

**Avoid:** zooms, pans, hands, steam rising continuously (it breaks the loop).

---

## 2. Footer background loop (`footer-loop`): video, 16:9, 8 s

Sits behind the chocolate-brown footer at low opacity.

**Step A: still (16:9)**
> Extreme close-up of a glossy dark chocolate ganache surface with soft, slow ripples and a gentle swirl, rich cocoa brown with warm highlights, macro food photography, studio lighting, very shallow depth of field, no text.

**Step B: Frames to Video (first = last)**
> Locked-off macro camera. The glossy chocolate surface swirls slowly in a gentle circular motion, highlights gliding across it, silky and hypnotic, continuous seamless loop, no camera movement, no cuts, no objects entering. Silent.

---

## 3. Flavour family photos: 4 stills, portrait (generate 9:16 or 3:4; cropped to 4:5)

They sit inside arch-shaped "shop window" frames in the horizontal flavour gallery. Use the same backdrop for all four so they read as a set.

**Shared setup line:**
> A single celebration cake on an antique gold pedestal cake stand, centred, against a plain warm cream wall with a soft shadow, eucalyptus sprig and baby's breath at the base, front three-quarter view at eye level. [style line]

| File | Prompt (prepend the setup line) |
|---|---|
| `flavour-classic.webp` | A tall three-layer chocolate truffle cake with a glossy dark ganache drip, topped with chocolate shards, Ferrero Rocher-style hazelnut chocolates and gold leaf flakes. |
| `flavour-fruity.webp` | A fresh fruit cream cake with smooth white whipped cream sides, crowned generously with strawberries, blueberries, raspberries and mango slices, a few mint leaves. |
| `flavour-premium.webp` | A Dubai chocolate kunafa cake: chocolate sponge with a visible bright-green pistachio cream layer and golden crispy kunafa strands on top, a slice cut out to show the layers, drizzle of melted chocolate. |
| `flavour-fusion.webp` | A rasmalai and rose cake: pale saffron-cream frosting, decorated with dried rose petals, slivered pistachios and almonds, a few small rasmalai dumplings on top, delicate saffron strands. |

**Check:** cake edges are clean, no garbled text or extra stands.

---

## 4. Optional: signature cake turntable (`cake-turntable`): video, 16:9, 8 s

Only needed if a client prefers a **real** cake over the 3D one in the scroll section. Convert it into an image sequence for scroll scrubbing.

**Step A: still (16:9)**
> A two-tier blush-pink buttercream celebration cake with a raspberry drip, fresh strawberries and pastel macarons on top, on an antique gold pedestal stand, perfectly centred, on a seamless plain light-grey studio backdrop, even soft studio lighting, front view at eye level, no text.

**Step B: Frames to Video (first = last)**
> The cake and stand rotate exactly 360 degrees on a turntable at a constant slow speed, locked-off camera, no camera movement, no zoom, lighting and background stay exactly the same, the cake keeps the same shape and decorations on all sides, seamless loop. Silent.

**Check:** the decorations on the back side match the front. If they drift, re-roll the clip, or use **Ingredients** with the Step A still as a reference.

---

## 5. Optional: social share image (`og-image.jpg`): 1200×630

> Overhead flat-lay of an assortment of a bakery's treats on a cream linen cloth: pastel macarons, chocolate-covered strawberries, cake pops, a slice of pistachio cake, cakesicles, scattered rose petals and eucalyptus, plenty of empty cream space on the left third for a title. [style line]

---

## Conversions (ffmpeg)

```bash
# Background loops → MP4 (H.264) + WebM (VP9), muted, plus a poster
ffmpeg -i in.mp4 -an -vf "scale=1920:-2,fps=30" -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -movflags +faststart public/media/hero-loop.mp4
ffmpeg -i in.mp4 -an -vf scale=1920:-2 -c:v libvpx-vp9 -b:v 0 -crf 34 -row-mt 1 public/media/hero-loop.webm
ffmpeg -i public/media/hero-loop.mp4 -frames:v 1 -q:v 3 public/media/hero-poster.jpg

# Stills → 4:5 WebP, 1200px tall
ffmpeg -i in.png -vf "crop=ih*4/5:ih,scale=-2:1200" -quality 82 public/media/flavour-classic.webp

# Turntable → 120-frame WebP sequence for canvas scrubbing
ffmpeg -i turntable.mp4 -vf "fps=15,scale=1200:-2" -c:v libwebp -quality 80 public/media/turntable/f_%04d.webp
```

If a loop has a visible seam, crossfade the last 0.5 s into the first 0.5 s with ffmpeg's `xfade` filter.
