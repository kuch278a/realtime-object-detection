# Roboflow API Setup Guide

Your app now supports using Roboflow's Cloud API for object detection. This allows you to use the **3D Printer model** you found without needing a local `.tflite` file.

---

## Step 1: Get Your Roboflow API Key

1. **Go to:** https://app.roboflow.com/settings/api

2. **Sign up or log in** (free account is fine)

3. **Copy your API key** from the "Private API Key" section

---

## Step 2: Add the API Key to Your App

1. **Open the `.env` file** in your project root:
   ```
   c:\Users\TEMP.DESKTOP-J7S67VO.002\Documents\real-time Detection\.env
   ```

2. **Paste your API key:**
   ```
   VITE_ROBOFLOW_API_KEY=your_actual_key_here
   VITE_ROBOFLOW_MODEL=biruk-esayas/3d-printers-mcfj7/1
   ```

3. **Save the file**

---

## Step 3: Test the App

1. **Start the dev server:**
   ```bash
   npm run dev
   ```

2. **Open the app** in your browser

3. **What happens:**
   - If the local MediaPipe model loads → Uses local detection (fast, 30 FPS)
   - If the local model fails → Shows a button: "Use Roboflow Cloud API Instead"
   - Click the button → Switches to Roboflow API (slower, ~1 FPS, but works!)

---

## How It Works

### **Roboflow Cloud API:**
- **Pros:**
  - Works immediately with the 3D printer model you found
  - No model file needed
  - Detects: `3d-printers` class

- **Cons:**
  - Requires internet connection
  - Slower (~1 detection per second vs 30 FPS local)
  - Free tier: 1,000 API calls/month

### **Local MediaPipe Model:**
- **Pros:**
  - Fast (30 FPS)
  - Works offline
  - No API limits

- **Cons:**
  - Requires `.tflite` model file
  - Only detects COCO classes (person, car, etc.) by default
  - Need to train custom model for 3D printers/CNC machines

---

## Deploy to GitHub Pages

1. **Add your API key to GitHub Secrets:**
   - Go to: https://github.com/kuch278a/realtime-object-detection/settings/secrets/actions
   - Click "New repository secret"
   - Name: `VITE_ROBOFLOW_API_KEY`
   - Value: Your API key
   - Click "Add secret"

2. **Update the deployment workflow:**
   Edit `.github/workflows/deploy.yml` and add this under the "Build" step:
   ```yaml
   - name: Build
     env:
       VITE_ROBOFLOW_API_KEY: ${{ secrets.VITE_ROBOFLOW_API_KEY }}
     run: npm run build
   ```

3. **Push to GitHub:**
   ```bash
   git add .
   git commit -m "Add Roboflow API support for 3D printer detection"
   git push
   ```

---

## API Usage Limits

**Free tier:**
- 1,000 inferences/month
- ~33 inferences/day
- At 1 FPS, that's ~33 seconds of detection per day

**To extend:**
- Upgrade to paid plan on Roboflow
- Or train your own local model (see `DATASET_GUIDE.md`)

---

## Troubleshooting

**Q: "Roboflow API key not configured" error**
- Make sure `.env` file exists in project root
- Check that `VITE_ROBOFLOW_API_KEY=` has your key (no quotes)
- Restart `npm run dev` after editing `.env`

**Q: Detection is very slow**
- This is normal for Cloud API (~1 FPS)
- For faster detection, train a local TFLite model

**Q: "API error: 401 Unauthorized"**
- Your API key is invalid or expired
- Get a new key from https://app.roboflow.com/settings/api

**Q: "API error: 429 Too Many Requests"**
- You hit the monthly limit (1,000 calls)
- Wait until next month or upgrade to paid tier

---

## Next Steps

1. **Test the Roboflow API** with your 3D printers
2. **If it works well**, keep using it for now
3. **To improve speed**, collect your own dataset and train a local model (see `DATASET_GUIDE.md`)
4. **For CNC machines**, you'll need to train a custom model (no existing dataset found)
