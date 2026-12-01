import sys
import io
import json
from pathlib import Path
from fastapi.testclient import TestClient

from app.main import app
from app.config import SAMPLE_DIR

client = TestClient(app)

def run_tests():
    print("=== STARTING AGRISHIELD BACKEND INTEGRATION TEST SUITE ===")
    passed = 0
    total = 0

    def assert_test(name, condition, extra=""):
        nonlocal passed, total
        total += 1
        if condition:
            passed += 1
            print(f" [PASS] {name} {extra}")
        else:
            print(f" [FAIL] {name} {extra}")
            sys.exit(1)

    # 1. Health
    res = client.get("/api/health")
    assert_test("GET /api/health returns 200", res.status_code == 200, res.json().get("status"))

    # 2. Disease Reference
    res = client.get("/api/diseases")
    assert_test("GET /api/diseases returns items", res.status_code == 200 and len(res.json()) >= 15, f"Count: {len(res.json())}")

    res = client.get("/api/diseases/paddy_blast")
    assert_test("GET /api/diseases/paddy_blast returns 200", res.status_code == 200, res.json().get("scientific_name"))

    # 3. 1-Click Sample Predictions (Indian Crops)
    samples = ["paddy_healthy", "paddy_blast", "mirchi_leaf_curl", "mirchi_anthracnose", "cotton_bacterial_blight", "wheat_leaf_rust"]
    sample_scan_ids = []
    for s in samples:
        res = client.post(f"/api/predict/sample?sample_key={s}")
        assert_test(f"POST /api/predict/sample?sample_key={s}", res.status_code == 200, f"{res.json().get('predicted_class')} ({res.json().get('confidence_percent')}%)")
        sample_scan_ids.append(res.json()["scan_id"])

    # 4. Valid Image Upload (Real Multipart with crop_hint)
    sample_img_path = SAMPLE_DIR / "sample_paddy_blast_1.jpg"
    with open(sample_img_path, "rb") as f:
        img_bytes = f.read()

    files = {"file": ("field_leaf.jpg", io.BytesIO(img_bytes), "image/jpeg")}
    res = client.post("/api/predict?crop_hint=Paddy&notes=Test%20Upload%20Note", files=files)
    assert_test("POST /api/predict with crop_hint=Paddy", res.status_code == 200 and res.json().get("crop") == "Paddy", f"Scan ID: {res.json().get('scan_id')}, Class: {res.json().get('predicted_class')}")
    uploaded_scan_id = res.json()["scan_id"]

    # 5. Invalid File Upload (Validation Test)
    bad_files = {"file": ("malicious.txt", io.BytesIO(b"Not an image"), "text/plain")}
    res = client.post("/api/predict", files=bad_files)
    assert_test("POST /api/predict rejects non-image MIME type (400)", res.status_code == 400, res.json().get("detail"))

    # 6. Empty File Upload
    empty_files = {"file": ("empty.jpg", io.BytesIO(b""), "image/jpeg")}
    res = client.post("/api/predict", files=empty_files)
    assert_test("POST /api/predict rejects empty file (400)", res.status_code == 400, res.json().get("detail"))

    # 7. Scans List and Filters
    res = client.get("/api/scans")
    assert_test("GET /api/scans returns scan list", res.status_code == 200 and len(res.json()) > 0, f"Total scans: {len(res.json())}")

    res = client.get("/api/scans?crop=Paddy&status=Diseased")
    assert_test("GET /api/scans with crop and status filters", res.status_code == 200 and len(res.json()) > 0, f"Filtered scans: {len(res.json())}")

    # 8. Scan Detail
    res = client.get(f"/api/scans/{uploaded_scan_id}")
    assert_test(f"GET /api/scans/{uploaded_scan_id} detail", res.status_code == 200, f"Class: {res.json().get('predicted_class')}")

    # 9. Scan Deletion
    res = client.delete(f"/api/scans/{uploaded_scan_id}")
    assert_test(f"DELETE /api/scans/{uploaded_scan_id}", res.status_code == 200, res.json().get("message"))

    # Verify deletion in DB
    res = client.get(f"/api/scans/{uploaded_scan_id}")
    assert_test("Verify scan no longer exists (404)", res.status_code == 404)

    # 10. Analytics Overview
    res = client.get("/api/analytics/overview")
    data = res.json()
    assert_test("GET /api/analytics/overview returns real aggregations", res.status_code == 200 and "overall_health_rate" in data, f"Health Rate: {data.get('overall_health_rate')}%")

    # 11. Disease Analytics
    res = client.get("/api/analytics/diseases")
    data = res.json()
    assert_test("GET /api/analytics/diseases returns distributions & benchmarks", res.status_code == 200 and len(data.get("model_benchmarks", [])) == 3)

    # 12. Edge & Cloud Status
    res = client.get("/api/devices/status")
    data = res.json()
    assert_test("GET /api/devices/status returns devices & cloud telemetry", res.status_code == 200 and len(data.get("devices", [])) >= 2)

    # 13. Simulator Toggle
    res = client.post("/api/devices/simulator/toggle")
    assert_test("POST /api/devices/simulator/toggle toggles hardware mode", res.status_code == 200, res.json().get("mode"))

    # 14. Edge Keepalive Ping
    res = client.post("/api/devices/ping?device_id=EDGE-JETSON-NX-01")
    assert_test("POST /api/devices/ping returns round-trip ACK", res.status_code == 200, f"Round-trip: {res.json().get('round_trip_ms')}ms")

    # 15. Recommendations & Field Plan
    res = client.get("/api/recommendations")
    assert_test("GET /api/recommendations returns guidelines", res.status_code == 200 and "general_spraying_rules" in res.json())

    plan_req = {
        "plot_name": "Plot A - East Godavari",
        "crop": "Paddy",
        "disease_detected": "Paddy Leaf Blast",
        "severity_percent": 30.0,
        "field_area_ha": 3.0,
        "equipment_type": "Boom Sprayer",
        "weather_temperature_c": 26.0,
        "weather_wind_speed_kmh": 6.5,
        "weather_humidity_percent": 75.0
    }
    res = client.post("/api/recommendations/field-plan", json=plan_req)
    plan_data = res.json()
    assert_test("POST /api/recommendations/field-plan generates VRS plan", res.status_code == 200 and len(plan_data.get("variable_rate_prescription", [])) == 3, f"Plan: {plan_data.get('plan_id')}, Urgency: {plan_data.get('urgency')}")

    print(f"\n=== ALL {passed}/{total} BACKEND INTEGRATION TESTS PASSED PERFECTLY ===")

if __name__ == "__main__":
    run_tests()
