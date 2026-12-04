import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import build_pages as b

posts = [{"foto": f"img/boheme/instagram/{i}.jpg", "tipo": t} for i, t in
         [("1", "IMAGE"), ("2", "VIDEO"), ("3", "CAROUSEL_ALBUM"), ("4", "IMAGE")]]
m = "".join(f'<li><img src="{p["foto"]}"></li>' for p in posts)
wrap = f"<ul>{m}</ul>"
assert b.filter_feed_markup(wrap, posts, "feed", None) == wrap
assert b.filter_feed_markup(wrap, posts, "foto", None).count("<li>") == 2
assert b.filter_feed_markup(wrap, posts, "foto", 1).count("<li>") == 1
assert b.filter_feed_markup(wrap, posts, "video", None).count("<li>") == 1
assert b.filter_feed_markup(wrap, [{"foto": p["foto"]} for p in posts], "video", None) == wrap  # no type saved: fallback
print("ok")
