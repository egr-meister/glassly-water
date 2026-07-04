#!/usr/bin/env python3
"""Generate custom Glassly Water icon, adaptive icon, and splash (no default Expo art)."""

import os
from PIL import Image, ImageDraw, ImageFont

OUT = os.path.join(os.path.dirname(__file__), "..", "assets")
os.makedirs(OUT, exist_ok=True)

# Palette (matches src/theme/theme.js)
AQUA_BG = (234, 246, 244, 255)      # pale aqua
TEAL = (79, 179, 166, 255)          # soft teal
TEAL_DARK = (55, 151, 139, 255)
GLASS_FILL = (199, 226, 242, 255)   # sky blue
GLASS_BORDER = (150, 190, 210, 255)
SHELF = (203, 185, 148, 255)        # shelf line
DROP = (79, 179, 166, 255)
TEXT = (40, 65, 74, 255)            # deep blue-gray
WARM_WHITE = (247, 251, 250, 255)


def rounded_square(size, radius, color):
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([0, 0, size - 1, size - 1], radius=radius, fill=color)
    return img


def draw_glass_symbol(d, cx, cy, w, h, fill, border, bw):
    """A simple tapered drinking glass silhouette centered at (cx, cy)."""
    top_half = w / 2
    bot_half = w * 0.38
    top = cy - h / 2
    bot = cy + h / 2
    poly = [
        (cx - top_half, top),
        (cx + top_half, top),
        (cx + bot_half, bot),
        (cx - bot_half, bot),
    ]
    d.polygon(poly, fill=fill, outline=border, width=bw)
    # Water line inside the glass
    wl = top + h * 0.42
    lw_half = top_half - (top_half - bot_half) * ((wl - top) / h)
    d.line([(cx - lw_half * 0.82, wl), (cx + lw_half * 0.82, wl)],
           fill=border, width=max(2, bw // 2))


def draw_drop(d, cx, cy, r, color):
    """A rounded water drop: circle body + pointed top."""
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=color)
    d.polygon([(cx, cy - r * 2.1), (cx - r * 0.85, cy), (cx + r * 0.85, cy)], fill=color)


def make_icon():
    S = 1024
    img = rounded_square(S, int(S * 0.22), AQUA_BG)
    d = ImageDraw.Draw(img)
    cx = S // 2
    # Glass
    draw_glass_symbol(d, cx, int(S * 0.5), int(S * 0.36), int(S * 0.42),
                      GLASS_FILL, TEAL_DARK, 14)
    # Shelf line under the glass
    shelf_y = int(S * 0.5 + S * 0.24)
    d.rounded_rectangle([int(S * 0.28), shelf_y, int(S * 0.72), shelf_y + 16],
                        radius=8, fill=SHELF)
    # Small water drop, upper right
    draw_drop(d, int(S * 0.68), int(S * 0.3), 42, DROP)
    img.save(os.path.join(OUT, "icon.png"))


def make_adaptive():
    # Foreground only; background color comes from app.json. Keep content in the
    # inner safe zone (~66%). Transparent outside.
    S = 1024
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    cx = S // 2
    draw_glass_symbol(d, cx, int(S * 0.48), int(S * 0.30), int(S * 0.36),
                      GLASS_FILL, TEAL_DARK, 14)
    shelf_y = int(S * 0.48 + S * 0.21)
    d.rounded_rectangle([int(S * 0.33), shelf_y, int(S * 0.67), shelf_y + 14],
                        radius=7, fill=SHELF)
    draw_drop(d, int(S * 0.63), int(S * 0.32), 34, DROP)
    img.save(os.path.join(OUT, "adaptive-icon.png"))


def load_font(size):
    candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ]
    for c in candidates:
        if os.path.exists(c):
            try:
                return ImageFont.truetype(c, size)
            except Exception:
                pass
    return ImageFont.load_default()


def make_splash():
    W, H = 1242, 2436
    img = Image.new("RGBA", (W, H), AQUA_BG)
    d = ImageDraw.Draw(img)
    cx = W // 2
    cy = int(H * 0.42)
    # Centered glass on shelf
    draw_glass_symbol(d, cx, cy, int(W * 0.34), int(W * 0.4), GLASS_FILL, TEAL_DARK, 12)
    shelf_y = cy + int(W * 0.22)
    d.rounded_rectangle([cx - int(W * 0.2), shelf_y, cx + int(W * 0.2), shelf_y + 16],
                        radius=8, fill=SHELF)
    draw_drop(d, cx + int(W * 0.18), cy - int(W * 0.16), 40, DROP)
    # App name
    font = load_font(96)
    text = "Glassly Water"
    try:
        bbox = d.textbbox((0, 0), text, font=font)
        tw = bbox[2] - bbox[0]
    except Exception:
        tw = len(text) * 48
    d.text((cx - tw / 2, shelf_y + 90), text, font=font, fill=TEXT)
    img.save(os.path.join(OUT, "splash.png"))


if __name__ == "__main__":
    make_icon()
    make_adaptive()
    make_splash()
    print("Assets written to", os.path.abspath(OUT))
