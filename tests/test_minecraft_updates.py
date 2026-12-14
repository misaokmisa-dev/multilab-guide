"""Run against the real templates without writing files or contacting Mojang."""
from copy import deepcopy
from html import unescape
from pathlib import Path
import json
import re
import unittest
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"scripts"))
import render_minecraft_updates as mc


class ReleasePages(unittest.TestCase):
    def setUp(self):
        self.data = json.loads(mc.DATA.read_text(encoding="utf-8"))
        self.latest = mc.validate(self.data)

    def candidate(self):
        item = deepcopy(self.latest["java"])
        nums = item["version"].split(".")
        if len(nums) == 2:
            nums.append("0")
        nums[-1] = str(int(nums[-1]) + 1)
        item["version"] = ".".join(nums)
        item["source"] = "https://www.minecraft.net/en-us/article/minecraft-java-edition-" + "-".join(nums)
        item["summary"] = "自動テスト用の検証データ <script>invalid</script>"
        item["date"] = self.data["reviewed"][:10]
        item.pop("japan",None)
        self.data["releases"].insert(0,item)
        return item

    def test_later_stable_promotes_on_both_pages_and_preserves_history(self):
        row = self.candidate()
        for text in mc.outputs(self.data).values():
            self.assertIn("<b>"+row["version"]+"</b>",text)
            self.assertNotIn("<script>invalid",text)
        blocks = mc.render(self.data)
        self.assertIn(row["version"],blocks["head"])
        self.assertIn(self.latest["java"]["source"],blocks["history"])
        self.assertIn(self.latest["java-test"]["source"],blocks["testing"])
        self.assertNotIn(self.latest["java-test"]["source"],blocks["stable"])
        self.assertIn("&lt;script&gt;",blocks["stable"])

    def test_a_test_build_is_never_stable(self):
        row = self.candidate()
        row["source"] += "-Release-Candidate-1"
        with self.assertRaises(ValueError): mc.validate(self.data)
        row["source"] = row["source"].removesuffix("-Release-Candidate-1")
        row["version"] += " Release Candidate 1"
        with self.assertRaises(ValueError): mc.validate(self.data)

    def test_distinct_search_and_share_metadata_follow_the_stable_versions(self):
        new_java = self.candidate()
        self.data["feature"]["name"] = 'Ice & "Snow" </script>'
        records = {}
        for path, text in mc.outputs(self.data).items():
            def one(pattern):
                match, = re.findall(pattern, text)
                return unescape(match)
            title = one(r"<title>([^<]*)</title>")
            desc = one(r'<meta name="description" content="([^"]*)">')
            url = one(r'<link rel="canonical" href="([^"]*)">')
            self.assertEqual(title.count("マイクラ"), 1)
            self.assertEqual(text.count("<h1"), 1)
            for key, value in (("title", title), ("description", desc), ("url", url)):
                self.assertEqual(one(rf'<meta property="og:{key}" content="([^"]*)">'), value)
            ld, = re.findall(r'<script type="application/ld\+json">(.*?)</script>', text, re.S)
            page, crumbs = json.loads(ld)["@graph"]
            self.assertEqual(page.get("headline", page.get("name")), title)
            self.assertEqual(page["description"], desc)
            self.assertEqual(crumbs["itemListElement"][-1]["item"], url)
            self.assertEqual(url, mc.GUIDE_URL if path.parent == mc.BASE else mc.URL)
            records[url] = title, desc
        guide, detail = records[mc.GUIDE_URL], records[mc.URL]
        self.assertIn("アイテム図鑑", guide[0])
        self.assertIn("最新アップデート", detail[0])
        self.assertNotEqual(guide[1], detail[1])
        for value in detail:
            self.assertIn("Java版" + new_java["version"], value)
            self.assertIn("統合版" + self.latest["bedrock"]["version"], value)
            for key in ("java-test", "bedrock-test"):
                self.assertNotIn(self.latest[key]["version"], value)
        self.assertIn(self.data["feature"]["name"], detail[1])
        self.assertIn(mc.jp(self.data["feature"]["date"]), detail[1])

    def test_sitemap_only_advances_the_two_guide_dates(self):
        def entry(url, day):
            return f"<url><loc>{url}</loc><lastmod>{day}</lastmod></url>"
        other = entry(mc.URL + "ver-26-3", "2026-10-29")
        newer = entry(mc.GUIDE_URL, "2026-12-16")
        xml = other + newer + entry(mc.URL, "2026-10-29")
        stamp = "2026-12-14T21:19:58+09:00"
        result = mc.sitemap_dates(xml, stamp)
        self.assertEqual(result, other + newer + entry(mc.URL, "2026-12-14"))
        self.assertEqual(result, mc.sitemap_dates(result, stamp))

    def test_untrusted_source_future_date_duplicate_or_downgrade(self):
        row = self.candidate()
        for key, bad in (("source","https://www.minecraft.net.invalid/en-us/article/test"),
                         ("date","2099-01-01"), ("version",self.latest["java"]["version"]),
                         ("version","1.0.1")):
            before = row[key]
            row[key] = bad
            with self.assertRaises(ValueError): mc.validate(self.data)
            row[key] = before

    def test_all_channels_are_required(self):
        self.data["releases"] = [x for x in self.data["releases"] if x["channel"] != "bedrock-test"]
        with self.assertRaises(ValueError): mc.validate(self.data)


if __name__ == "__main__":
    unittest.main()
