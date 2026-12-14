"""Run against the real templates without writing files or contacting Mojang."""
from copy import deepcopy
from pathlib import Path
import json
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
