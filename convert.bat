@echo off
echo ========================================
echo Model Converter: PyTorch to TensorFlow Lite
echo ========================================
echo.

REM Check if ultralytics is installed
python -c "import ultralytics" 2>nul
if errorlevel 1 (
    echo [1/3] Installing required packages...
    pip install ultralytics tensorflow --quiet
) else (
    echo [1/3] Required packages already installed
)

echo [2/3] Converting model...
python convert_model.py "C:\Users\TEMP.DESKTOP-J7S67VO.002\Downloads\weights.pt"

echo.
echo [3/3] Done!
pause
