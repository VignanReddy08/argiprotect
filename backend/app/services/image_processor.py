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
    Segments in-focus leaf foliage (filling internal lesion holes and suppressing
    out-of-focus outdoor backgrounds), extracts morphological, venation, color,
    and lesion cluster features, and writes raw and annotated images.
    """
    try:
        pil_img = Image.open(io.BytesIO(image_bytes))
        pil_img = pil_img.convert("RGB")
    except Exception as e:
        raise ValueError(f"Invalid or corrupted image file: {str(e)}")

    rgb_arr = np.array(pil_img)
    bgr_arr = cv2.cvtColor(rgb_arr, cv2.COLOR_RGB2BGR)

    height, width, _ = bgr_arr.shape
    if height < 64 or width < 64:
        raise ValueError("Image dimensions too small. Minimum resolution is 64x64 pixels.")

    hsv = cv2.cvtColor(bgr_arr, cv2.COLOR_BGR2HSV)
    lab = cv2.cvtColor(bgr_arr, cv2.COLOR_BGR2LAB)
    gray = cv2.cvtColor(bgr_arr, cv2.COLOR_BGR2GRAY)
    b, g, r = cv2.split(bgr_arr.astype(np.float32))
    exg = 2.0 * g - r - b

    # 1. Foliage segmentation + hole filling so interior dark spots remain inside leaf mask
    plant_mask = cv2.inRange(hsv, np.array([16, 32, 30]), np.array([94, 255, 255]))
    k5 = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    k9 = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))
    foliage_mask = cv2.morphologyEx(plant_mask, cv2.MORPH_CLOSE, k9)
    foliage_mask = cv2.morphologyEx(foliage_mask, cv2.MORPH_OPEN, k5)

    cnts_ext, _ = cv2.findContours(foliage_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    filled_mask = np.zeros_like(foliage_mask)
    for cnt in cnts_ext:
        if cv2.contourArea(cnt) > (height * width * 0.01):
            cv2.drawContours(filled_mask, [cnt], -1, 255, thickness=cv2.FILLED)
    if cv2.countNonZero(filled_mask) > 150:
        foliage_mask = filled_mask

    # Gradients for sharpness focus refinement and parallel-vein coherence
    gx = cv2.Sobel(gray, cv2.CV_64F, 1, 0, ksize=3)
    gy = cv2.Sobel(gray, cv2.CV_64F, 0, 1, ksize=3)
    grad_mag = np.sqrt(gx * gx + gy * gy)
    sharp_map = cv2.GaussianBlur(grad_mag, (15, 15), 0)

    # For field photos with blurred background covering >72% hue area, filter out-of-focus background
    if cv2.countNonZero(foliage_mask) / float(height * width) > 0.72:
        sharp_thresh = np.percentile(sharp_map, 38)
        sharp_ok = (sharp_map > sharp_thresh).astype(np.uint8) * 255
        strong_exg = (exg > 22).astype(np.uint8) * 255
        refined = cv2.bitwise_and(foliage_mask, cv2.bitwise_or(sharp_ok, strong_exg))
        refined = cv2.morphologyEx(refined, cv2.MORPH_CLOSE, k9)
        cnts_ref, _ = cv2.findContours(refined, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        ref_filled = np.zeros_like(refined)
        for cnt in cnts_ref:
            if cv2.contourArea(cnt) > (height * width * 0.02):
                cv2.drawContours(ref_filled, [cnt], -1, 255, thickness=cv2.FILLED)
        if cv2.countNonZero(ref_filled) > (height * width * 0.15):
            foliage_mask = ref_filled

    total_pixels = height * width
    leaf_pixel_count = int(cv2.countNonZero(foliage_mask))
    if leaf_pixel_count < 150:
        _, foliage_mask = cv2.threshold(gray, 240, 255, cv2.THRESH_BINARY_INV)
        leaf_pixel_count = max(int(cv2.countNonZero(foliage_mask)), 1)

    # 2. Leaf aspect ratio
    leaf_contours, _ = cv2.findContours(foliage_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    leaf_aspect_ratio = 1.0
    if leaf_contours:
        largest_leaf = max(leaf_contours, key=cv2.contourArea)
        w_rect, h_rect = cv2.minAreaRect(largest_leaf)[1]
        if min(w_rect, h_rect) > 1.0:
            leaf_aspect_ratio = round(float(max(w_rect, h_rect) / min(w_rect, h_rect)), 2)

    # 3. Structure tensor directional coherence (detects parallel monocot veins)
    jxx = cv2.GaussianBlur(gx * gx, (13, 13), 0)
    jyy = cv2.GaussianBlur(gy * gy, (13, 13), 0)
    jxy = cv2.GaussianBlur(gx * gy, (13, 13), 0)
    coherence_map = np.sqrt((jxx - jyy) ** 2 + 4.0 * (jxy ** 2)) / (jxx + jyy + 1e-6)
    parallel_vein_score = round(float(np.mean(coherence_map[foliage_mask > 0])), 3)

    # 4. Yellowing / Chlorosis, Rust Pustules, Necrotic Spots, Grey Centers
    yellow_mask = cv2.bitwise_and(
        cv2.inRange(hsv, np.array([17, 45, 70]), np.array([34, 255, 255])),
        foliage_mask,
    )
    yellowing_percent = round(min((cv2.countNonZero(yellow_mask) / float(leaf_pixel_count)) * 100.0, 95.0), 2)

    rust_mask = cv2.bitwise_and(
        cv2.inRange(hsv, np.array([4, 90, 60]), np.array([18, 255, 230])),
        foliage_mask,
    )
    rust_percent = round(min((cv2.countNonZero(rust_mask) / float(leaf_pixel_count)) * 100.0, 95.0), 2)

    brown_mask = cv2.inRange(hsv, np.array([4, 38, 15]), np.array([23, 255, 175]))
    _, dark_spots = cv2.threshold(lab[:, :, 0], 72, 255, cv2.THRESH_BINARY_INV)

    grey_center_mask = cv2.bitwise_and(
        cv2.inRange(hsv, np.array([0, 0, 120]), np.array([180, 48, 225])),
        foliage_mask,
    )
    grey_center_percent = round(min((cv2.countNonZero(grey_center_mask) / float(leaf_pixel_count)) * 100.0, 90.0), 2)

    lesion_mask = cv2.bitwise_and(cv2.bitwise_or(brown_mask, dark_spots), foliage_mask)
    lesion_mask = cv2.morphologyEx(lesion_mask, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3)))
    lesion_pixels = int(cv2.countNonZero(lesion_mask))

    leaf_coverage_ratio = leaf_pixel_count / float(total_pixels)
    lesion_coverage_percent = round(min((lesion_pixels / float(leaf_pixel_count)) * 100.0, 95.0), 2)

    ndi = (g - r) / (g + r + 1e-5)
    mean_chlorophyll = float(np.mean(ndi[foliage_mask > 0])) if leaf_pixel_count > 0 else 0.5
    chlorophyll_index = round(float(np.clip((mean_chlorophyll + 1.0) / 2.0, 0.05, 0.98)), 3)

    laplacian = cv2.Laplacian(gray, cv2.CV_64F)
    leaf_lap = laplacian[foliage_mask > 0]
    texture_variance = round(float(np.var(leaf_lap)), 1) if leaf_lap.size > 0 else 0.0

    # 5. Lesion contour analysis & bounding annotation
    contours, _ = cv2.findContours(lesion_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    annotated_bgr = bgr_arr.copy()

    significant_clusters = 0
    small_spot_count = 0
    large_lesion_count = 0
    grey_spots_count = 0
    aspect_ratios = []

    for cnt in contours:
        area = cv2.contourArea(cnt)
        if area >= 10:
            significant_clusters += 1
            if area <= 450:
                small_spot_count += 1
            else:
                large_lesion_count += 1

            x, y, w, h = cv2.boundingRect(cnt)
            if min(w, h) > 0:
                aspect_ratios.append(max(w, h) / float(min(w, h)))
            if area >= 35:
                roi_grey = grey_center_mask[y : y + h, x : x + w]
                if cv2.countNonZero(roi_grey) > 15:
                    grey_spots_count += 1

            cv2.rectangle(annotated_bgr, (x, y), (x + w, y + h), (38, 38, 220), 2)
            cv2.drawContours(annotated_bgr, [cnt], -1, (0, 195, 255), 1)

    avg_lesion_aspect_ratio = round(float(np.mean(aspect_ratios)), 2) if aspect_ratios else 1.0

    # 6. Save raw and annotated images
    file_ext = Path(original_filename).suffix.lower()
    if file_ext not in [".jpg", ".jpeg", ".png", ".webp"]:
        file_ext = ".jpg"

    unique_id = uuid.uuid4().hex[:12]
    raw_filename = f"scan_{unique_id}{file_ext}"
    annotated_filename = f"annotated_{unique_id}.jpg"

    pil_img.save(str(UPLOADS_DIR / raw_filename), quality=92)
    cv2.imwrite(str(UPLOADS_DIR / annotated_filename), annotated_bgr)

    features = {
        "width": width,
        "height": height,
        "total_pixels": total_pixels,
        "leaf_pixel_count": leaf_pixel_count,
        "leaf_coverage_ratio": round(leaf_coverage_ratio, 3),
        "leaf_aspect_ratio": leaf_aspect_ratio,
        "parallel_vein_score": parallel_vein_score,
        "lesion_pixels": lesion_pixels,
        "lesion_coverage_percent": lesion_coverage_percent,
        "yellowing_percent": yellowing_percent,
        "rust_percent": rust_percent,
        "grey_center_percent": grey_center_percent,
        "chlorophyll_index": chlorophyll_index,
        "significant_lesion_clusters": significant_clusters,
        "small_spot_count": small_spot_count,
        "large_lesion_count": large_lesion_count,
        "grey_spots_count": grey_spots_count,
        "avg_lesion_aspect_ratio": avg_lesion_aspect_ratio,
        "texture_variance": texture_variance,
        "mean_rgb": [round(float(np.mean(r)), 1), round(float(np.mean(g)), 1), round(float(np.mean(b)), 1)],
    }

    return f"/uploads/{raw_filename}", f"/uploads/{annotated_filename}", features, rgb_arr
