"""Turn a built site (dist/) into a private preview bundle.

The live site is built for https://eldolor.github.io/rover-site/, so its pages
link to absolute paths under /rover-site/ and to folders ("notebook/x/").
A private Claude artifact serves files by relative path only, with no folder
index pages. This copies dist/ and rewrites every internal link to a relative
path ending in index.html. Analytics is removed, so preview visits are never
counted.

    npm run build
    python3 scripts/preview_bundle.py dist preview-dist

Then publish preview-dist/ as the dev preview artifact (see DEV-PREVIEW.md).
"""
import os
import re
import shutil
import sys

BASE = "/rover-site/"
ATTR = re.compile(r'(\b(?:href|src|poster|content|data-src|component-url|renderer-url|before-hydration-url)=")([^"]*)(")')
SRCSET = re.compile(r'(\bsrcset=")([^"]*)(")')
CSSURL = re.compile(r'(url\(\s*["\']?)([^"\')]+)(["\']?\s*\))')
GTAG = re.compile(r'<script[^>]*googletagmanager[^>]*></script>|<script[^>]*>(?:(?!</script>).)*gtag\((?:(?!</script>).)*</script>', re.S)


def rel(url, prefix):
    if url.startswith(BASE):
        url = prefix + url[len(BASE):]
    elif url == BASE.rstrip("/"):
        url = prefix
    elif re.match(r"^(?:[a-z]+:|//|#|data:)", url):
        return url
    path, sep, frag = url.partition("#")
    if path == "" and prefix and url.startswith(prefix):
        path = prefix
    if path.endswith("/") or path in ("", "."):
        if path != "" or url.startswith(prefix):
            path = path + "index.html"
    if path.startswith("/"):  # an absolute path outside the base: leave it
        return url
    return path + (sep + frag if sep else "")


def main(src, dst):
    if os.path.exists(dst):
        shutil.rmtree(dst)
    shutil.copytree(src, dst)
    # Artifacts reserve names that start with "_": Astro's _astro/ becomes astro-assets/.
    if os.path.isdir(os.path.join(dst, "_astro")):
        os.rename(os.path.join(dst, "_astro"), os.path.join(dst, "astro-assets"))
    for root, _, files in os.walk(dst):
        depth = os.path.relpath(root, dst).count(os.sep) + (0 if root == dst else 1)
        prefix = "../" * depth
        for name in files:
            p = os.path.join(root, name)
            if name.endswith((".html", ".css", ".js")):
                t = open(p, encoding="utf-8").read()
                if "_astro/" in t:
                    open(p, "w", encoding="utf-8").write(t.replace("_astro/", "astro-assets/"))
            if name.endswith(".html"):
                s = open(p, encoding="utf-8").read()
                s = GTAG.sub("", s)
                if root == dst and name == "index.html" and "claude:search" not in s:
                    s = re.sub(r"(</title>)", r'\1<meta name="claude:search" content="A private preview of the Rover project website from its dev branch, for reading changes before they go public. The same pages as the live site: home, how it works, roadmap and the lab notebook of articles about an indoor object-search robot.">', s, count=1)
                s = ATTR.sub(lambda m: m.group(1) + (rel(m.group(2), prefix) if m.group(1).startswith(("href", "src", "poster", "data-src", "component-url", "renderer-url", "before-hydration-url")) or m.group(2).startswith(BASE) else m.group(2)) + m.group(3), s)
                s = SRCSET.sub(lambda m: m.group(1) + ", ".join(rel(part.strip().split(" ")[0], prefix) + "".join(" " + x for x in part.strip().split(" ")[1:]) for part in m.group(2).split(",")) + m.group(3), s)
                s = CSSURL.sub(lambda m: m.group(1) + rel(m.group(2), prefix) + m.group(3), s)
                open(p, "w", encoding="utf-8").write(s)
            elif name.endswith(".css"):
                s = open(p, encoding="utf-8").read()
                s = CSSURL.sub(lambda m: m.group(1) + rel(m.group(2), prefix) + m.group(3), s)
                open(p, "w", encoding="utf-8").write(s)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
