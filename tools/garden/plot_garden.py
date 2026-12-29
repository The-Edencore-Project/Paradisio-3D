#!/usr/bin/env python3
"""Paradisio-3D — G1 plot renderer.

Reads www/data/garden_world.json and draws two top-down previews:
  docs/garden_plan_g1.png          — the whole island plan
  docs/garden_city_detail_g1.png   — the Garden City rings + lifted towers

Run:  python3 tools/garden/plot_garden.py
"""
import json
import math
import os
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
DATA = os.path.join(ROOT, "www", "data", "garden_world.json")
OUT_DIR = os.path.join(ROOT, "docs")

FONT_DIR = "/usr/share/fonts/truetype/dejavu/"
def font(name, size):
    return ImageFont.truetype(os.path.join(FONT_DIR, name), size)

W = json.load(open(DATA))

# palette (night)
SEA = "#061530"
HALO_OUT = "#0c3a66"
HALO_IN = "#12688f"
SAND = "#b2936b"
GREEN = "#1c6f3a"
GREEN_D = "#14522b"
ROAD = "#5b626c"
ROAD_D = "#414852"
SPIRAL = "#e2c98f"
BEACH = "#ffe066"
PIER = "#c9a26b"
SHIP = "#cfd9e6"
GOLD = "#ffd166"
CYAN = "#22e0ea"
TEXT = "#eaf7ff"
DIM = "#9fc4dd"
INK = "#2e2114"


def rot_rect(cx, cz, length, width, axis_angle):
    """Corners of a rectangle centred at (cx, cz), long side along axis_angle."""
    ca, sa = math.cos(axis_angle), math.sin(axis_angle)
    px, pz = -sa, ca
    hl, hw = length / 2, width / 2
    pts = []
    for sl, sw in ((-hl, -hw), (hl, -hw), (hl, hw), (-hl, hw)):
        pts.append((cx + ca * sl + px * sw, cz + sa * sl + pz * sw))
    return pts


def draw_plan():
    coast = W["coast"]["polygon"]
    xs = [p[0] for p in coast]
    zs = [p[1] for p in coast]
    pad_m = 840  # room for the cross piers + cruise berths + halos + labels
    minx, maxx = min(xs) - pad_m, max(xs) + pad_m
    minz, maxz = min(zs) - pad_m, max(zs) + pad_m

    img_w = 2200
    header = 132
    footer = 200
    s = (img_w - 40) / (maxx - minx)
    map_h = (maxz - minz) * s
    img_h = int(header + map_h + footer)
    cx = img_w / 2
    cy = header + map_h / 2
    mx = (minx + maxx) / 2
    mz = (minz + maxz) / 2

    def T(x, z):
        return (cx + (x - mx) * s, cy + (z - mz) * s)

    def TP(pts):
        return [T(p[0], p[1]) for p in pts]

    img = Image.new("RGB", (img_w, img_h), SEA)
    d = ImageDraw.Draw(img, "RGBA")

    def circle_pts(ccx, ccz, r, n=140):
        return [(ccx + r * math.cos(i * 2 * math.pi / n), ccz + r * math.sin(i * 2 * math.pi / n)) for i in range(n)]

    # ---- sea halos + land ------------------------------------------------
    d.polygon(TP(W["coast"]["haloOuter"]), fill=HALO_OUT)
    d.polygon(TP(W["coast"]["haloInner"]), fill=HALO_IN)
    d.polygon(TP(coast), fill=SAND)

    # Garden City green plain
    gc = W["gardenCity"]["centre"]
    d.polygon(TP(circle_pts(gc["x"], gc["z"], 1515)), fill=GREEN)
    d.polygon(TP(circle_pts(gc["x"], gc["z"], W["gardenCity"]["greenRadius"])), fill=GREEN_D)

    # beaches (yellow crescents in the coves)
    for b in W["beaches"]:
        d.polygon(TP(b["polygon"]), fill=BEACH)

    # ---- volcano terraces ------------------------------------------------
    v = W["volcano"]
    vcx, vcz = v["centre"]["x"], v["centre"]["z"]

    def shade(t):
        lo = (0x6d, 0x59, 0x42)
        hi = (0xb2, 0x8d, 0x63)
        c = [int(lo[i] + (hi[i] - lo[i]) * t) for i in range(3)]
        return (c[0], c[1], c[2])

    d.polygon(TP(circle_pts(vcx, vcz, v["baseRadius"])), fill=shade(0.0), outline="#3d2f21")
    for t in v["terraces"]:
        f = t["y"] / v["rimHeight"]
        d.polygon(TP(circle_pts(vcx, vcz, t["radius"])), fill=shade(min(1.0, 0.15 + 0.8 * f)), outline="#4a3a29")
    d.polygon(TP(circle_pts(vcx, vcz, v["rimRadius"])), fill="#9c7b56", outline="#3a2c1e")
    rim = TP(circle_pts(vcx, vcz, v["rimRadius"]))
    d.line(rim + [rim[0]], fill="#33261a", width=3)
    # crater lake + island + hotel
    lk = v["lake"]
    d.polygon(TP(circle_pts(lk["cx"], lk["cz"], lk["radius"])), fill=CYAN)
    d.polygon(TP(circle_pts(v["island"]["cx"], v["island"]["cz"], v["island"]["radius"])), fill="#2c8f50", outline="#134326")
    hx, hz = T(v["island"]["cx"], v["island"]["cz"])
    d.rectangle((hx - 5, hz - 5, hx + 5, hz + 5), fill=GOLD, outline="#4a3a10")

    # ---- roads -----------------------------------------------------------
    def road(pts, width_m, color=ROAD, closed=False, minw=1.5):
        xy = [T(p[0], p[2]) for p in pts]
        if closed:
            xy.append(xy[0])
        d.line(xy, fill=color, width=int(max(minw, round(width_m * s))), joint="curve")

    # cone terrace ring roads + base rings + spokes + spiral
    for c in v["coneRings"]:
        pts = circle_pts(c["cx"], c["cz"], c["radius"], 160)
        d.line([T(p[0], p[1]) for p in pts + [pts[0]]], fill="#4f545c", width=int(max(1, round(c["width"] * s))))
    for cs in v["coneSpokes"]:
        road(cs["points"], cs["width"], "#4f545c")
    road(v["spiral"]["points"], v["spiral"]["width"], SPIRAL, minw=2)

    for rd in W["roads"]:
        if rd["type"] == "coastal_ring":
            road(rd["points"], rd["width"], "#454c56", closed=True)
    for rd in W["roads"]:
        if rd["type"] == "ring":
            road(rd["points"], rd["width"], ROAD, closed=True)
    for rd in W["roads"]:
        if rd["type"] in ("axis", "spoke"):
            road(rd["points"], rd["width"], ROAD)

    # piers + ships
    for p in W["piers"]:
        d.polygon(TP(p["polygon"]), fill=PIER, outline="#6f5636")
        a, b = T(*p["root"]), T(*p["tip"])
        d.line([a, b], fill="#e8c98e", width=1)
    for sh in W["ships"]:
        poly = rot_rect(sh["cx"], sh["cz"], sh["length"], sh["width"], sh["axisAngle"])
        d.polygon(TP(poly), fill=SHIP, outline="#7f93a8")
        inner = rot_rect(sh["cx"], sh["cz"], sh["length"] * 0.8, sh["width"] * 0.45, sh["axisAngle"])
        d.polygon(TP(inner), fill="#9fb4c8")
    for j in W["jetties"]:
        d.line([T(j["x0"], j["z0"]), T(j["x1"], j["z1"])], fill="#d8b07a", width=3)

    # ---- towers ----------------------------------------------------------
    for t in W["gardenCity"]["towers"]:
        x, y = T(t["x"], t["z"])
        if t["kind"] == "keep":
            r = 7
            d.rectangle((x - r, y - r, x + r, y + r), fill=GOLD, outline="#3b2f10")
            d.rectangle((x - r + 3, y - r + 3, x + r - 3, y + r - 3), fill="#fff3c4")
        else:
            r = 3.6
            d.ellipse((x - r, y - r, x + r, y + r), fill="#bfe9ff", outline="#1c4a63")

    # cave mouth marker
    cvx, cvz = T(v["cave"]["x"], v["cave"]["z"])
    d.ellipse((cvx - 7, cvz - 7, cvx + 7, cvz + 7), fill="#141414", outline=GOLD, width=2)

    # ---- labels ----------------------------------------------------------
    f_title = font("DejaVuSans-Bold.ttf", 44)
    f_sub = font("DejaVuSans.ttf", 21)
    f_lab = font("DejaVuSans-Bold.ttf", 25)
    f_small = font("DejaVuSans-Bold.ttf", 17)
    f_tiny = font("DejaVuSans.ttf", 15)

    def label(x, z, text, f=f_lab, fill=TEXT, stroke=None, sw=0, anchor="mm", dy=0):
        px, py = T(x, z)
        d.text((px, py + dy), text, font=f, fill=fill, anchor=anchor, stroke_width=sw, stroke_fill=stroke)

    label(gc["x"], gc["z"] - 1650, "THE GARDEN CITY", f_lab, INK)
    label(gc["x"], gc["z"], "THE GREEN", f_small, "#d7ffe4", "#0d3a1e", 3)
    label(0, -320, "THE SADDLE", f_lab, INK)
    label(vcx + 760, vcz - 1260, "THE VOLCANO", f_lab, "#fff1dc", "#3a2a18", 3)
    label(vcx, vcz + 438, "CRATER LAKE", f_small, "#eafcff", "#2a1d10", 3)
    label(vcx, vcz + 596, "island hotel on the islet", f_tiny, "#eafcff", "#2a1d10", 2)

    pn = next(p for p in W["piers"] if p["dir"] == "N")
    ps = next(p for p in W["piers"] if p["dir"] == "S")
    pw = next(p for p in W["piers"] if p["dir"] == "W")
    pe = next(p for p in W["piers"] if p["dir"] == "E")
    label(pn["tip"][0], pn["tip"][1] - 30, "PIER NORTH", f_small, TEXT, anchor="mb")
    label(ps["tip"][0], ps["tip"][1] + 30, "PIER SOUTH", f_small, TEXT, anchor="ma")
    label(pw["tip"][0], pw["tip"][1] - 34, "PIER WEST", f_small, TEXT, anchor="mb")
    label(pe["tip"][0], pe["tip"][1] - 34, "PIER EAST", f_small, TEXT, anchor="mb")

    # biggest cove callout
    big = max(W["coves"], key=lambda c: c["depth"])
    hx0 = big["mouth"][0] - math.cos(big["angle"]) * (big["depth"] + 150)
    hz0 = big["mouth"][1] - math.sin(big["angle"]) * (big["depth"] + 150)
    label(hx0, hz0, "cove + crescent beach + jetty", f_tiny, "#3f2d06")
    # cave callout
    d.text((cvx - 14, cvz + 10), "Mayor's cave (WSW, 230 m)", font=f_tiny, fill=GOLD, anchor="rm", stroke_width=2, stroke_fill="#2a1d10")

    # ---- header + footer bands (clean, over the map) ----------------------
    d.rectangle((0, 0, img_w, header - 6), fill=SEA)
    d.rectangle((0, img_h - footer, img_w, img_h), fill=SEA)
    d.text((36, 24), "PARADISIO-3D  ·  GARDEN CITY ISLAND", font=f_title, fill=TEXT)
    d.text((38, 82), "G1 — Frame skeleton · plan view · 12.0 × 6.8 km · seed %d · every tower lifted on pillars" % W["seed"], font=f_sub, fill=DIM)

    nx, ny = img_w - 70, 34
    d.line([(nx, ny + 40), (nx, ny + 4)], fill=TEXT, width=4)
    d.polygon([(nx, ny - 4), (nx - 9, ny + 16), (nx + 9, ny + 16)], fill=TEXT)
    d.text((nx, ny + 48), "N", font=f_small, fill=TEXT, anchor="ma")

    # legend
    lx, ly = 30, img_h - footer + 16
    d.rounded_rectangle((lx - 6, ly - 8, lx + 760, ly + 178), radius=12, fill=(4, 16, 36, 235), outline="#2a4a6a")
    rows = [
        ("keep", "Keeps — big towers at ring × axis crossings (lift 30 → 14 m)"),
        ("turret", "Turrets — small towers along each ring"),
        ("ring", "Ring roads 1–5 · axes · coastal ring (bridges the coves)"),
        ("spiral", "Spiral climb · cone terraces · base rings"),
        ("beach", "Yellow crescent beach in every cove"),
        ("ship", "Cross piers with cruise berths"),
    ]
    for i, (kind, txt) in enumerate(rows):
        yy = ly + i * 28
        if kind == "keep":
            d.rectangle((lx + 4, yy + 3, lx + 20, yy + 19), fill=GOLD, outline="#3b2f10")
        elif kind == "turret":
            d.ellipse((lx + 8, yy + 7, lx + 18, yy + 17), fill="#bfe9ff")
        elif kind == "ring":
            d.line([(lx + 4, yy + 11), (lx + 22, yy + 11)], fill=ROAD, width=4)
        elif kind == "spiral":
            d.line([(lx + 4, yy + 14), (lx + 22, yy + 6)], fill=SPIRAL, width=3)
        elif kind == "beach":
            d.rectangle((lx + 4, yy + 4, lx + 20, yy + 18), fill=BEACH)
        elif kind == "ship":
            d.rectangle((lx + 2, yy + 6, lx + 22, yy + 16), fill=SHIP, outline="#7f93a8")
        d.text((lx + 32, yy + 2), txt, font=f_tiny, fill=TEXT)

    st = W["stats"]
    s1 = "%d km² · coast %.1f km · %d coves · %d beaches · %d jetties" % (st["areaKm2"], st["coastPerimeterM"] / 1000, st["coves"], st["beaches"], st["jetties"])
    s2 = "%d keeps + %d turrets · %d terraces · %d piers · %.0f km of road" % (st["keeps"], st["turrets"], st["terraces"], st["piers"], st["roadLengthKm"])
    d.text((img_w - 36, img_h - footer + 40), s1, font=f_tiny, fill=DIM, anchor="ra")
    d.text((img_w - 36, img_h - footer + 66), s2, font=f_tiny, fill=DIM, anchor="ra")
    d.text((img_w - 36, img_h - footer + 96), "GARDEN CITY — west lobe · rings + lifted towers", font=f_tiny, fill=DIM, anchor="ra")
    d.text((img_w - 36, img_h - footer + 120), "THE VOLCANO — east lobe · terraces + crater lake hotel", font=f_tiny, fill=DIM, anchor="ra")

    os.makedirs(OUT_DIR, exist_ok=True)
    out = os.path.join(OUT_DIR, "garden_plan_g1.png")
    img.save(out)
    print("wrote", out, img.size)


def draw_detail():
    """Zoom on the Garden City: rings, axes and the 80 lifted towers."""
    gc = W["gardenCity"]["centre"]
    span = 1780
    size = 1500
    header = 96
    footer = 96
    margin = 120
    s = (size - 2 * margin) / (2 * span)

    img = Image.new("RGB", (size, size + header + footer), SEA)
    d = ImageDraw.Draw(img, "RGBA")

    def T(x, z):
        return (size / 2 + (x - gc["x"]) * s, header + size / 2 + (z - gc["z"]) * s)

    def circle_pts(r, n=220):
        return [(gc["x"] + r * math.cos(i * 2 * math.pi / n), gc["z"] + r * math.sin(i * 2 * math.pi / n)) for i in range(n)]

    def poly(pts, **kw):
        d.polygon([T(*p) for p in pts], **kw)

    def line(pts, fill, w):
        d.line([T(*p) for p in pts], fill=fill, width=w, joint="curve")

    # green plain disc
    poly(circle_pts(span), fill=GREEN)
    poly(circle_pts(W["gardenCity"]["greenRadius"]), fill=GREEN_D)
    # ring roads
    for r in W["gardenCity"]["rings"]:
        pts = circle_pts(r["radius"])
        line(pts + [pts[0]], ROAD_D, int(r["width"] * s) + 2)
        line(pts + [pts[0]], ROAD, int(r["width"] * s))
    # spokes
    for sp in W["gardenCity"]["spokes"]:
        pts = [(p[0], p[2]) for p in sp["points"]]
        line(pts, ROAD_D, int(sp["width"] * s) + 2)
        line(pts, ROAD, int(sp["width"] * s))

    # towers — lifted: faint pier footprint + soffit glow + body
    for t in W["gardenCity"]["towers"]:
        x, y = T(t["x"], t["z"])
        if t["kind"] == "keep":
            w = t["w"] * s
            d.rectangle((x - w * 0.66, y - w * 0.66, x + w * 0.66, y + w * 0.66), outline="#1b4d2b", width=2)
            d.rounded_rectangle((x - w / 2 - 4, y - w / 2 - 4, x + w / 2 + 4, y + w / 2 + 4), radius=4, fill=(255, 209, 102, 70))
            d.rectangle((x - w / 2, y - w / 2, x + w / 2, y + w / 2), fill="#2b303b", outline=GOLD, width=3)
            d.rectangle((x - w / 4, y - w / 4, x + w / 4, y + w / 4), fill="#3a4150")
            extra = 13 if abs(math.sin(t["angle"])) < 0.3 else 0   # E/W keeps: clear the centre pill
            d.text((x, y + w * 0.70 + extra), "%dm" % round(t["h"]), font=font("DejaVuSans.ttf", 15), fill="#eaf7ff",
                   anchor="ma", stroke_width=2, stroke_fill="#0d3a1e")
        else:
            w = max(10, t["w"] * s)
            d.rounded_rectangle((x - w / 2 - 2, y - w / 2 - 2, x + w / 2 + 2, y + w / 2 + 2), radius=3, fill=(191, 233, 255, 55))
            d.rectangle((x - w / 2, y - w / 2, x + w / 2, y + w / 2), fill="#232936", outline="#8fd4f0", width=2)

    # ring labels — along a clean radial at 56.25 deg (between turrets)
    f_rl = font("DejaVuSans-Bold.ttf", 15)
    lifts = [30, 26, 22, 18, 14]
    la = math.radians(56.25)
    for i, r in enumerate(W["gardenCity"]["rings"]):
        px, py = T(gc["x"] + r["radius"] * math.cos(la), gc["z"] + r["radius"] * math.sin(la))
        txt = "%s · r %d m · lift %d m" % (r["name"], r["radius"], lifts[i])
        bb = d.textbbox((0, 0), txt, font=f_rl)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        ox, oy = px + 10, py + 4
        d.rounded_rectangle((ox - 6, oy - 4, ox + tw + 6, oy + th + 8), radius=6, fill=(8, 34, 18, 225), outline="#2f6b42")
        d.text((ox, oy), txt, font=f_rl, fill="#eafff0")

    # THE GREEN label
    xg, yg = T(gc["x"], gc["z"])
    f_g = font("DejaVuSans-Bold.ttf", 15)
    bb = d.textbbox((0, 0), "THE GREEN", font=f_g)
    d.rounded_rectangle((xg - (bb[2] - bb[0]) / 2 - 3, yg - 12, xg + (bb[2] - bb[0]) / 2 + 3, yg + 12), radius=7, fill=(8, 34, 18, 235))
    d.text((xg, yg), "THE GREEN", font=f_g, fill="#d7ffe4", anchor="mm")

    # header
    d.rectangle((0, 0, size, header - 6), fill=SEA)
    d.text((36, 20), "THE GARDEN CITY — castle rings", font=font("DejaVuSans-Bold.ttf", 34), fill=TEXT)
    d.text((38, 62), "20 keeps at ring × axis crossings · 60 turrets along the rings · every tower lifted on four piers", font=font("DejaVuSans.ttf", 18), fill=DIM)

    # footer legend
    d.rectangle((0, size + header - 2, size, size + header + footer), fill=SEA)
    lx, ly = 30, size + header + 28
    f_s = font("DejaVuSans.ttf", 17)
    d.rectangle((lx, ly + 4, lx + 20, ly + 20), fill="#2b303b", outline=GOLD, width=2)
    d.text((lx + 28, ly + 1), "keep — big tower · height 230 → 100 m", font=f_s, fill=TEXT)
    d.rectangle((lx + 440, ly + 6, lx + 456, ly + 18), fill="#232936", outline="#8fd4f0", width=2)
    d.text((lx + 464, ly + 1), "turret — small tower · height 120 → 55 m", font=f_s, fill=TEXT)
    d.text((lx + 890, ly + 1), "thin outline = the four piers under the slab", font=f_s, fill=DIM)

    out = os.path.join(OUT_DIR, "garden_city_detail_g1.png")
    img.save(out)
    print("wrote", out, img.size)


if __name__ == "__main__":
    draw_plan()
    draw_detail()
