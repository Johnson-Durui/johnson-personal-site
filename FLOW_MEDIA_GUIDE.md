# Google Flow Media Integration Guide (`johnson-personal-site`)

This site ships with a **Zero-404 Google Flow Cinema Architecture**: every key visual stage renders a crisp bespoke Cryo-Optics studio still out of the box, and upgrades automatically into a seamless looping cinema stage the moment you drop Google Flow renders (`.mp4` / `.webm` / `.jpg` / `.webp`) into `public/media/flow/`.

---

## 1. Two Ways to Load Your Google Flow Videos & Images

### Mode A: Instant Browser Audition (No File Copy Needed)
1. Start the site (`npm run dev` or open the deployed build) and append **`?flow-preview=1`** to the URL, or click the **Flow Media Studio** utility link in the page footer.
2. Drag and drop any local `.mp4`, `.webm`, `.jpg`, `.webp`, or `.png` exported from Google Flow directly onto any of the 8 slots in the drawer.
3. Inspect framing, contrast, motion pacing, hover/expand lightbox playback, and `prefers-reduced-motion` behavior live in the page via in-memory `URL.createObjectURL`.

### Mode B: Permanent Drop-In (Auto Hot-Detection & GitHub Pages Build)
1. Rename your approved Google Flow export to the exact **Slot ID** filename in the table below.
2. Copy it into `public/media/flow/` (for example, `public/media/flow/flagship-companion-space.mp4`).
3. **In `npm run dev`**: Vite watches `public/media/flow/` and refreshes `virtual:flow-media-inventory` live — the new video fades in seamlessly with zero code edits.
4. **For GitHub Pages**: Run `npm run build` and `npm test`. Only files actually present in `public/media/flow/` are registered into the bundle using relative `./media/flow/...` paths (100% safe for subpath deployments, zero missing-asset 404s).

---

## 2. Locked 8-Slot Mapping Table

| Slot ID | Drop-In Filename (`public/media/flow/`) | Site Section & Project | Starting Keyframe Still (Upload to Flow I2V) | Ratio & Loop |
| :--- | :--- | :--- | :--- | :---: |
| `hero-quantum-core` | `hero-quantum-core.mp4` | Hero Stage (`#quantum-stage`) | `public/media/quantum-cryo-core.jpg` | `16:9` · `8s` |
| `flagship-companion-space` | `flagship-companion-space.mp4` | **Flagship #1**: `Companion-Space` (954 ★) | `public/media/stills/flagship-companion-space.jpg` | `16:9` · `6-8s` |
| `flagship-apex-cluster` | `flagship-apex-cluster.mp4` | **Flagship #2**: `ApexCluster` (331 ★) | `public/media/stills/flagship-apex-cluster.jpg` | `16:9` · `6-8s` |
| `flagship-law-atlas` | `flagship-law-atlas.mp4` | **Flagship #3**: `law-exam-atlas` (Live Graph) | `public/media/knowledge-holo-stage.jpg` | `16:9` · `6s` |
| `quantum-vista-sim` | `quantum-vista-sim.mp4` | `#quantum` Tab 1 (`QuantumVista Studio`, In R&D) | `public/media/quantum-cryo-core.jpg` | `16:9` · `6-8s` |
| `quantum-pqc-shield` | `quantum-pqc-shield.mp4` | `#quantum` Tab 2 (`QShield PQC`, In R&D) | `public/media/stills/quantum-pqc-shield.jpg` | `16:9` · `6-8s` |
| `agent-lagrange-field` | `agent-lagrange-field.mp4` | `#agents` Topology Backdrop | `public/media/agent-cluster-lattice.jpg` | `16:9` · `8s` |
| `method-studio-reel` | `method-studio-reel.mp4` | `#method` Engineering Studio Plate | `public/media/stills/method-studio-craft.jpg` | `16:10` / `16:9` · `8s` |

> **Tip**: You can also drop a matching `<slotId>.webm` (VP9, preferred by Chromium/Firefox when present) and/or an overriding `<slotId>.jpg` / `.webp` keyframe still alongside `<slotId>.mp4`.

---

## 3. Recommended Google Flow Export & Compression Settings

- **Color Palette Harmony**: Deep Vacuum Obsidian (`#04070d`) & Chamber Slate (`#09111e`), Coherent Cyan (`#38e8ff`), Interferometry Gold (`#f4c97a`).
- **Visual Hygiene**: Pure abstract optical/studio visuals only — **zero baked-in text, letters, numbers, HUD frames, logos, or watermarks**.
- **Seamless Loop Pacing**: Keep the main architectural subject anchored while animating cyclic light beams, concentric ripples, slow orbital arcs, or laminar mist over 6-8 seconds.
- **Web-Ready MP4 Encoding** (optional FFmpeg pass for crisp fast-start playback under 5 MB):
  ```powershell
  ffmpeg -i raw-flow-export.mp4 -an -c:v libx264 -profile:v high -pix_fmt yuv420p -crf 21 -movflags +faststart -vf "scale=1280:-2" public/media/flow/flagship-companion-space.mp4
  ```
- **Optional VP9 WebM Companion** (often 40-55% smaller):
  ```powershell
  ffmpeg -i raw-flow-export.mp4 -an -c:v libvpx-vp9 -crf 30 -b:v 0 -vf "scale=1280:-2" public/media/flow/flagship-companion-space.webm
  ```

---

## 4. Quick-Start Google Flow Video Prompts (Image-to-Video)

Upload the matching starting still from Section 2 into Google Flow **Frames-to-Video / Image-to-Video** so the first frame matches the website poster with zero jump on fade-in:

1. **`hero-quantum-core`**: *Locked architectural camera with an ultra-subtle 2% breathing push-in. The brushed-gold cryogenic optical resonator remains poised in quiet stillness while concentric cyan laser interferometry ripples expand rhythmically across the black obsidian mirror floor and soft gossamer cold mist drifts lazily past the gold rings. Seamless 8-second loop, zero text, zero jitter.*
2. **`flagship-companion-space`**: *Smooth 4-degree orbital studio camera arc on a 50mm anamorphic lens. The suspended translucent smoked-glass parametric wave ribbon morphs slowly and harmoniously in cyan and warm gold light, pulsing delicate concentric acoustic light rings across the reflective black glass desk. Keep left negative space pure deep obsidian. Seamless 6-8 second loop, zero text.*
3. **`flagship-apex-cluster`**: *Slow elevated 6-degree glide around the hexagonal ring of six gold-mounted fused-silica prism monoliths. Razor-thin cyan and warm gold coherent laser beams travel continuously inward from all six prisms into the central smoked-glass containment cube, triggering a steady rhythmic golden equilibrium pulse inside the vault and soft prismatic caustics across the matte black bench. Seamless loop, zero text.*
4. **`flagship-law-atlas`**: *Gentle forward micro-crane drift over the smoked-glass workbench. Luminous cyan light pulses flow smoothly along the fine optical filaments connecting hundreds of warm-gold constellation vertices, illuminating structured branching pathways with crisp reflections in the dark glass. Seamless 6-second loop, zero text.*
5. **`quantum-vista-sim`**: *Locked macro 85mm studio shot. Coherent cyan and warm gold interference wavefronts breathe and sharpen smoothly across the optical resonator rings, shifting from noisy shimmer into razor-sharp constructive phase fringes while keeping the obsidian background velvety black. Seamless loop, zero text.*
6. **`quantum-pqc-shield`**: *Ultra-slow 12-degree symmetrical axial rotation around the suspended crystalline Module-LWE lattice. A clean cyan verification light wave sweeps periodically through the quartz vertices while the outer beveled smoked-glass and brushed-gold rings calmly deflect a fleeting amber ripple at the boundary. Seamless loop, zero text.*
7. **`agent-lagrange-field`**: *Static locked camera for steady backdrop readability. Fine cyan and warm gold laser beams travel rhythmically between the circular ring of gold-mounted glass prisms, pulsing softly at the luminous central Lagrange equilibrium focal point while surrounding obsidian space stays quiet and low-contrast. Seamless 8-second loop, zero text.*
8. **`method-studio-reel`**: *Calm locked architectural wide shot. A single razor-thin coherent cyan light beam passes through the monumental glass prism on the honed matte-black stone workbench, causing the warm gold and cyan caustic reflection across the dark slate to breathe gently while tiny studio dust motes drift slowly through the beam. Seamless 8-second loop, zero text.*

> All 8 seamless 8-second `Omni 1.2 Flash` 720p loop videos and their 8 pixel-locked `1376x768` starting stills are installed in `public/media/flow/` and bundled automatically by `vite.config.ts` (`virtual:flow-media-inventory`).
