# Nvidia Chief Seen as Target of Chinese Spy Plot — a visual redesign

A redesign study of a New York Times article (Oct. 29, 2026) with my own graphics and scroll-driven motion system.
Not affiliated with The New York Times. Original reporting © The New York Times.

By Ryan Jang — [giseokryanjang.com](https://giseokryanjang.com/)

## Run it

Open `index.html` through any static server (the videos need to load over http), e.g.

```
python3 -m http.server
```

then visit `http://localhost:8000`.

## Files

```
index.html   markup
style.css    all styles (black page, white text; tokens in :root)
script.js    scroll-scrub engine, hand-drawn annotations, text hover, chip-route graphic, neon band
images/
  chip-vertical.mp4   opening 3D chip (scrubbed by scroll)
  alice-huang.mp4     Alice Huang line portrait, red
  jensen-huang.mp4    Jensen Huang line portrait, NVIDIA green
  donald-trump.mp4    Donald Trump line portrait, blue / red / white
  cheat-neon.mp4      CHIPS → CHEAT neon loop behind the Taipei paragraph
  nyt-logo.png        white logo over the opening
```

## What's on the page

1. **Opening** — split screen on desktop (title left, 3D chip right), full-screen video with title over it on mobile. The video plays as you scroll.
2. **Three portraits** — four paragraphs pin in place while a red underline, a green circle and a blue underline are drawn by hand, each with an arrow to a line portrait. All three portraits then play together and finish together.
3. **The chip route** — an infographic: Nvidia → Inspur → Megaspeed → Alibaba, the suspected route into China, a $4.8B counter and the Jensen–Alice relationship line. The route is hinted in grey first; labels appear as you scroll.
4. **CHEAT neon** — the "One year later" paragraph sits on a full-width neon loop that fades in when you scroll down to it.
5. **Text hover** — letters near the cursor glow NVIDIA green and small pink hearts float up.

## Video encoding for scroll scrubbing

Every frame a keyframe, or scrubbing stutters:

```
ffmpeg -i in.mp4 -an -c:v libx264 -preset slow -crf 16 -g 1 -keyint_min 1 -pix_fmt yuv420p -movflags +faststart out.mp4
```
