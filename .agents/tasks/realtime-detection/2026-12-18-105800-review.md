# Real-time client-side object detection app

All six required tasks are implemented. The app scaffolds a Vite + React + TypeScript project with `@mediapipe/tasks-vision` running entirely in the browser via WASM and WebGL GPU. COOP+COEP headers are applied through `vite-plugin-cross-origin-isolation`, the WASM files and TFLite model are served from `public/`, and each of the six component/hook/context files exists and covers the specified behaviors. TypeScript compiles cleanly and the Vite production build succeeds.

**Watch for:** The `ResultsPanel` uses `det.categories[0].categoryName` as the React `key` for list items (confirmed), which breaks rendering when the same label appears more than once per frame. CSS transitions are present on the confidence bar width and row opacity, but the opacity transition has no trigger — `.results-row` is always `opacity: 1` with no toggled class to animate to/from (confirmed).

**Verdict**: NEEDS_CHANGES

---

## High-level view

The detector hook initializes with GPU and falls back to CPU if GPU throws, then exposes `{ detector, status }` through a React context. The webcam hook wraps `getUserMedia` with per-`DOMException.name` error strings covering the four common failure modes. `WebcamView` stacks video and canvas with absolute positioning, drives a `requestAnimationFrame` loop gated on `video.currentTime` change and `readyState >= 2`, and cleans up the rAF handle on unmount. `ResultsPanel` renders a scrollable list of confidence bars and shows an empty state. `App.tsx` wraps everything in `DetectorProvider` and splits the viewport 65/35 with flex.

The only structural gap is in `ResultsPanel`: using the detection label as the React `key` is incorrect when the same class appears more than once per frame. EfficientDet returning two people or two chairs in one frame is entirely normal, and the duplicate key causes React to silently drop the second item.

The CSS transitions are partially incomplete. The confidence bar fill animates its width correctly. The row-level opacity transition is declared but `opacity` is hardcoded to `1` with no mechanism to drive it to any other value, so the transition never fires.

`vite-plugin-cross-origin-isolation` injects COOP+COEP headers only through Vite's dev and preview servers. The static files under `dist/` carry no headers, so any deployment to a plain static host or CDN will break `SharedArrayBuffer` access and with it MediaPipe's WASM threading.

---

<details>
<summary>Issues (3)</summary>

1. **Duplicate-label key in ResultsPanel** — `key={label}` causes React to silently discard the second item when two detections share the same category name (e.g., two people). Use a compound key such as `` `${label}-${index}` `` where `index` comes from the `.map` callback.

2. **Dead opacity transition on results rows** — `.results-row` has `transition: opacity 0.15s ease` but `opacity` is always `1` and nothing toggles it. Drive opacity from detection confidence or add a toggled class; as written it never animates and the task spec requirement for opacity transitions on `ResultsPanel` is not met.

3. **COOP+COEP headers absent from static build output** — `vite-plugin-cross-origin-isolation` only sets these headers in the Vite dev/preview server. A production deployment serving `dist/` must configure `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp` at the host/CDN level, or MediaPipe's WASM threading will fail in browsers that gate `SharedArrayBuffer` on cross-origin isolation.

</details>

---

<details>
<summary>Details</summary>

### Duplicate-label `key` in ResultsPanel

`ResultsPanel` maps detections to `<li key={label}>`. When two detections share the same category — common in real scenes — React sees a duplicate key and renders only the first. The model cap of `maxResults: 5` makes this plausible on nearly every real-world frame. The fix is a compound key: `` key={`${label}-${index}`} `` where `index` comes from the `.map` callback.

### Dead opacity transition

`App.css` sets:

```css
.results-row {
  opacity: 1;
  transition: opacity 0.15s ease;
}
```

Nothing in the component ever changes the opacity of a `.results-row` element. The confidence bar fill does animate (`transition: width 0.1s ease` driven by the `width` inline style), but the row-level fade is inert. The task spec requires "CSS transitions on opacity" for `ResultsPanel`; this rule exists but is never triggered.

### COOP+COEP headers absent from static build output

`vite-plugin-cross-origin-isolation` works by hooking Vite's dev and preview server middleware. It has no effect on the static files written to `dist/`. A deployment to Netlify, Vercel static, S3+CloudFront, GitHub Pages, or any other CDN-backed host needs server-side header configuration (`_headers` file, response headers rule, or equivalent). Without `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp`, browsers block `SharedArrayBuffer`, which MediaPipe's WASM runtime depends on for multi-threaded inference. The app will silently fail to initialize the detector on those hosts.

</details>

---

<details>
<summary>File map</summary>

| File | Change |
|---|---|
| `vite.config.ts` | Custom `copyWasm` plugin + `crossOriginIsolation` plugin configured |
| `package.json` | Dependencies: `@mediapipe/tasks-vision`, React 19, `vite-plugin-cross-origin-isolation` |
| `public/wasm/` | Six WASM/JS files copied from `node_modules/@mediapipe/tasks-vision/wasm` |
| `public/efficientdet_lite0_float32.tflite` | 13.8 MB EfficientDet Lite 0 model |
| `src/hooks/useObjectDetector.ts` | GPU→CPU fallback detector init, VIDEO mode, `scoreThreshold 0.5`, `maxResults 5` |
| `src/hooks/useWebcam.ts` | `getUserMedia` with per-`DOMException` readable error strings, start/stop |
| `src/components/WebcamView.tsx` | Stacked video+canvas, rAF detection loop, bounding box drawing, `onDetections` prop |
| `src/components/ResultsPanel.tsx` | Scrollable detection list with confidence bars and empty state |
| `src/context/DetectorContext.tsx` | `DetectorProvider` wrapping `useObjectDetector` |
| `src/App.tsx` | Loading/error screens, 65/35 flex layout, all Vite boilerplate removed |
| `src/App.css` | Dark theme, layout, spinner, results panel, responsive breakpoint |

Full diff: `git -C "c:\Users\TEMP.DESKTOP-J7S67VO.002\Documents\real-time Detection" diff HEAD~1`

</details>
