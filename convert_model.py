"""
Convert PyTorch (.pt) model to TensorFlow Lite (.tflite) for browser deployment
Supports YOLOv8 and other Ultralytics models
"""

import sys
from pathlib import Path

def check_requirements():
    """Check if required packages are installed"""
    required = ['ultralytics', 'tensorflow']
    missing = []
    
    for package in required:
        try:
            __import__(package)
        except ImportError:
            missing.append(package)
    
    if missing:
        print("❌ Missing required packages:")
        for pkg in missing:
            print(f"   - {pkg}")
        print("\nInstall them with:")
        print(f"   pip install {' '.join(missing)}")
        return False
    return True

def convert_yolo_to_tflite(pt_path, output_name="3d_printer_model.tflite"):
    """Convert YOLOv8 .pt model to TensorFlow Lite"""
    try:
        from ultralytics import YOLO
        
        print(f"📦 Loading model: {pt_path}")
        model = YOLO(pt_path)
        
        print("🔄 Exporting to TensorFlow Lite format...")
        print("   This may take 2-5 minutes...")
        
        # Export to TFLite (int8=False means float32)
        success = model.export(
            format='tflite',
            imgsz=640,
            int8=False,  # Use float32 for better accuracy
            optimize=True
        )
        
        if success:
            # Find the generated .tflite file
            pt_file = Path(pt_path)
            tflite_file = pt_file.parent / f"{pt_file.stem}_saved_model" / f"{pt_file.stem}_float32.tflite"
            
            if not tflite_file.exists():
                # Try alternate location
                tflite_file = pt_file.parent / f"{pt_file.stem}_float32.tflite"
            
            if tflite_file.exists():
                # Move to public folder
                output_path = Path(__file__).parent / "public" / output_name
                output_path.parent.mkdir(exist_ok=True)
                
                import shutil
                shutil.copy(tflite_file, output_path)
                
                file_size_mb = output_path.stat().st_size / (1024 * 1024)
                
                print(f"\n✅ Conversion successful!")
                print(f"   Output: {output_path}")
                print(f"   Size: {file_size_mb:.2f} MB")
                print(f"\nNext steps:")
                print(f"   1. Update src/hooks/useObjectDetector.ts:")
                print(f"      modelAssetPath: '{output_name}'")
                print(f"   2. Run: npm run dev")
                print(f"   3. Test the detection")
                return True
            else:
                print(f"❌ Could not find generated .tflite file")
                print(f"   Expected at: {tflite_file}")
                return False
        else:
            print("❌ Export failed")
            return False
            
    except Exception as e:
        print(f"❌ Error during conversion: {e}")
        return False

def main():
    if len(sys.argv) < 2:
        print("Usage: python convert_model.py <path_to_weights.pt>")
        print("Example: python convert_model.py C:\\Users\\...\\Downloads\\weights.pt")
        sys.exit(1)
    
    pt_path = sys.argv[1]
    
    if not Path(pt_path).exists():
        print(f"❌ File not found: {pt_path}")
        sys.exit(1)
    
    print("🔍 Checking requirements...")
    if not check_requirements():
        sys.exit(1)
    
    print("\n" + "="*60)
    print("PyTorch → TensorFlow Lite Converter")
    print("="*60 + "\n")
    
    success = convert_yolo_to_tflite(pt_path)
    
    if not success:
        print("\n💡 If conversion failed, try:")
        print("   1. Install ultralytics: pip install ultralytics")
        print("   2. Ensure weights.pt is a valid YOLOv8 model")
        print("   3. Try exporting manually from Roboflow as TFLite")
        sys.exit(1)

if __name__ == "__main__":
    main()
