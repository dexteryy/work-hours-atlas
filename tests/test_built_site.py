from decimal import Decimal
from html.parser import HTMLParser
import json
from pathlib import Path
from statistics import median
import unittest


ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "public"


class AppDocument(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.markup = path.read_text(encoding="ascii")
        self.lang = None
        self.external_code = []
        self.feed(self.markup)

    def handle_starttag(self, tag, attributes):
        attributes = dict(attributes)
        if tag == "html":
            self.lang = attributes["lang"]
        if (tag == "script" and "src" in attributes
                or tag == "link" and attributes.get("rel") == "stylesheet"):
            self.external_code.append(attributes)

    def dataset(self):
        marker = "window.PANORAMA_DATA = "
        marker_at = self.markup.index(marker) + len(marker)
        return json.JSONDecoder(parse_float=Decimal).raw_decode(self.markup[marker_at:])[0]


class BuiltSiteTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.config = json.loads((ROOT / "data/atlas.json").read_text(encoding="utf-8"), parse_float=Decimal)
        cls.entries = [
            (AppDocument(SITE / "index.html"), "en"),
            (AppDocument(SITE / "en/index.html"), "en"),
            (AppDocument(SITE / "zh/index.html"), "zh-CN"),
            (AppDocument(SITE / "app-bundled-v1.html"), "en"),
            (AppDocument(ROOT / "work-hours-explorer.html"), "en"),
        ]
        cls.runtime = cls.entries[0][0].dataset()

    def test_documents_have_matching_data_and_inline_code(self):
        for document, language in self.entries:
            self.assertEqual(document.lang, language)
            self.assertEqual(document.external_code, [])
            self.assertEqual(document.dataset(), self.runtime)
        self.assertEqual(self.entries[0][0].markup, self.entries[3][0].markup)

    def test_group_names_and_points_match_config(self):
        groups = self.config["groups"]
        display_groups = self.runtime["groups"]
        self.assertEqual([group["id"] for group in display_groups], [group["id"] for group in groups])
        for source, display in zip(groups, display_groups):
            with self.subTest(group=source["id"]):
                self.assertEqual(display["label"], source["name"]["zh"])
                self.assertEqual(display["labelEn"], source["name"]["en"])
                self.assertEqual(display["family"], source["family"])
                self.assertEqual(display["color"], source["color"])
                self.assertEqual(display["aliases"], source.get("aliases", []))
        points = self.config["points"]
        display_points = self.runtime["points"]
        self.assertEqual([point["id"] for point in display_points], [point["id"] for point in points])
        group_ids = {group["id"] for group in groups}
        for source, display in zip(points, display_points):
            with self.subTest(point=source["id"]):
                self.assertIn(source["group"], group_ids)
                for field in ("group", "kind", "hours", "pay"):
                    self.assertEqual(display[field], source[field])
                self.assertEqual(display["name"], source["name"]["zh"])
                self.assertEqual(display["nameEn"], source["name"]["en"])
                self.assertEqual(display["aliases"], source.get("aliases", []))
                for axis in ("hours", "pay"):
                    bounds = (source.get("ranges") or {}).get(axis) or [None, None]
                    self.assertEqual([display[axis + "Low"], display[axis + "High"]], bounds)

    def test_data_notes_match_in_both_languages(self):
        self.assertEqual(self.runtime["units"], self.config["units"])
        self.assertEqual(self.runtime["notes"], [note["zh"] for note in self.config["notes"]])
        self.assertEqual(self.runtime["notesEn"], [note["en"] for note in self.config["notes"]])

    def test_reference_medians_use_only_configured_members(self):
        members = self.config["reference"]["members"]
        self.assertEqual(self.runtime["reference"]["members"], members)
        points = {point["id"]: point for point in self.config["points"]}
        for axis in ("hours", "pay"):
            expected = median(Decimal(points[member][axis]) for member in members)
            self.assertEqual(self.runtime["medians"][axis], expected)

    def test_overview_contains_configured_limits_and_every_point_range(self):
        self.assertEqual(self.runtime["views"]["country"], self.config["views"]["country"])
        for axis in ("hours", "pay"):
            with self.subTest(axis=axis):
                low, high = self.runtime["views"]["overview"][axis]
                requested_low, requested_high = self.config["views"]["overview"][axis]
                self.assertLessEqual(low, requested_low)
                self.assertGreaterEqual(high, requested_high)
                for point in self.config["points"]:
                    center = point[axis]
                    start, end = (point.get("ranges") or {}).get(axis) or [center, center]
                    self.assertLessEqual(low, min(start, center), point["id"])
                    self.assertGreaterEqual(high, max(end, center), point["id"])


if __name__ == "__main__":
    unittest.main()
