#!/usr/bin/env python3
"""Draws the software factory article's figures into public/media/factory/.

Run: python3 scripts/factory_figures.py
Each figure is 360 units wide so its text stays readable on a 390 px phone.
Colors repeat the tokens in src/styles/global.css, plus violet for orchestrators.
"""
import pathlib

OUT = pathlib.Path(__file__).resolve().parent.parent / "public/media/factory"
STYLE = """
text{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Inter,Roboto,sans-serif}
svg{--sf:#1C2129;--rs:#232A33;--bd:#3E4856;--tx:#E8ECEF;--dm:#A0A9B5;--bl:#5B9DF5;--gr:#3ECF8E;--or:#FF6B35;--ye:#F2C94C;--vi:#A78BFA}
@media (prefers-color-scheme:light){svg{--sf:#FFFFFF;--rs:#EEF1F4;--bd:#B4BDC8;--tx:#14181F;--dm:#55606D;--bl:#1F6FD8;--gr:#12875A;--or:#D9480F;--ye:#B98900;--vi:#6D4BD8}}
.t{fill:var(--tx);font-size:15px;font-weight:650}.b{fill:var(--tx);font-size:13px;font-weight:600}.s{fill:var(--dm);font-size:12.5px}
.w{fill:none;stroke:var(--dm);stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}.d{stroke-dasharray:4 4}
.c{fill:var(--rs);stroke:var(--bd);stroke-width:1.4}.p{fill:var(--sf);stroke:var(--bd);stroke-width:1.4}
.k{fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
"""
C = {k: f"var(--{k})" for k in ("bl", "gr", "or", "ye", "vi", "dm", "tx", "sf", "rs", "bd")}


def text(x, y, s, cls="s", a="middle"):
    return f'<text x="{x}" y="{y}" class="{cls}" text-anchor="{a}">{s}</text>'


def box(x, y, w, h, r=10, cls="c", extra=""):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" class="{cls}" {extra}/>'


def arrow(d, dashed=False, col="dm"):
    return f'<path d="{d}" class="w{" d" if dashed else ""}" style="stroke:{C[col]}" marker-end="url(#a-{col})"/>'


def line(d, dashed=False, col="dm", w=1.6):
    return f'<path d="{d}" class="w{" d" if dashed else ""}" style="stroke:{C[col]};stroke-width:{w}"/>'


def bot(x, y, col="bl", hat=None, asleep=False, s=1.0):
    """A coding session: a small terminal with a face. (x, y) is the head's center."""
    c = C[col]
    eyes = ('<path d="M-10 -1h6M4 -1h6" class="k" style="stroke:%s"/>' % c if asleep else
            f'<circle cx="-7" cy="-2" r="2.6" fill="{c}"/><circle cx="7" cy="-2" r="2.6" fill="{c}"/>')
    g = f'<rect x="-19" y="-14" width="38" height="28" rx="8" fill="{C["sf"]}" stroke="{c}" stroke-width="2"/><rect x="-19" y="-14" width="38" height="28" rx="8" fill="{c}" opacity=".2"/>{eyes}'
    if not asleep:
        g += f'<path d="M-5 6q5 4 10 0" class="k" style="stroke:{c};stroke-width:1.8"/>'
    if hat == "chef":
        g += (f'<path d="M-11 -14v-7c-8 -1 -8 -12 1 -12c2 -7 18 -7 20 0c9 0 9 11 1 12v7z" fill="{C["sf"]}" '
              f'stroke="{c}" stroke-width="2" stroke-linejoin="round"/><path d="M-11 -19h22" class="k" style="stroke:{c};stroke-width:1.4"/>')
    if hat == "headset":
        g += (f'<path d="M-21 0v-6a21 18 0 0 1 42 0v6" class="k" style="stroke:{c}"/>'
              f'<rect x="-25" y="-5" width="7" height="13" rx="3" fill="{c}"/><rect x="18" y="-5" width="7" height="13" rx="3" fill="{c}"/>')
    if hat == "star":
        g += (f'<path d="M0 -34l3.4 6.9 7.6 1.1 -5.5 5.4 1.3 7.6 -6.8 -3.6 -6.8 3.6 1.3 -7.6 -5.5 -5.4 7.6 -1.1z" fill="{c}"/>')
    return f'<g transform="translate({x} {y}) scale({s})">{g}</g>'


def person(x, y):
    t = C["tx"]
    return (f'<g transform="translate({x} {y})"><circle cx="0" cy="-10" r="9" fill="{C["sf"]}" stroke="{t}" stroke-width="2"/>'
            f'<path d="M-17 18c0 -22 34 -22 34 0z" fill="{C["sf"]}" stroke="{t}" stroke-width="2" stroke-linejoin="round"/>'
            f'<circle cx="0" cy="-10" r="8" fill="{C["ye"]}" opacity=".35"/><path d="M-16 17c0 -20 32 -20 32 0z" fill="{C["bl"]}" opacity=".3"/></g>')


def rover(x, y, col="tx"):
    c = C[col]
    wheels = "".join(f'<circle cx="{i}" cy="12" r="6.5" fill="{C["rs"]}" stroke="{c}" stroke-width="2"/>' for i in (-17, 0, 17))
    return (f'<g transform="translate({x} {y})"><rect x="-24" y="-6" width="48" height="15" rx="4" fill="{C["sf"]}" stroke="{c}" stroke-width="2"/><rect x="-23" y="-5" width="46" height="13" rx="3" fill="{C["bl"]}" opacity=".3"/>'
            f'<path d="M6 -6v-9" class="k" style="stroke:{c}"/><rect x="-4" y="-26" width="21" height="12" rx="3" fill="{C["sf"]}" stroke="{c}" stroke-width="2"/>'
            f'<circle cx="11" cy="-20" r="2.6" fill="{C["bl"]}"/>{wheels}</g>')


def ticket(x, y, w=44, h=48, col=None, done=False):
    """A step: a ticket with three written lines."""
    st = f'style="stroke:{C[col]};stroke-width:2"' if col else ""
    z = min(5, h * .1)
    d = f"M{x} {y}h{w}v{h}" + f"l-{w/8} -{z}l-{w/8} {z}" * 4 + "z"
    g = f'<path d="{d}" class="p" stroke-linejoin="round" {st}/>'
    if col:
        g += f'<path d="{d}" fill="{C[col]}" opacity=".14"/>'
    for i, f in enumerate((0.62, 0.45, 0.55)):
        g += f'<rect x="{x+7}" y="{y+h*(.2+.17*i):.1f}" width="{w*f:.0f}" height="{min(3.4,h*.09):.1f}" rx="1.5" fill="{C[col] if col and i == 0 else C["dm"]}" opacity="{1 if col and i == 0 else .55}"/>'
    if done:
        g += tick(x + w - 5, y + 3)
    return g


def pill(x, y, s, col="bl", w=None):
    w = w or 14 + 7 * len(s)
    return (f'<rect x="{x-w/2}" y="{y-11}" width="{w}" height="22" rx="11" fill="{C["sf"]}" stroke="{C[col]}" stroke-width="1.6"/>'
            + text(x, y + 4.5, s, "b"))


def tick(x, y, r=9):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{C["gr"]}"/><path d="M{x-4} {y}l3 3.4 5 -6" class="k" style="stroke:{C["sf"]}"/>'


def cross(x, y, r=9):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{C["or"]}"/><path d="M{x-3.4} {y-3.4}l6.8 6.8M{x+3.4} {y-3.4}l-6.8 6.8" class="k" style="stroke:{C["sf"]}"/>'


def lens(x, y, col="vi"):
    return f'<circle cx="{x}" cy="{y}" r="9" class="k" style="stroke:{C[col]}"/><path d="M{x+6.6} {y+6.6}l8 8" class="k" style="stroke:{C[col]};stroke-width:3.4"/>'


def code(x, y, s=1.0, col="tx"):
    return f'<path transform="translate({x} {y}) scale({s})" d="M-6 -7l-7 7 7 7M6 -7l7 7 -7 7M2.5 -9l-5 18" class="k" style="stroke:{C[col]}"/>'


def save(name, h, title, *parts):
    marks = "".join(f'<marker id="a-{k}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">'
                    f'<path d="M0 0L10 5L0 10z" fill="{C[k]}"/></marker>' for k in ("dm", "bl", "gr", "or", "vi", "ye", "tx"))
    body = "\n".join(parts)
    (OUT / f"{name}.svg").write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 {h}" width="720" height="{2*h}">\n<title>{title}</title>\n'
        f'<style>{STYLE}</style>\n<defs>{marks}</defs>\n{body}\n</svg>\n')


def line_overview():
    p = [box(104, 6, 252, 98, 12, "c", 'opacity=".55"'), box(104, 130, 252, 100, 12, "c", 'opacity=".55"'), box(104, 268, 252, 90, 12, "c", 'opacity=".55"'),
         person(40, 42), text(40, 78, "Me", "b"), arrow("M64 42H98"), text(76, 26, "request")]
    p += [f'<path d="M108 20H350" stroke="{C["bd"]}" stroke-width="6" stroke-linecap="round"/>']
    for i, x in enumerate((118, 176, 234, 292)):
        p += [f'<path d="M{x+22} 16v10" class="k" style="stroke:{C["dm"]};stroke-width:4"/>', ticket(x, 26, 46, 50, "bl" if i < 3 else None)]
    p += [text(229, 96, "The plan: every step is a ticket", "b")]
    p += [box(4, 130, 90, 228, 12, "p", f'style="stroke:{C["ye"]};stroke-dasharray:5 4"'), bot(49, 196, "ye", "star"),
          text(49, 234, "Overseeing", "b"), text(49, 251, "session", "b"), text(49, 280, "sets pace"), text(49, 297, "and order")]
    for x in (141, 229, 317):
        p += [arrow(f"M{x} 104V145", col="bl"), bot(x, 190, "bl", "chef")]
    p += [pill(141, 122, "claim"), pill(229, 122, "claim"), pill(317, 122, "claim")]
    p += [text(229, 223, "Workers: one step each", "b")]
    p += [arrow("M317 232V282", col="dm"), text(309, 252, "report", "s", "end"),
          arrow("M141 270V232", True, "or"), text(150, 252, "send back", "s", "start")]
    p += [bot(141, 302, "vi", "headset"), lens(181, 296),
          f'<path d="M108 324H350" stroke="{C["bd"]}" stroke-width="8" stroke-linecap="round"/>',
          f'<path d="M262 318a34 26 0 0 1 68 0z" fill="{C["sf"]}" stroke="{C["tx"]}" stroke-width="2"/><path d="M256 318h80" class="k" style="stroke:{C["tx"]}"/><circle cx="296" cy="289" r="3" fill="{C["tx"]}"/>',
          code(296, 306, .72), text(229, 349, "Orchestrator: checks every plate", "b")]
    p += [arrow("M160 358V389", col="gr"), tick(160, 372, 8), box(108, 393, 108, 46, 10, "c", f'style="stroke:{C["gr"]};stroke-width:2"'),
          text(162, 421, "Shared code", "b"), arrow("M220 416H276", True), text(247, 408, "release"), rover(314, 420), text(314, 456, "Robot", "b")]
    save("line", 466, "The whole factory line, from my request to the robot", *p)


def plan():
    p = [box(24, 8, 142, 206, 8, "p"), box(17, 14, 142, 206, 8, "p"), box(10, 20, 142, 206, 8, "p", f'style="stroke:{C["tx"]}"'),
         text(24, 44, "One section", "t", "start")]
    for y, s in ((66, "Why it matters"), (86, "What exists"), (106, "Pass marks"), (126, "Steps")):
        p += [f'<circle cx="28" cy="{y-4}" r="3" fill="{C["bl"]}"/>', text(38, y, s, "s", "start")]
    for i in range(4):
        on = i == 1
        p += [box(24, 138 + i * 20, 114, 15, 4, "c", f'style="stroke:{C["bl"]};stroke-width:2"' if on else ""),
              f'<rect x="31" y="{144+i*20}" width="{(64, 78, 52, 70)[i]}" height="3.4" rx="1.7" fill="{C["bl"] if on else C["dm"]}" opacity="{1 if on else .55}"/>']
    p += [f'<path d="M138 158L194 20V226L138 173z" fill="{C["bl"]}" opacity=".12"/>',
          box(194, 20, 156, 206, 10, "p", f'style="stroke:{C["bl"]};stroke-width:2"'), text(208, 44, "One step", "t", "start")]
    for i, (a, b) in enumerate((("Needs", "steps to finish first"), ("Waits on", "me, or the robot"), ("May touch", "a list of files"), ("State", "open, done, dropped"))):
        y = 70 + i * 40
        p += [text(208, y, a, "b", "start"), text(208, y + 16, b, "s", "start")]
    p += [arrow("M180 232V256"), text(192, 249, "a small tool sorts the steps", "s", "start")]
    for x, s, col, ic in ((10, "Can start", "gr", 0), (128, "Must wait", "ye", 1), (246, "Done", "dm", 2)):
        p += [ticket(x + 18, 268, 30, 30, col), ticket(x + 56, 268, 30, 30, col),
              f'<path d="M{x} 286v36a8 8 0 0 0 8 8h88a8 8 0 0 0 8 -8v-36" fill="{C["rs"]}" stroke="{C[col]}" stroke-width="2" stroke-linecap="round"/>',
              text(x + 52, 314, s, "b")]
    save("plan", 338, "A section of the plan, one step in it, and how a tool sorts the steps", *p)


def claim():
    p = [bot(50, 66, "bl", "chef"), text(50, 102, "Worker A", "b"), bot(310, 66, "dm", "chef"), text(310, 102, "Worker B", "b"),
         ticket(150, 24, 60, 76, "bl"), pill(180, 84, "claim"),
         arrow("M78 62H142", col="bl"), text(110, 52, "first"), line("M282 62H232", True, "or", 2), cross(224, 62), text(256, 52, "second"),
         text(50, 120, "owns the step"), text(310, 120, "refused, stops"),
         line("M180 104V146", col="bl"), line("M45 162V146H311V162", col="bl"), line("M124 146V162M218 146V162", col="bl")]
    for x, w, s in ((14, 62, "Claim"), (88, 72, "Branch"), (172, 92, "Pass marks"), (276, 70, "Results")):
        p += [box(x, 162, w, 34, 8, "c", f'style="stroke:{C["bl"]}"'), text(x + w / 2, 184, s, "b")]
    p += [text(180, 218, "all four carry the same step number")]
    save("claim", 228, "Two workers ask for one step and only the first gets it", *p)


def layers():
    p = [person(40, 34), text(66, 32, "Me", "t", "start"), text(66, 49, "what to build, spending,", "s", "start"), text(66, 65, "public work, robot motion", "s", "start"),
         arrow("M40 62V96"), box(8, 102, 344, 78, 12, "c", f'style="stroke:{C["ye"]};stroke-width:2"'), bot(40, 152, "ye", "star"),
         text(72, 128, "Overseeing session", "t", "start"), text(72, 146, "pass marks, order, pace", "s", "start"), text(72, 163, "numbered messages", "s", "start"),
         text(306, 124, "quota"),
         f'<path d="M278 160a28 28 0 0 1 56 0" fill="none" stroke="{C["bd"]}" stroke-width="7" stroke-linecap="round"/>'
         f'<path d="M278 160a28 28 0 0 1 42 -24.2" fill="none" stroke="{C["ye"]}" stroke-width="7" stroke-linecap="round"/>'
         f'<path d="M306 160l11 -17" class="k" style="stroke:{C["tx"]}"/><circle cx="306" cy="160" r="3.4" fill="{C["tx"]}"/>']
    for x, name, rest in ((8, "Area 1", 0), (118, "Area 2", 0), (252, "Area 10", 1)):
        cx, col = x + 50, "dm" if rest else "vi"
        p += [arrow(f"M{cx} 182V204", rest), box(x, 210, 100, 218, 12, "p", f'style="stroke:{C[col]};stroke-width:{1.4 if rest else 2}"'),
              text(cx, 230, name, "b"), bot(cx, 264, col, "headset", rest), text(cx, 296, "resting" if rest else "orchestrator")]
        p += [ticket(cx - 43 + 30 * i, 306, 26, 26, None if rest or i else "bl") for i in range(3)]
        p += [text(cx, 347, "queue")]
        if rest:
            p += [text(cx + 34, 250, "z", "b"), text(cx + 42, 241, "z")]
            p += [text(cx, 392, "no workers")]
        else:
            p += [arrow(f"M{cx-12} 354V371", col="bl"), arrow(f"M{cx+12} 371V354", col="vi"), bot(cx, 404, "bl", "chef", s=.82)]
    p += [text(235, 324, "&#8943;", "t")]
    p += [arrow("M20 446H48", col="bl"), text(56, 450, "brief", "s", "start"), arrow("M116 446H144", col="vi"), text(152, 450, "questions and the report", "s", "start")]
    save("layers", 460, "The four layers and what passes between them", *p)


def checks():
    X, p = (62, 180, 298), []
    top, bot_y = 44, 178
    st = [("Pass marks", "written first", X[0], top), ("Build", "by one worker", X[1], top), ("Review", "a second if risky", X[2], top),
          ("Orchestrator", "reads the branch", X[2], bot_y), ("Quick tests", "run by a script", X[1], bot_y), ("Shared code", "one copy for all", X[0], bot_y)]
    p += [arrow(f"M{X[0]+32} {top}H{X[1]-34}"), arrow(f"M{X[1]+32} {top}H{X[2]-34}"),
          arrow(f"M{X[2]} {top+68}V{bot_y-34}"), arrow(f"M{X[2]-32} {bot_y}H{X[1]+34}"), arrow(f"M{X[1]-32} {bot_y}H{X[0]+34}", col="gr")]
    for i, (a, b, x, y) in enumerate(st):
        col = ("tx", "bl", "bl", "vi", "tx", "gr")[i]
        p += [f'<circle cx="{x}" cy="{y}" r="28" fill="{C["rs"]}" stroke="{C[col]}" stroke-width="2"/>', text(x, y + 46, f"{i+1}. {a}", "b"), text(x, y + 62, b)]
    x, y = X[0], top
    p += [f'<circle cx="{x}" cy="{y}" r="14" class="k" style="stroke:{C["tx"]}"/><circle cx="{x}" cy="{y}" r="7.5" class="k" style="stroke:{C["tx"]}"/><circle cx="{x}" cy="{y}" r="2.4" fill="{C["or"]}"/>']
    p += [code(X[1], top, 1.1, "bl"), lens(X[2] - 3, top - 4, "bl"), f'<path d="M{X[2]-7} {top-4}l3 3 5 -6" class="k" style="stroke:{C["gr"]}"/>', bot(X[2], bot_y + 2, "vi", "headset", s=.74)]
    for i in range(3):
        yy = bot_y - 10 + i * 10
        p += [f'<path d="M{X[1]-13} {yy}l3 3 5 -6" class="k" style="stroke:{C["gr"]};stroke-width:2"/><path d="M{X[1]} {yy}h13" class="k" style="stroke:{C["tx"]};stroke-width:2"/>']
        p += [f'<path d="M{X[0]-15} {bot_y-7+i*7}l15 7.5 15 -7.5{" -15 -7.5z" if i == 0 else ""}" class="k" style="stroke:{C["gr"]};stroke-width:2"/>']
    p += [box(10, 262, 340, 40, 10, "p", 'style="stroke-dasharray:5 4"'), text(180, 287, "The full set of tests runs on its own schedule"), line(f"M{X[0]} 246V260", True)]
    save("checks", 312, "Six stations between a step and the shared code", *p)


def replay():
    x0, w = 14, 332
    m = x0 + w * .95
    def meter(y, v):
        return (f'<rect x="{x0}" y="{y}" width="{w}" height="16" rx="4" fill="{C["bl"]}" opacity=".18"/>'
                f'<rect x="{x0}" y="{y}" width="{w*v:.1f}" height="16" rx="4" fill="{C["bl"]}"/>'
                f'<path d="M{m:.1f} {y-7}v30" stroke="{C["tx"]}" stroke-width="2"/>')
    p = [text(x0, 24, "First replay", "t", "start"), text(x0 + 94, 24, "73.5% matched", "s", "start"), text(346, 24, "pass mark 95%", "b", "end"), meter(36, .735),
         cross(23, 74), text(38, 78.5, "Missed. The recording lacked some inputs.", "s", "start"),
         arrow("M180 90V108"), box(46, 112, 268, 56, 10, "c", f'style="stroke:{C["bl"]};stroke-width:2"'), ticket(60, 122, 28, 34, "bl"),
         text(100, 136, "New step in the plan", "b", "start"), text(100, 154, "save the missing inputs", "s", "start"), arrow("M180 172V190"),
         text(x0, 212, "Next replay", "t", "start"), text(x0 + 94, 212, "all 15,424 matched", "s", "start"), meter(224, 1),
         tick(23, 262), text(38, 266.5, "The fix worked on all 20 searches.", "s", "start"),
         cross(23, 286), text(38, 290.5, "The mark stays failed: one survey was cut.", "s", "start")]
    save("replay", 304, "A failed pass mark added a step to the plan", *p)


def handover():
    p = [bot(34, 52, "bl", "chef"), text(66, 24, "Worker A", "b", "start"), f'<rect x="66" y="42" width="134" height="16" rx="4" fill="{C["bl"]}"/>',
         f'<rect x="200" y="42" width="36" height="16" fill="{C["or"]}" opacity=".25"/>', cross(240, 50), text(256, 54.5, "stops mid-step", "s", "start")]
    for x in (110, 155, 200):
        p += [f'<circle cx="{x}" cy="50" r="7" fill="{C["sf"]}" stroke="{C["gr"]}" stroke-width="3"/>']
    p += [text(190, 80, "saved to the server", "s", "end"), line("M200 60V150", True, "gr"),
          bot(34, 110, "vi", "headset", s=.9), text(66, 114, "Orchestrator frees the", "s", "start"), pill(238, 110, "claim", "vi"),
          bot(34, 172, "bl", "chef"), text(66, 176, "A fresh worker", "b", "start"), f'<rect x="200" y="164" width="124" height="16" rx="4" fill="{C["bl"]}"/>',
          f'<circle cx="200" cy="172" r="7" fill="{C["sf"]}" stroke="{C["gr"]}" stroke-width="3"/>', tick(330, 172), text(262, 200, "starts from the last save"),
          line("M10 216H350"), bot(34, 254, "vi", "headset", s=.9), arrow("M64 252H122", col="vi"),
          f'<path d="M130 230h38l10 10v36h-48z" class="p" stroke-linejoin="round" style="stroke:{C["tx"]}"/><path d="M138 246h26M138 255h32M138 264h22" class="k" style="stroke:{C["dm"]};stroke-width:2"/>',
          arrow("M186 252H242", col="vi"), bot(276, 254, "vi", "headset", s=.9), text(34, 290, "nearly full"), text(154, 290, "handoff note"), text(276, 290, "successor")]
    save("handover", 300, "How a stopped worker and a full orchestrator are replaced", *p)


def release():
    p = [box(6, 36, 78, 46, 10, "c", f'style="stroke:{C["gr"]};stroke-width:2"'), text(45, 56, "Shared", "b"), text(45, 72, "code", "b"),
         arrow("M88 59H140"), person(114, 26), box(146, 36, 68, 46, 10), text(180, 64, "Trial", "b"), arrow("M218 59H278"), person(248, 26), rover(318, 62),
         text(114, 80, "my yes"), text(248, 80, "my yes"), text(45, 102, "a numbered", "s"), text(45, 118, "release", "s"), text(318, 102, "Robot", "b")]
    save("release", 126, "A release needs my yes before the trial and again after it", *p)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for f in (line_overview, plan, claim, layers, checks, replay, handover, release):
        f()
    print(len(list(OUT.glob("*.svg"))), "figures")
