from __future__ import annotations

from unittest.mock import patch

from movienight import hls_downloader
from movienight.main import is_ad_url


def test_sanitize_filename_removes_illegal_chars():
    assert hls_downloader.sanitize_filename('Spider-Man: Brand/New*Day?') == "Spider-Man_ Brand_New_Day"
    assert hls_downloader.sanitize_filename("   ...   ") == "MovieNight_Video"
    assert len(hls_downloader.sanitize_filename("a" * 150)) == 90


def test_build_headers_includes_referer_origin_and_cookie():
    headers = hls_downloader._build_headers(
        referer="https://embed.example.com/movie/123",
        user_agent="CustomAgent/1.0",
        cookie="session=abc",
    )
    assert headers["User-Agent"] == "CustomAgent/1.0"
    assert headers["Referer"] == "https://embed.example.com/movie/123"
    assert headers["Origin"] == "https://embed.example.com"
    assert headers["Cookie"] == "session=abc"


def test_inspect_m3u8_direct_mp4():
    res = hls_downloader.inspect_m3u8("https://cdn.example.com/video.mp4?token=1")
    assert res["type"] == "direct"
    assert res["variants"] == [
        {"label": "Direct MP4", "url": "https://cdn.example.com/video.mp4?token=1"}
    ]


def test_inspect_m3u8_master_playlist_sorts_by_bandwidth():
    master = (
        "#EXTM3U\n"
        "#EXT-X-STREAM-INF:BANDWIDTH=1400000,RESOLUTION=854x480\n"
        "low/index.m3u8\n"
        "#EXT-X-STREAM-INF:BANDWIDTH=5500000,RESOLUTION=1920x1080\n"
        "high/index.m3u8\n"
    ).encode("utf-8")

    with patch.object(hls_downloader, "_fetch_bytes", return_value=master):
        res = hls_downloader.inspect_m3u8("https://cdn.example.com/master.m3u8")

    assert res["type"] == "master"
    assert len(res["variants"]) == 2
    assert res["variants"][0]["label"] == "1080p • 5500 kbps"
    assert res["variants"][0]["url"] == "https://cdn.example.com/high/index.m3u8"
    assert res["variants"][1]["label"] == "480p • 1400 kbps"


def test_parse_media_segments_handles_map_and_encryption():
    playlist = (
        "#EXTM3U\n"
        '#EXT-X-KEY:METHOD=AES-128,URI="key.bin"\n'
        '#EXT-X-MAP:URI="init.mp4"\n'
        "seg_001.ts\n"
        "seg_002.ts\n"
    ).encode("utf-8")

    with patch.object(hls_downloader, "_fetch_bytes", return_value=playlist):
        segments, encrypted = hls_downloader._parse_media_segments(
            "https://cdn.example.com/stream/index.m3u8", {}
        )

    assert encrypted is True
    assert segments == [
        "https://cdn.example.com/stream/init.mp4",
        "https://cdn.example.com/stream/seg_001.ts",
        "https://cdn.example.com/stream/seg_002.ts",
    ]


def test_is_ad_url_blocks_ad_hosts_and_allows_streams():
    assert is_ad_url("https://ads.doubleclick.net/pixel") is True
    assert is_ad_url("https://www.popads.net/pop.js") is True
    assert is_ad_url("https://player.vidfast.vc/movie/438631") is False
    assert is_ad_url("https://api.framextv.app/api/proxy") is False
