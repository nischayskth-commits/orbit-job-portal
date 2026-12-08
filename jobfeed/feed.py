"""Utilities for cleaning and searching the fresher job feed."""
from __future__ import annotations

import json
import re
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

CITY_ALIASES = {
    "bangalore": "Bengaluru",
    "gurgaon": "Gurugram",
    "delhi": "New Delhi",
    "navi mumbai": "Mumbai",
}

_TRACKING_KEYS = {"fbclid", "gclid", "ref", "source"}


def load(path="data/jobs.json"):
    """Load job records from a JSON file."""
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def normalize_city(city):
    """Normalize whitespace, capitalization, and common city aliases."""
    if city is None:
        return ""
    cleaned = " ".join(str(city).strip().split())
    if not cleaned:
        return ""
    return CITY_ALIASES.get(cleaned.casefold(), cleaned.title())


def min_years(experience):
    """Return the minimum experience accepted by a post.

    Examples: '0-2 yrs' -> 0, '1-3 years' -> 1, '5+ years' -> 5.
    Fresher and internship labels are treated as zero years.
    """
    if experience is None:
        return None
    value = str(experience).casefold()
    if "fresher" in value or "intern" in value:
        return 0
    nums = re.findall(r"\d+(?:\.\d+)?", value)
    if not nums:
        return None
    number = float(nums[0])
    return int(number) if number.is_integer() else number


def is_fresher(job):
    """A post is fresher-friendly if it accepts zero or one years."""
    years = min_years(job.get("experience", ""))
    return years is not None and years <= 1


def _canonical_url(url):
    """Remove common tracking query parameters before comparing URLs."""
    if not url:
        return ""
    parts = urlsplit(str(url).strip())
    query = [
        (key, value)
        for key, value in parse_qsl(parts.query, keep_blank_values=True)
        if not key.casefold().startswith("utm_") and key.casefold() not in _TRACKING_KEYS
    ]
    return urlunsplit((parts.scheme.casefold(), parts.netloc.casefold(), parts.path.rstrip("/"), urlencode(sorted(query)), ""))


def dedupe(jobs):
    """Remove duplicate posts, ignoring case and URL tracking parameters."""
    seen_details, seen_urls, output = set(), set(), []
    for job in jobs:
        company = " ".join(str(job.get("company", "")).split()).casefold()
        title = " ".join(str(job.get("title", "")).split()).casefold()
        city = normalize_city(job.get("city", "")).casefold()
        details_key = (company, title, city)
        url_key = _canonical_url(job.get("url"))

        if details_key in seen_details or (url_key and url_key in seen_urls):
            continue
        seen_details.add(details_key)
        if url_key:
            seen_urls.add(url_key)
        output.append(job)
    return output


def fresher_feed(jobs):
    """Return deduplicated fresher-friendly jobs with normalized cities."""
    cleaned = []
    for job in dedupe(jobs):
        if is_fresher(job):
            cleaned.append(dict(job, city=normalize_city(job.get("city", ""))))
    return cleaned


def search(jobs, city=None, role_contains=None, fresher_only=True):
    """Search jobs by city and role, optionally limiting results to freshers.

    Results are deduplicated, have normalized city names, and are sorted newest
    first using the ISO date in ``posted_on``.
    """
    results = fresher_feed(jobs) if fresher_only else [
        dict(job, city=normalize_city(job.get("city", ""))) for job in dedupe(jobs)
    ]

    if city and city.strip():
        wanted_city = normalize_city(city).casefold()
        results = [job for job in results if normalize_city(job.get("city", "")).casefold() == wanted_city]

    if role_contains and role_contains.strip():
        term = role_contains.strip().casefold()
        results = [job for job in results if term in str(job.get("title", "")).casefold()]

    return sorted(results, key=lambda job: str(job.get("posted_on", "")), reverse=True)
