# Dataset Collection & Training Guide

This guide walks you through collecting images, training a custom model, and integrating it into your app to detect CNC machines and 3D printers.

---

## Step 1: Collect Images

### Option A: Use the Collection Tool (Easiest)

1. **Open the tool:**
   - Open `data-collection.html` in your browser
   - Or run `npm run dev` and navigate to `/data-collection.html`

2. **Take photos:**
   - Select category (CNC Machine or 3D Printer)
   - Click the upload zone or drag images
   - Use your phone camera for best results

3. **What to photograph:**
   - **CNC Machines:** Mills, lathes, routers from multiple angles
   - **3D Printers:** FDM, resin, desktop, industrial models

4. **Target:** 100-300 images per category

5. **Download:** Click "Download Dataset (ZIP)" when done

### Option B: Collect Manually

Create folders:
```
my-dataset/
├── cnc_machine/
│   ├── image_001.jpg
│   ├── image_002.jpg
│   └── ...
└── 3d_printer/
    ├── image_001.jpg
    ├── image_002.jpg
    └── ...
```

---

## Step 2: Upload to Roboflow

1. **Create account:**
   - Go to https://app.roboflow.com/
   - Sign up for free

2. **Create project:**
   - Click "Create New Project"
   - Name: `cnc-3dprinter-detection`
   - Type: **Object Detection**
   - License: Choose any

3. **Upload images:**
   - Click "Upload Data"
   - Select your ZIP file or folders
   - Wait for upload to complete

---

## Step 3: Annotate Images

1. **Start annotating:**
   - Click "Start Annotating" on an image
   - Draw a bounding box around each machine
   - Label it: `cnc_machine` or `3d_printer`

2. **Tips:**
   - Draw tight boxes around the machine (not too much background)
   - Include the whole machine (don't cut off parts)
   - If multiple machines in one image, draw multiple boxes

3. **Keyboard shortcuts:**
   - `B` = Box tool
   - `Enter` = Save and next image
   - `Backspace` = Delete selected box

4. **Annotate all images** (this takes the most time)

---

## Step 4: Generate Dataset Version

1. **Click "Generate"** in the left sidebar

2. **Preprocessing:**
   - Auto-Orient: ✅ Enabled
   - Resize: `640x640` (Stretch to fit)

3. **Augmentation (optional for more data):**
   - Flip: Horizontal ✅
   - Rotation: Between -15° and +15°
   - Brightness: Between -15% and +15%
   - 2x augmentation (doubles your dataset)

4. **Click "Generate"**

---

## Step 5: Train the Model

1. **Click "Train Model"** after generation completes

2. **Choose model:**
   - Architecture: **EfficientDet-Lite0** (matches your current app)
   - Training time: Fast (10-20 minutes)

3. **Click "Start Training"**

4. **Wait for completion** (you'll get an email)

---

## Step 6: Download the Model

1. **Go to your project → Versions → Latest version**

2. **Click "Export"**

3. **Choose format:**
   - Format: **TensorFlow Lite (Float32)**
   - Edge deployment: Float32

4. **Download the `.tflite` file**

5. **Rename it to:** `cnc_3dprinter_detection.tflite`

---

## Step 7: Integrate into Your App

1. **Copy the model:**
   ```bash
   # Place your downloaded model in the public folder
   cp ~/Downloads/cnc_3dprinter_detection.tflite public/
   ```

2. **Update the code:**
   Edit `src/hooks/useObjectDetector.ts`:
   ```ts
   const modelPath = `${baseUrl}cnc_3dprinter_detection.tflite`
   ```

3. **Test locally:**
   ```bash
   npm run dev
   ```
   Open the app, point camera at a CNC or 3D printer

4. **Deploy to GitHub Pages:**
   ```bash
   git add public/cnc_3dprinter_detection.tflite src/hooks/useObjectDetector.ts
   git commit -m "Add custom CNC and 3D printer detection model"
   git push
   ```

---

## Step 8: Improve Accuracy (If Needed)

If the model doesn't work well:

1. **Collect more images** (especially of objects it misses)
2. **Add more variety** (different angles, lighting, backgrounds)
3. **Re-annotate** (check if boxes are accurate)
4. **Re-train** with the new images
5. **Adjust confidence threshold:**
   Edit `src/hooks/useObjectDetector.ts`:
   ```ts
   scoreThreshold: 0.3,  // Lower = more detections
   ```

---

## Expected Results

**After 100 images per category:**
- Decent detection (~70-80% accuracy)
- May miss some angles or lighting conditions

**After 200-300 images per category:**
- Good detection (~85-95% accuracy)
- Works in most conditions

**After 500+ images per category:**
- Excellent detection (~95%+ accuracy)
- Production-ready

---

## Troubleshooting

**Q: Model says "Failed to initialize"**
- Check the model filename matches the code
- Ensure the file is in `public/` folder
- Try refreshing the browser cache

**Q: Model detects everything as the wrong class**
- Re-check annotation labels (must be exact: `cnc_machine`, `3d_printer`)
- Ensure you trained on the right dataset version

**Q: Model doesn't detect anything**
- Lower the `scoreThreshold` to 0.3 or 0.2
- Check if model file downloaded correctly (should be ~4-15 MB)
- Try retraining with more images

**Q: Model is too slow**
- Use EfficientDet-Lite0 (fastest)
- Enable GPU in `useObjectDetector.ts`: `delegate: 'GPU'`
- Reduce `maxResults` to 3-5

---

## Need Help?

If you get stuck:
1. Check Roboflow documentation: https://docs.roboflow.com/
2. Ask in Roboflow community: https://discuss.roboflow.com/
3. Or ask me to help debug!
