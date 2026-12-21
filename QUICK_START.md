# Quick Start: Use 3D Printer Detection NOW

Your app now supports the **3D Printer model** you found on Roboflow! Follow these 3 steps:

---

## Step 1: Get Roboflow API Key (2 minutes)

1. Go to: https://app.roboflow.com/settings/api
2. Sign up or log in (free)
3. Copy your **Private API Key**

---

## Step 2: Add API Key to Your App (1 minute)

1. **Open this file:**
   ```
   c:\Users\TEMP.DESKTOP-J7S67VO.002\Documents\real-time Detection\.env
   ```

2. **Paste your key:**
   ```
   VITE_ROBOFLOW_API_KEY=paste_your_key_here
   VITE_ROBOFLOW_MODEL=biruk-esayas/3d-printers-mcfj7/1
   ```

3. **Save**

---

## Step 3: Run the App (1 minute)

```bash
cd "c:\Users\TEMP.DESKTOP-J7S67VO.002\Documents\real-time Detection"
npm run dev
```

Open: http://localhost:5173

---

## What to Expect

✅ **Detects:** 3D printers (the model you found on Roboflow)  
⚠️ **Speed:** ~1 detection per second (Cloud API limitation)  
⚠️ **Requires:** Internet connection  
⚠️ **Free tier:** 1,000 detections/month

---

## How It Works

1. The app tries to load the local MediaPipe model first
2. If that fails (no `.tflite` file), it offers: **"Use Roboflow Cloud API Instead"**
3. Click the button → it switches to cloud-based detection
4. Point your camera at a 3D printer → see it detected!

---

## To Deploy on GitHub Pages

The API key was NOT pushed to GitHub (it's in `.gitignore`). To deploy:

1. Add your key as a GitHub Secret:
   - Go to: https://github.com/kuch278a/realtime-object-detection/settings/secrets/actions
   - Click "New repository secret"
   - Name: `VITE_ROBOFLOW_API_KEY`
   - Value: Your API key
   - Save

2. The deployment workflow will automatically use it

---

## For Faster Detection (Optional Later)

The Roboflow API is slow (~1 FPS). To get 30 FPS:

1. Train your own TFLite model (see `DATASET_GUIDE.md`)
2. Or export the Roboflow model as TFLite (requires paid plan or retraining with EfficientDet)

For now, test with the Cloud API to see if the detection works for your use case!
