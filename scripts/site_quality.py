#!/usr/bin/env python3
"""scripts/site_quality.py -- the website checklist, as far as a script can
check it (WEBSITE-CHECKLIST.md).

    python3 scripts/site_quality.py check <dir> [--base /rover-site/]
                        audit a built site (dist/) or a local copy; exit 1 on a hard failure
    python3 scripts/site_quality.py hook
                        PreToolUse hook (.claude/settings.json): the claude-artifacts publish
                        tools, and `git push` of main (which deploys the site)

`git push` with `main` in the command: the hook builds the site
(`npm run build`, as the deploy workflow does) and checks dist/ with the
base /rover-site/. A failed build or a hard failure denies the push.

The hook acts only on calls whose `slug` names the website
(`WEBSITE_SLUGS`); every other call passes untouched. On the website:

* publish_files   the HTML files it sends are checked on disk, with their
                  site root found from each file's `path` and `as`. Links
                  are checked against that root: a missing page, stylesheet
                  or script is hard when the root holds the home page; a
                  missing image or video is always soft (a local copy
                  often leaves out media that is already published).
* publish_version the inline `content` is checked as one page.
* edit_version    every `new_text` is checked for the publication rules
                  and for an image with no alt text.

A hard failure denies the call with the reasons. Soft findings, and the
checklist's judgement items, come back as context for the agent. Any
error inside the hook is no opinion: the publish proceeds.

Standard library only: hooks run under whatever `python3` is on PATH.
"""
from __future__ import annotations

import json
import os
import re
import subprocess
import sys
from html.parser import HTMLParser

# The claude-artifacts slug of "Rover website preview".
WEBSITE_SLUGS = {"8e9506df-c8ed-41d1-bd20-ede54d4f1a09"}
ARTIFACT_URLS = {"JcBmhefJuLwztRdsTszp8G"}

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE_BASE = "/rover-site/"
IMAGE_SOFT_BYTES = 300 * 1024
VIDEO_SOFT_BYTES = 2 * 1024 * 1024

# Publication rule (CLAUDE.md rule 4): nothing about the Rover's hardware
# faults. Generic phrases only, so this public file names no fault itself;
# the site's firmware notes ("stock firmware", "flash the patched
# firmware") still pass.
BANNED = [
    (re.compile(r"\bdefective\b", re.I), "a defective part"),
    (re.compile(r"\bhardware\s+(fault|failure|defect)s?\b", re.I), "a hardware fault"),
    (re.compile(r"\breplacement\s+(board|unit|part|chassis)\b", re.I),
     "a replacement part"),
    (re.compile(r"\b(board|unit|part)\s+(is|was|being|to be|gets?)\s+replaced\b", re.I),
     "a part being replaced"),
    (re.compile(r"\breplac(e|es|ed|ing)\s+the\s+(board|unit)\b", re.I),
     "replacing a part"),
    (re.compile(r"\breplacement\s+arrives\b", re.I), "a replacement's arrival"),
    (re.compile(r"\bRMA\b"), "a return (RMA)"),
]

JUDGEMENT = (
    "Website checklist, judgement items (WEBSITE-CHECKLIST.md): "
    "the home page's first screen says what Rover is; the next step is visible at 390 px; "
    "sections are short and summaries still match; phones get phone-sized media; "
    "a 390 px screenshot with the stylesheet loaded; contrast AA in light and dark, "
    "visible focus; one visual style; dates and status claims still true; "
    "the robot shown in action; every page has a way onward; nothing claimed "
    "trained, measured or deployed unless its plan says so; no spending, personal "
    "items or floor plans."
)


class Page(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.lang = None
        self.viewport = False
        self.main = False
        self.description = False
        self.stylesheet = False
        self.nav_main = False
        self.try_it = False
        self.heads: list[int] = []
        self.imgs: list[dict] = []
        self.videos: list[dict] = []
        self.ids: set[str] = set()
        self.links: list[str] = []
        self.times = 0
        self.tldr = False
        self._fig_seq = 0
        self._figs: list[int] = []   # open figures, innermost last
        self._in_a = False
        self._a_text = ""
        self.text: list[str] = []
        self._skip = 0

    def handle_starttag(self, tag, attrs):
        a = {k: (v if v is not None else "") for k, v in attrs}
        if "id" in a:
            self.ids.add(a["id"])
        if tag in ("script", "style"):
            self._skip += 1
        if tag == "html":
            self.lang = a.get("lang") or None
        elif tag == "meta" and a.get("name") == "viewport":
            self.viewport = True
        elif tag == "meta" and a.get("name") == "description" and a.get("content"):
            self.description = True
        elif tag == "link" and "stylesheet" in a.get("rel", "") and a.get("href"):
            self.stylesheet = True
        elif tag == "main":
            self.main = True
        elif tag == "nav" and a.get("aria-label") == "Main":
            self.nav_main = True
        elif tag == "time":
            self.times += 1
        elif tag == "aside" and "tldr" in a.get("class", ""):
            self.tldr = True
        elif tag == "figure":
            self._fig_seq += 1
            self._figs.append(self._fig_seq)
        elif tag == "figcaption" and self._figs:
            for v in self.videos:
                if v.get("_fig") == self._figs[-1]:
                    v["_caption"] = True
        elif re.fullmatch(r"h[1-6]", tag):
            self.heads.append(int(tag[1]))
        elif tag == "img":
            self.imgs.append(a)
        elif tag == "video":
            a["_fig"] = self._figs[-1] if self._figs else 0
            self.videos.append(a)
        if tag == "a":
            self._in_a, self._a_text = True, ""
        for k in ("href", "src", "poster"):
            if a.get(k):
                self.links.append(a[k])
        if a.get("srcset"):
            self.links += [p.strip().split()[0] for p in a["srcset"].split(",") if p.strip()]

    def handle_endtag(self, tag):
        if tag in ("script", "style") and self._skip:
            self._skip -= 1
        if tag == "figure" and self._figs:
            self._figs.pop()
        if tag == "a" and self._in_a:
            self._in_a = False
            if self._a_text.strip() == "Try it":
                self.try_it = True

    def handle_data(self, data):
        if self._in_a:
            self._a_text += data
        if not self._skip:
            self.text.append(data)


class Report:
    def __init__(self) -> None:
        self.hard: list[str] = []
        self.soft: list[str] = []

    def h(self, where: str, msg: str) -> None:
        self.hard.append(f"{where}: {msg}")

    def s(self, where: str, msg: str) -> None:
        self.soft.append(f"{where}: {msg}")


def banned_hits(text: str) -> list[str]:
    return [why for rx, why in BANNED if rx.search(text)]


def check_page(rel: str, html: str, rep: Report, root: str | None = None,
               links_hard: bool = False, base: str = "") -> None:
    p = Page()
    p.feed(html)
    visible = " ".join(p.text)
    for why in banned_hits(visible):
        rep.h(rel, f"publication rule: mentions {why} (CLAUDE.md rule 4)")
    if not p.lang:
        rep.h(rel, "no lang on <html>")
    if not p.viewport:
        rep.h(rel, "no viewport meta tag")
    # An old address that only sends the reader on (src/pages/[section]/[old].astro)
    # has no page layout to check. Its link must still land.
    if re.search(r"<body data-moved\b", html):
        check_links(rel, p, rep, root, links_hard, base)
        return
    if not p.main:
        rep.h(rel, "no <main> landmark")
    n1 = p.heads.count(1)
    if n1 != 1:
        rep.h(rel, f"{n1} h1 headings (want exactly 1)")
    for a, b in zip(p.heads, p.heads[1:]):
        if b > a + 1:
            rep.h(rel, f"heading level skipped: h{a} then h{b}")
            break
    if not p.description:
        rep.s(rel, "no meta description")
    if not p.stylesheet:
        rep.s(rel, "does not link the shared stylesheet")
    if not p.nav_main or not p.try_it:
        rep.s(rel, "main nav or its 'Try it' link is missing")
    for i in p.imgs:
        src = i.get("src", "?")
        if "alt" not in i:
            rep.h(rel, f"image with no alt text: {src}")
        is_logo = src.endswith("favicon.svg")
        if not is_logo and i.get("loading") != "lazy" and i.get("fetchpriority") != "high":
            rep.s(rel, f"image neither lazy nor marked high priority: {src}")
    for v in p.videos:
        src = v.get("src", "?")
        if "autoplay" in v and ("muted" not in v or "controls" not in v):
            rep.h(rel, f"autoplaying video without muted and controls: {src}")
        if not v.get("aria-label") and not v.get("_caption"):
            rep.s(rel, f"video with no label or caption: {src}")
    if re.match(r"notebook/[^/]+/index\.html$", rel):
        if not p.times:
            rep.s(rel, "story entry with no <time> date")
        if not p.tldr:
            rep.s(rel, "story entry with no 'In short' summary")
    check_links(rel, p, rep, root, links_hard, base)


def check_links(rel: str, p: Page, rep: Report, root: str | None,
                links_hard: bool, base: str) -> None:
    if root is None:
        return
    d = os.path.dirname(rel)
    for link in p.links:
        if re.match(r"(?i)(https?:|mailto:|data:|javascript:|tel:|//)", link):
            continue
        path, _, frag = link.partition("#")
        path = path.split("?")[0]
        if path.startswith("/"):
            # Root-relative: inside the site only under its base path.
            if not base or not (path + "/").startswith(base):
                rep.s(rel, f"link outside the site's base path: {link}")
                continue
            path = path[len(base):] if len(path) >= len(base) else ""
            if not path:
                path = "index.html"
            sub = os.path.relpath(path or ".", d or ".")
            path = sub
        if not path:
            if frag and frag not in p.ids:
                (rep.h if links_hard else rep.s)(rel, f"broken anchor #{frag}")
            continue
        tgt = os.path.normpath(os.path.join(d, path))
        full = os.path.join(root, tgt)
        if os.path.isdir(full):
            full = os.path.join(full, "index.html")
        if not os.path.isfile(full):
            # A page, stylesheet or script missing is a broken site. Media
            # is often left out of a local copy (it is published once and
            # kept), so a missing image or video is soft.
            page_like = (tgt.endswith((".html", ".css", ".js")) or link.split("#")[0].endswith("/")
                         or "." not in os.path.basename(tgt))
            (rep.h if links_hard and page_like else rep.s)(rel, f"broken link {link}" + (
                "" if page_like else " (not in the local copy; confirm it is published)"))
        elif frag and full.endswith(".html"):
            q = Page()
            with open(full, encoding="utf-8", errors="replace") as f:
                q.feed(f.read())
            if frag not in q.ids:
                (rep.h if links_hard else rep.s)(rel, f"broken anchor {link}")


def check_media(rel: str, size: int, rep: Report) -> None:
    ext = rel.rsplit(".", 1)[-1].lower()
    if ext in ("jpg", "jpeg", "png", "webp", "gif") and size > IMAGE_SOFT_BYTES:
        rep.s(rel, f"image is {size // 1024} KB (budget {IMAGE_SOFT_BYTES // 1024} KB)")
    if ext in ("mp4", "webm", "mov") and size > VIDEO_SOFT_BYTES:
        rep.s(rel, f"video is {size / 1048576:.1f} MB (budget {VIDEO_SOFT_BYTES // 1048576} MB)")


def check_dir(root: str, only: set[str] | None = None, base: str = "") -> Report:
    """Audit a local site. `only`: the served paths to check (default: all).
    Links are hard failures when the root holds the home page."""
    rep = Report()
    links_hard = os.path.isfile(os.path.join(root, "index.html"))
    for d, _, files in os.walk(root):
        for f in sorted(files):
            full = os.path.join(d, f)
            rel = os.path.relpath(full, root).replace(os.sep, "/")
            if only is not None and rel not in only:
                continue
            if f.endswith(".html"):
                with open(full, encoding="utf-8", errors="replace") as fh:
                    check_page(rel, fh.read(), rep, root, links_hard, base)
            else:
                check_media(rel, os.path.getsize(full), rep)
    if only is None:
        check_entries_have_articles(root, rep)
    return rep


def check_entries_have_articles(root: str, rep: Report) -> None:
    """Every notebook entry has an Articles page of the same slug (the
    owner, 2026-12-16; STORY-GUIDE.md "Every entry has an article")."""
    nb, ar = os.path.join(root, "notebook"), os.path.join(root, "articles")
    if not os.path.isdir(nb):
        return
    for slug in sorted(os.listdir(nb)):
        if not os.path.isfile(os.path.join(nb, slug, "index.html")):
            continue
        if not os.path.isfile(os.path.join(ar, slug, "index.html")):
            rep.h(f"notebook/{slug}/", f"no Articles page: every notebook entry needs articles/{slug}/")


def _is_website(ti: dict) -> bool:
    slug = str(ti.get("slug") or "")
    return slug in WEBSITE_SLUGS or any(u in slug for u in ARTIFACT_URLS)


def hook_report(data: dict) -> Report | None:
    """None: not a website publish, no opinion."""
    tool = data.get("tool_name", "")
    ti = data.get("tool_input") or {}
    if tool == "Bash":
        return push_report(str(ti.get("command") or ""))
    if not _is_website(ti):
        return None
    rep = Report()
    if tool.endswith("publish_files"):
        roots: dict[str, set[str]] = {}
        for f in ti.get("files") or []:
            path, served = f.get("path"), (f.get("as") or "").lstrip("/")
            if not path or not served:
                continue
            path = os.path.abspath(path)
            if path.replace(os.sep, "/").endswith("/" + served):
                roots.setdefault(path[: -len(served) - 1], set()).add(served)
            elif os.path.isfile(path):
                # Not laid out as the site: check the file under its served
                # name, without links (there is no root to resolve them in).
                if served.endswith(".html"):
                    with open(path, encoding="utf-8", errors="replace") as fh:
                        check_page(served, fh.read(), rep)
                else:
                    check_media(served, os.path.getsize(path), rep)
        for root, served in roots.items():
            sub = check_dir(root, served)
            rep.hard += sub.hard
            rep.soft += sub.soft
    elif tool.endswith("publish_version"):
        check_page("index.html", ti.get("content") or "", rep)
    elif tool.endswith("edit_version"):
        where = ti.get("path") or "index.html"
        for e in ti.get("edits") or []:
            new = e.get("new_text") or ""
            plain = re.sub(r"<[^>]+>", " ", new)
            for why in banned_hits(plain):
                rep.h(where, f"publication rule: mentions {why}")
            for img in re.findall(r"<img\b[^>]*>", new, re.I):
                if not re.search(r"\balt\s*=", img, re.I):
                    rep.h(where, f"image with no alt text: {img[:80]}")
    else:
        return None
    return rep


def is_main_push(command: str) -> bool:
    """A `git push` that names main: the push that deploys the site."""
    return bool(re.search(r"\bgit\b[^;&|]*\bpush\b", command)) and bool(
        re.search(r"(^|[\s:/])main\b", command))


def push_report(command: str) -> Report | None:
    if not is_main_push(command):
        return None
    rep = Report()
    env = dict(os.environ, SITE="https://eldolor.github.io", BASE=SITE_BASE.rstrip("/"))
    build = subprocess.run(["npm", "run", "build"], cwd=REPO, env=env,
                           capture_output=True, text=True)
    if build.returncode:
        tail = (build.stdout + build.stderr).strip().splitlines()[-8:]
        rep.h("npm run build", "failed: " + " / ".join(tail))
        return rep
    sub = check_dir(os.path.join(REPO, "dist"), base=SITE_BASE)
    rep.hard += sub.hard
    rep.soft += sub.soft
    return rep


def hook(stdin_text: str) -> str:
    try:
        rep = hook_report(json.loads(stdin_text))
    except Exception as exc:  # no opinion on our own failure
        return json.dumps({"systemMessage": f"site_quality hook skipped: {exc}"})
    if rep is None:
        return ""
    soft = ("Soft findings: " + "; ".join(rep.soft[:25]) +
            (f"; and {len(rep.soft) - 25} more" if len(rep.soft) > 25 else "") + ". ") if rep.soft else ""
    if rep.hard:
        reason = ("The website checklist failed (WEBSITE-CHECKLIST.md); fix and publish again. "
                  "Hard failures: " + "; ".join(rep.hard[:25]) +
                  (f"; and {len(rep.hard) - 25} more" if len(rep.hard) > 25 else "") + ". " + soft)
        return json.dumps({"hookSpecificOutput": {
            "hookEventName": "PreToolUse",
            "permissionDecision": "deny",
            "permissionDecisionReason": reason}})
    return json.dumps({
        "systemMessage": f"Website checklist: no hard failures, {len(rep.soft)} soft findings.",
        "hookSpecificOutput": {
            "hookEventName": "PreToolUse",
            "additionalContext": "Website checklist passed its hard checks. " + soft + JUDGEMENT}})


def main(argv: list[str]) -> int:
    if len(argv) >= 2 and argv[1] == "hook":
        out = hook(sys.stdin.read())
        if out:
            print(out)
        return 0
    if len(argv) in (3, 5) and argv[1] == "check" and (len(argv) == 3 or argv[3] == "--base"):
        base = argv[4] if len(argv) == 5 else ""
        if base and not base.endswith("/"):
            base += "/"
        rep = check_dir(argv[2], base=base)
        for line in rep.hard:
            print("HARD", line)
        for line in rep.soft:
            print("soft", line)
        print(f"{len(rep.hard)} hard, {len(rep.soft)} soft")
        return 1 if rep.hard else 0
    print(__doc__)
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv))
