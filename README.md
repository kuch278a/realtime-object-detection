# Real-Time Object Detection

A fully client-side real-time object detection web app using MediaPipe Tasks Vision with WebAssembly and WebGL GPU acceleration. Runs entirely in the browser with zero backend infrastructure.

## Features

- 🎥 **Live webcam object detection** with real-time bounding box overlay
- 🚀 **100% client-side** — no server, no API calls after initial page load
- ⚡ **GPU-accelerated** inference using WebGL (falls back to CPU if unavailable)
- 📊 **Live results panel** showing detected objects with confidence scores
- 🎨 **Color-coded bounding boxes** with smooth animations

## Tech Stack

- **Vite** + **React** + **TypeScript**
- **@mediapipe/tasks-vision** — object detection with WASM runtime
- **EfficientDet-Lite0** model (90 COCO object classes)

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Download the model file

The `.tflite` model file (13.8 MB) is excluded from git. Download it manually:

```bash
# Windows (PowerShell)
Invoke-WebRequest -Uri "https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite0/float32/1/efficientdet_lite0.tflite" -OutFile "public/efficientdet_lite0_float32.tflite"

# macOS/Linux
curl -o public/efficientdet_lite0_float32.tflite https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite0/float32/1/efficientdet_lite0.tflite
```

### 3. Run the dev server

```bash
npm run dev
```

Open `http://localhost:5173`, allow camera access, and the model will initialize locally.

## Project Structure

```
src/
├── components/
│   ├── WebcamView.tsx      # Video + canvas overlay, rAF detection loop
│   └── ResultsPanel.tsx    # Scrollable detection list with confidence bars
├── context/
│   └── DetectorContext.tsx # React context wrapping ObjectDetector instance
├── hooks/
│   ├── useObjectDetector.ts # Loads WASM + model, GPU with CPU fallback
│   └── useWebcam.ts         # getUserMedia wrapper with error handling
└── App.tsx                  # Main layout, loading/error screens

public/
├── wasm/                    # MediaPipe WASM runtime (copied by Vite plugin)
└── efficientdet_lite0_float32.tflite  # Model file (download separately)
```

## Customization

### Adjust detection sensitivity

Edit `src/hooks/useObjectDetector.ts`:

```ts
scoreThreshold: 0.3,  // Lower = more detections (default: 0.5)
maxResults: 10,       // Max objects per frame (default: 5)
```

### Use a different model

1. Download a `.tflite` model (e.g., EfficientDet-Lite2 for higher accuracy)
2. Place it in `public/`
3. Update `modelAssetPath` in `src/hooks/useObjectDetector.ts`

### Train a custom model for specific objects

The default model detects 90 common objects from the COCO dataset. To detect custom objects (e.g., CNC machines, 3D printers):

1. Collect 100-300 images per object class
2. Annotate bounding boxes using [Roboflow](https://roboflow.com/) or [CVAT](https://www.cvat.ai/)
3. Train an EfficientDet-Lite0 model (Roboflow has a no-code trainer)
4. Download the `.tflite` file and replace the model in `public/`

## Build for Production

```bash
npm run build
```

The `dist/` folder contains the static site. Deploy to any static host.

**Important:** The app requires COOP/COEP headers for `SharedArrayBuffer` support (used by MediaPipe WASM threading).

| Platform | Support | Notes |
|----------|---------|-------|
| **Netlify** | ✅ Full | `_headers` file configures COOP/COEP automatically |
| **Vercel** | ✅ Full | `vercel.json` configures COOP/COEP automatically |
| **GitHub Pages** | ⚠️ Limited | Cannot set custom headers. App falls back to CPU-only mode (slower but functional) |
| **Cloudflare Pages** | ✅ Full | Add headers in `_headers` file (included) |

### GitHub Pages Deployment

A GitHub Actions workflow is included at `.github/workflows/deploy.yml`. When you push to `master`, it automatically:
1. Downloads the model file
2. Builds the app
3. Deploys to `https://kuch278a.github.io/realtime-object-detection/`

**Note:** GitHub Pages doesn't support custom headers, so the app will run in CPU-only mode (no GPU acceleration). For best performance, use Netlify or Vercel.

## Browser Requirements

- Modern browser with WebAssembly support (Chrome, Edge, Safari, Firefox)
- Camera permission for webcam access
- WebGL support for GPU acceleration (optional but recommended)

## License

MIT
