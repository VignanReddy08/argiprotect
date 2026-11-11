import os
import uuid
from pathlib import Path
from typing import Tuple, Dict, Any, Optional
import numpy as np
import cv2
from PIL import Image
import io

from ..config import UPLOADS_DIR

MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB
ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/jpg"]

def validate_image_upload(content: bytes, content_type: Optional[str]) -> None:
    if len(content) == 0:
        raise ValueError("Uploaded file is empty.")
    if len(content) > MAX_FILE_SIZE:
        raise ValueError(f"Uploaded file exceeds maximum limit of {MAX_FILE_SIZE / (1024*1024):.0f}MB.")
    if content_type and content_type.lower() not in ALLOWED_MIME_TYPES:
        raise ValueError(f"Unsupported file format '{content_type}'. Please upload JPEG, PNG, or WebP.")

def process_and_analyze_leaf_image(
    image_bytes: bytes,
    original_filename: str
) -> Tuple[str, str, Dict[str, Any], np.ndarray]:
    """
    Reads image bytes with OpenCV, performs real color space transformations (RGB/HSV/LAB),
    segments leaf canopy, detects necrotic/chlorotic lesions with contour analysis,
    draws bounding overlays, and saves both raw and annotated images.
    """
    # Load via PIL first for safe validation
    try:
        pil_img = Image.open(io.BytesIO(image_bytes))
        pil_img = pil_img.convert("RGB")
    except Exception as e:
        raise ValueError(f"Invalid or corrupted image file: {str(e)}")

    # Convert to NumPy array (RGB)
    rgb_arr = np.array(pil_img)
    # Convert RGB to BGR for OpenCV
    bgr_arr = cv2.cvtColor(rgb_arr, cv2.COLOR_RGB2BGR)

    height, width, _ = bgr_arr.shape
    if height < 64 or width < 64:
        raise ValueError("Image dimensions too small. Minimum resolution is 64x64 pixels.")

    # 1. Color Space Conversions
    hsv = cv2.cvtColor(bgr_arr, cv2.COLOR_BGR2HSV)
    lab = cv2.cvtColor(bgr_arr, cv2.COLOR_BGR2LAB)
    
    # Extract channels
    b, g, r = cv2.split(bgr_arr.astype(np.float32))

    # 2. Excess Green Index (ExG = 2*G - R - B)
    # Used extensively in precision agriculture for plant canopy segmentation
    exg = 2.0 * g - r - b
    exg_normalized = np.clip(exg, 0, 255).astype(np.uint8)

    # 3. Leaf Segmentation Mask (Green/Foliage area)
    # In HSV: Hue ~ 25 to 88 captures yellow-green to dark emerald green
    lower_green = np.array([25, 35, 30])
    upper_green = np.array([90, 255, 255])
    foliage_mask = cv2.inRange(hsv, lower_green, upper_green)

    # Clean foliage mask with morphological operations
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    foliage_mask = cv2.morphologyEx(foliage_mask, cv2.MORPH_CLOSE, kernel)
    foliage_mask = cv2.morphologyEx(foliage_mask, cv2.MORPH_OPEN, kernel)

    total_pixels = height * width
    leaf_pixel_count = int(cv2.countNonZero(foliage_mask))
    if leaf_pixel_count < 100:
        # If foliage mask is too small, fallback to entire non-white/non-black background
        gray = cv2.cvtColor(bgr_arr, cv2.COLOR_BGR2GRAY)
        _, foliage_mask = cv2.threshold(gray, 240, 255, cv2.THRESH_BINARY_INV)
        leaf_pixel_count = max(int(cv2.countNonZero(foliage_mask)), 1)

    # 4. Lesion & Necrotic Spot Segmentation
    # Necrotic tissue typically manifests as dark brown, copper, black, or dry tan
    # We look for areas inside the leaf bounding region where ExG is low or HSV is brown/dark
    lower_brown = np.array([8, 40, 20])
    upper_brown = np.array([24, 255, 175])
    brown_mask = cv2.inRange(hsv, lower_brown, upper_brown)

    # Dark necrotic spots (L channel in LAB)
    l_channel = lab[:, :, 0]
    _, dark_spots = cv2.threshold(l_channel, 65, 255, cv2.THRESH_BINARY_INV)

    # Combine brown and dark necrotic spots within the leaf area
    combined_lesion_mask = cv2.bitwise_or(brown_mask, dark_spots)
    
    # Restrict lesions to within leaf bounding mask
    # Dilate leaf mask slightly to capture edge lesions
    dilated_leaf = cv2.dilate(foliage_mask, kernel, iterations=2)
    lesion_mask = cv2.bitwise_and(combined_lesion_mask, combined_lesion_mask, mask=dilated_leaf)

    # Morphological cleanup on lesions
    lesion_mask = cv2.morphologyEx(lesion_mask, cv2.MORPH_OPEN, kernel)
    lesion_pixels = int(cv2.countNonZero(lesion_mask))

    # Calculate real quantitative agricultural metrics
    leaf_coverage_ratio = leaf_pixel_count / float(total_pixels)
    lesion_coverage_percent = round((lesion_pixels / float(leaf_pixel_count)) * 100.0, 2)
    # Cap lesion coverage to 95%
    lesion_coverage_percent = min(lesion_coverage_percent, 95.0)

    # Chlorophyll index estimate (Normalized Difference Index = (G - R) / (G + R + eps))
    denom = (g + r + 1e-5)
    ndi = (g - r) / denom
    mean_chlorophyll = float(np.mean(ndi[foliage_mask > 0])) if leaf_pixel_count > 0 else 0.5
    chlorophyll_index = round(float(np.clip((mean_chlorophyll + 1.0) / 2.0, 0.05, 0.98)), 3)

    # 5. Find contours of lesions for visual bounding overlay
    contours, _ = cv2.findContours(lesion_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    annotated_bgr = bgr_arr.copy()

    significant_clusters = 0
    for cnt in contours:
        area = cv2.contourArea(cnt)
        if area > 45:  # filter noise specks
            significant_clusters += 1
            x, y, w, h = cv2.boundingRect(cnt)
            # Draw semi-transparent highlight or bounding box
            cv2.rectangle(annotated_bgr, (x, y), (x + w, y + h), (0, 0, 235), 2)  # Red box
            # Also draw smooth contour outline
            cv2.drawContours(annotated_bgr, [cnt], -1, (0, 215, 255), 1)  # Yellow contour

    # Add overlay telemetry text
    badge_text = f"AgriShield OpenCV - Lesion Cov: {lesion_coverage_percent}%"
    cv2.putText(annotated_bgr, badge_text, (12, 28), cv2.FONT_HERSHEY_SIMPLEX, 0.65, (0, 255, 120), 2, cv2.LINE_AA)

    # 6. Save raw image and annotated image
    file_ext = Path(original_filename).suffix.lower()
    if file_ext not in [".jpg", ".jpeg", ".png", ".webp"]:
        file_ext = ".jpg"

    unique_id = uuid.uuid4().hex[:12]
    raw_filename = f"scan_{unique_id}{file_ext}"
    annotated_filename = f"annotated_{unique_id}.jpg"

    raw_path = UPLOADS_DIR / raw_filename
    annotated_path = UPLOADS_DIR / annotated_filename

    # Save raw
    pil_img.save(str(raw_path), quality=92)
    # Save annotated
    cv2.imwrite(str(annotated_path), annotated_bgr)

    # Prepare extracted feature dictionary
    features = {
        "width": width,
        "height": height,
        "total_pixels": total_pixels,
        "leaf_pixel_count": leaf_pixel_count,
        "leaf_coverage_ratio": round(leaf_coverage_ratio, 3),
        "lesion_pixels": lesion_pixels,
        "lesion_coverage_percent": lesion_coverage_percent,
        "chlorophyll_index": chlorophyll_index,
        "significant_lesion_clusters": significant_clusters,
        "mean_rgb": [round(float(np.mean(r)), 1), round(float(np.mean(g)), 1), round(float(np.mean(b)), 1)],
    }

    raw_url = f"/uploads/{raw_filename}"
    annotated_url = f"/uploads/{annotated_filename}"

    return raw_url, annotated_url, features, rgb_arr
