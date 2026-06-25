"""
Backend API tests for NEW features in tabatinga2surf:
- 14 surfboards seeded with hourly_rate=20 and logo image_url
- Settings logo_url points to bodyboard logo
- Players control (volei/futebol) endpoints
- /api/upload accepts image
- /api/auth/login with empty body
"""
import io
import os
import uuid

import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "").rstrip("/")


# ---------- Surfboards (seeded data validation) ----------
class TestSurfboardsSeed:
    def test_exactly_14_surfboards_with_rate_20_and_logo_image(self):
        response = requests.get(f"{BASE_URL}/api/surfboards")
        assert response.status_code == 200
        boards = response.json()
        assert isinstance(boards, list)
        # Expecting exactly 14 boards as seeded
        assert len(boards) == 14, f"Expected 14 boards, got {len(boards)}"
        for b in boards:
            assert b.get("hourly_rate") == 20.0, f"Board {b.get('name')} has rate {b.get('hourly_rate')}"
            image = (b.get("image_url") or "").lower()
            assert "logo" in image, f"Board {b.get('name')} image_url missing 'logo': {image}"
        print(f"OK - 14 boards, all R$20/h with logo image")


# ---------- Settings ----------
class TestSettingsLogo:
    def test_settings_logo_points_to_bodyboard_logo(self):
        response = requests.get(f"{BASE_URL}/api/settings")
        assert response.status_code == 200
        data = response.json()
        logo_url = (data.get("logo_url") or "").lower()
        assert logo_url, "logo_url missing from settings"
        assert "logo" in logo_url, f"logo_url does not contain 'logo': {logo_url}"
        # Per requirements, the logo lives on customer-assets
        assert "customer-assets" in logo_url, f"logo_url not on customer-assets: {logo_url}"
        print(f"OK - settings logo_url: {logo_url}")


# ---------- Players control ----------
class TestPlayers:
    def test_start_player_volei_then_end_and_history(self):
        # Start
        payload = {"name": f"TEST_Joao_{uuid.uuid4().hex[:6]}", "sport": "volei"}
        r = requests.post(f"{BASE_URL}/api/players/start", json=payload)
        assert r.status_code == 200, f"start failed: {r.status_code} {r.text}"
        player = r.json()
        assert player.get("hourly_rate") == 20.0
        assert player.get("status") == "active"
        assert player.get("sport") == "volei"
        assert "id" in player
        player_id = player["id"]
        print(f"OK - started player {player_id}")

        # Active list
        active_r = requests.get(f"{BASE_URL}/api/players/active")
        assert active_r.status_code == 200
        active_list = active_r.json()
        assert isinstance(active_list, list)
        assert any(p.get("id") == player_id for p in active_list), "started player not in active list"
        print(f"OK - player visible in active list ({len(active_list)} active)")

        # End
        end_r = requests.put(
            f"{BASE_URL}/api/players/{player_id}/end", json={"final_amount": 25.5}
        )
        assert end_r.status_code == 200, f"end failed: {end_r.status_code} {end_r.text}"
        ended = end_r.json()
        # Backend returns {"success": True}; status persistence verified via history below
        assert ended.get("success") is True or ended.get("status") == "completed"
        print(f"OK - player ended")

        # History
        hist_r = requests.get(f"{BASE_URL}/api/players/history")
        assert hist_r.status_code == 200
        history = hist_r.json()
        assert any(p.get("id") == player_id for p in history), "ended player not in history"
        print(f"OK - player in history ({len(history)} total)")

    def test_start_player_invalid_sport_returns_400(self):
        r = requests.post(
            f"{BASE_URL}/api/players/start",
            json={"name": "TEST_x", "sport": "tenis"},
        )
        assert r.status_code == 400, f"Expected 400 for invalid sport, got {r.status_code}: {r.text}"
        print("OK - invalid sport returns 400")


# ---------- Upload ----------
class TestUpload:
    def test_upload_image_returns_accessible_url(self):
        # Minimal valid PNG (1x1 transparent pixel)
        png_bytes = bytes.fromhex(
            "89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4"
            "890000000a49444154789c6300010000000500010d0a2db40000000049454e44ae426082"
        )
        files = {"file": ("test.png", io.BytesIO(png_bytes), "image/png")}
        r = requests.post(f"{BASE_URL}/api/upload", files=files)
        assert r.status_code == 200, f"upload failed: {r.status_code} {r.text}"
        data = r.json()
        assert "url" in data, f"upload response missing url: {data}"
        url = data["url"]
        # Build absolute URL if relative
        full_url = url if url.startswith("http") else f"{BASE_URL}{url}"
        get_r = requests.get(full_url)
        assert get_r.status_code == 200, f"uploaded file not accessible: {full_url} -> {get_r.status_code}"
        print(f"OK - upload OK and reachable: {full_url}")


# ---------- Auth (login without password) ----------
class TestAuthOpen:
    def test_login_empty_body_returns_success_admin(self):
        r = requests.post(f"{BASE_URL}/api/auth/login", json={})
        assert r.status_code == 200, f"empty login failed: {r.status_code} {r.text}"
        data = r.json()
        assert data.get("success") is True
        assert data.get("username") == "admin"
        print("OK - empty-body login returns success/admin")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
