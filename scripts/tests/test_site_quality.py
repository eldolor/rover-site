"""scripts/site_quality.py: the website checklist's script half and its
PreToolUse hook (WEBSITE-CHECKLIST.md). Run: python3 -m pytest scripts/tests -q"""
import json
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import site_quality as sq  # noqa: E402

SLUG = next(iter(sq.WEBSITE_SLUGS))
GOOD = """<!DOCTYPE html><html lang="en"><head>
<meta name="viewport" content="width=device-width">
<meta name="description" content="Rover">
<link rel="stylesheet" href="{pre}assets/get-started.css"></head><body>
<header><nav aria-label="Main"><a href="{pre}get-started/index.html">Try it</a></nav></header>
<main id="main"><h1>Title</h1><h2 id="sec">Section</h2>
<p><a href="#sec">jump</a> <a href="{pre}index.html">home</a></p>
<img src="{pre}favicon.svg" alt="">
{extra}
</main></body></html>"""


def site(tmp_path, extra="", home_extra=""):
    (tmp_path / "get-started").mkdir()
    (tmp_path / "index.html").write_text(GOOD.format(pre="./", extra=home_extra))
    (tmp_path / "get-started" / "index.html").write_text(GOOD.format(pre="../", extra=extra))
    (tmp_path / "favicon.svg").write_text("<svg/>")
    (tmp_path / "assets").mkdir()
    (tmp_path / "assets" / "get-started.css").write_text("body{}")
    return tmp_path


def test_a_clean_site_has_no_hard_failures(tmp_path):
    rep = sq.check_dir(str(site(tmp_path)))
    assert rep.hard == []


def test_page_rules_are_hard(tmp_path):
    bad = '<h4>skip</h4><img src="../x.jpg" loading="lazy"><video src="../v.mp4" autoplay muted></video>'
    rep = sq.check_dir(str(site(tmp_path, extra=bad)))
    joined = " | ".join(rep.hard)
    assert "heading level skipped: h2 then h4" in joined
    assert "image with no alt text" in joined
    assert "autoplaying video without muted and controls" in joined


def test_a_missing_page_is_hard_and_missing_media_is_soft(tmp_path):
    extra = '<a href="../nowhere/index.html">x</a><a href="#nope">y</a><img src="../m.jpg" alt="m" loading="lazy">'
    rep = sq.check_dir(str(site(tmp_path, extra=extra)))
    assert any("broken link ../nowhere/index.html" in h for h in rep.hard)
    assert any("broken anchor #nope" in h for h in rep.hard)
    assert not any("m.jpg" in h for h in rep.hard)
    assert any("m.jpg" in s and "local copy" in s for s in rep.soft)


def test_a_partial_copy_keeps_links_soft(tmp_path):
    site(tmp_path, extra='<a href="../nowhere/index.html">x</a>')
    (tmp_path / "index.html").unlink()
    rep = sq.check_dir(str(tmp_path))
    assert not any("broken link" in h for h in rep.hard)


def test_publication_rule_blocks_board_fault_wording():
    for text in ("The replacement board arrives next month.",
                 "a hardware fault", "the part is defective",
                 "until the board is replaced", "sent back under an RMA"):
        assert sq.banned_hits(text), text
    for text in ("Turn accuracy on stock firmware.",
                 "Flash the patched firmware.",
                 "Waiting on the Rover.",
                 "Because the same faulty checks failed every engine alike."):
        assert not sq.banned_hits(text), text


def hook(payload):
    out = sq.hook(json.dumps(payload))
    return json.loads(out) if out else None


def test_hook_ignores_other_artifacts(tmp_path):
    assert hook({"tool_name": "mcp__claude-artifacts__publish_version",
                 "tool_input": {"slug": "someone-else", "content": "<p>defective</p>"}}) is None


def test_hook_denies_publish_files_with_a_hard_failure(tmp_path):
    root = site(tmp_path, extra="<p>The replacement board is coming.</p>")
    out = hook({"tool_name": "mcp__claude-artifacts__publish_files",
                "tool_input": {"slug": SLUG, "files": [
                    {"as": "get-started/index.html", "path": str(root / "get-started" / "index.html")}]}})
    dec = out["hookSpecificOutput"]
    assert dec["permissionDecision"] == "deny"
    assert "replacement part" in dec["permissionDecisionReason"]


def test_hook_passes_a_clean_publish_with_the_judgement_reminder(tmp_path):
    root = site(tmp_path)
    out = hook({"tool_name": "mcp__claude-artifacts__publish_files",
                "tool_input": {"slug": SLUG, "files": [
                    {"as": "index.html", "path": str(root / "index.html")}]}})
    hso = out["hookSpecificOutput"]
    assert "permissionDecision" not in hso       # never auto-allows
    assert "390 px" in hso["additionalContext"]


def test_hook_checks_edit_version_new_text_and_the_url_form_of_the_slug():
    out = hook({"tool_name": "mcp__claude-artifacts__edit_version",
                "tool_input": {"slug": "https://claude.ai/artifact/" + next(iter(sq.ARTIFACT_URLS)),
                               "edits": [{"old_text": "a", "new_text": '<img src="x.jpg">'}]}})
    assert out["hookSpecificOutput"]["permissionDecision"] == "deny"


def test_hook_failure_is_no_opinion():
    out = json.loads(sq.hook("not json"))
    assert "hookSpecificOutput" not in out


def test_settings_wire_the_hook_to_the_three_publish_tools():
    settings = json.loads((Path(__file__).resolve().parents[2] / ".claude" / "settings.json").read_text())
    entries = [e for e in settings["hooks"]["PreToolUse"] if "site_quality.py" in json.dumps(e)]
    matchers = {m for e in entries for m in e["matcher"].split("|")}
    assert matchers == {"mcp__claude-artifacts__publish_files",
                        "mcp__claude-artifacts__publish_version",
                        "mcp__claude-artifacts__edit_version", "Bash"}


def test_cli_exit_codes(tmp_path):
    root = site(tmp_path)
    tool = str(Path(sq.__file__))
    assert subprocess.run([sys.executable, tool, "check", str(root)], capture_output=True).returncode == 0
    (root / "index.html").write_text("<html><body><p>no h1</p></body></html>")
    assert subprocess.run([sys.executable, tool, "check", str(root)], capture_output=True).returncode == 1


def test_a_file_outside_a_site_layout_is_checked_under_its_served_path(tmp_path):
    draft = tmp_path / "draft.html"
    draft.write_text(GOOD.format(pre="../../", extra='<a href="../../gone/index.html">x</a>'))
    (tmp_path / "index.html").write_text("<html></html>")
    out = hook({"tool_name": "mcp__claude-artifacts__publish_files",
                "tool_input": {"slug": SLUG, "files": [
                    {"as": "notebook/x/index.html", "path": str(draft)}]}})
    hso = out["hookSpecificOutput"]
    assert "permissionDecision" not in hso            # links not judged without a root
    assert "notebook/x/index.html: story entry with no <time> date" in hso["additionalContext"]


def test_root_relative_links_resolve_under_the_base(tmp_path):
    root = site(tmp_path, extra='<a href="/rover-site/">home</a><a href="/rover-site/get-started/">t</a>'
                                '<a href="/rover-site/missing/">m</a><a href="/elsewhere/">e</a>')
    rep = sq.check_dir(str(root), base="/rover-site/")
    assert [h for h in rep.hard if "broken" in h] == ["get-started/index.html: broken link /rover-site/missing/"]
    assert any("outside the site's base path: /elsewhere/" in s for s in rep.soft)


def test_only_a_push_that_names_main_is_a_deploy():
    assert sq.is_main_push("git push origin main")
    assert sq.is_main_push("git push -u origin HEAD:main")
    assert not sq.is_main_push("git push -u origin claude/website-checklist")
    assert not sq.is_main_push("git status && echo main")
    assert sq.push_report("git push origin feature") is None


def test_a_moved_page_is_checked_only_for_where_it_sends_the_reader(tmp_path):
    root = site(tmp_path)
    old = Path(root) / "articles" / "old"
    old.mkdir(parents=True)
    page = ('<html lang="en"><head><meta name="viewport" content="width=device-width"></head>'
            '<body data-moved><h1>This page moved</h1><a href="{}">there</a></body></html>')
    (old / "index.html").write_text(page.format("../../index.html"))
    assert not [h for h in sq.check_dir(str(root)).hard if "articles/old" in h[0] + h[1]]
    (old / "index.html").write_text(page.format("../gone/"))
    assert any("gone" in str(h) for h in sq.check_dir(str(root)).hard)
