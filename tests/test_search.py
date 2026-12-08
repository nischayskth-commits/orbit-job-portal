from jobfeed.feed import search


def sample_jobs():
    return [
        {"id": "1", "title": "Junior Data Analyst", "company": "A", "city": "PUNE", "experience": "0-2 yrs", "posted_on": "2026-11-01", "url": "https://example.test/1"},
        {"id": "2", "title": "Senior Analyst", "company": "B", "city": "Pune", "experience": "5+ years", "posted_on": "2026-11-03", "url": "https://example.test/2"},
        {"id": "3", "title": "Frontend Developer", "company": "C", "city": "Bangalore", "experience": "Fresher", "posted_on": "2026-11-05", "url": "https://example.test/3"},
    ]


def test_search_filters_city_role_and_fresher_by_default():
    results = search(sample_jobs(), city="pune", role_contains="ANALYST")
    assert [job["id"] for job in results] == ["1"]
    assert results[0]["city"] == "Pune"


def test_search_can_include_non_fresher_roles_and_sorts_newest_first():
    results = search(sample_jobs(), fresher_only=False)
    assert [job["id"] for job in results] == ["3", "2", "1"]


def test_search_city_alias():
    results = search(sample_jobs(), city="BANGALORE")
    assert [job["city"] for job in results] == ["Bengaluru"]
