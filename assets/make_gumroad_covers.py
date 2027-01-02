from PIL import Image, ImageDraw, ImageFont
import math, os

os.chdir(os.path.dirname(os.path.abspath(__file__)))

CREAM = (246, 239, 225)
NAVY = (26, 31, 60)
GOLD = (198, 154, 42)
GOLD_D = (140, 105, 25)
PILL_BG = (241, 226, 176)
BROWN = (109, 83, 18)

SERIF_B = "/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf"
SANS = "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf"
SANS_B = "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"


def bg(w, h):
    im = Image.new("RGB", (w, h), CREAM)
    px = im.load()
    cx, cy = w * 1.02, h * -0.05
    maxd = math.hypot(w * 0.62, h * 1.0)
    glow = (241, 222, 168)
    for y in range(h):
        for x in range(w):
            d = math.hypot(x - cx, y - cy) / maxd
            t = max(0.0, 1.0 - d)
            t = t * t * 0.55
            px[x, y] = (
                int(CREAM[0] + (glow[0] - CREAM[0]) * t),
                int(CREAM[1] + (glow[1] - CREAM[1]) * t),
                int(CREAM[2] + (glow[2] - CREAM[2]) * t),
            )
    return im


def pill(draw, xy, text, font, pad_x=22, pad_y=12, outline=GOLD, fill=None, fg=NAVY, lw=3):
    x, y = xy
    tw = draw.textlength(text, font=font)
    asc, desc = font.getmetrics()
    th = asc + desc
    w = int(tw + pad_x * 2)
    h = int(th + pad_y * 2)
    draw.rounded_rectangle([x, y, x + w, y + h], radius=h // 2, fill=fill, outline=outline, width=lw)
    draw.text((x + pad_x, y + pad_y - 2), text, font=font, fill=fg)
    return w, h


def make_cover():
    W, H = 1280, 720
    im = bg(W, H)
    d = ImageDraw.Draw(im)
    f_pill = ImageFont.truetype(SANS_B, 26)
    pill(d, (70, 56), "KOREAN FOUR PILLARS · SAJU", f_pill, pad_x=26, pad_y=12, outline=None, fill=PILL_BG, fg=BROWN, lw=0)
    f_title = ImageFont.truetype(SERIF_B, 104)
    t1, t2 = "FablePocket ", "K-Saju"
    x, y = 68, 140
    d.text((x, y), t1, font=f_title, fill=NAVY)
    w1 = d.textlength(t1, font=f_title)
    d.text((x + w1, y), t2, font=f_title, fill=GOLD)
    f_sub = ImageFont.truetype(SANS_B, 46)
    d.text((70, 285), "The Full 2027 & Love Reading", font=f_sub, fill=NAVY)
    f_body = ImageFont.truetype(SANS, 32)
    d.text((70, 352), "A personalized PDF reading built from your birth chart —", font=f_body, fill=NAVY)
    d.text((70, 394), "delivered to your inbox within 48 hours.", font=f_body, fill=NAVY)
    f_feat = ImageFont.truetype(SANS_B, 25)
    x, y = 70, 466
    for label in ["2027 Fire Sheep", "12-Month Flow", "Love Pattern", "Four Pillars"]:
        w, h = pill(d, (x, y), label, f_feat, pad_x=18, pad_y=12)
        x += w + 14
    f_price = ImageFont.truetype(SANS_B, 34)
    d.text((70, 578), "Personalized PDF · $2.50", font=f_price, fill=GOLD_D)
    f_small = ImageFont.truetype(SANS, 25)
    d.text((70, 634), "Created by FablePocket Studio", font=f_small, fill=(108, 112, 130))
    m = Image.open("mascot-puffer.png").convert("RGBA")
    ms = 262
    m = m.resize((ms, ms), Image.LANCZOS)
    im.paste(m, (W - ms - 40, H - ms - 70), m)
    im.save("gumroad_cover_1280x720.png")


def make_thumb():
    S = 900
    im = bg(S, S)
    d = ImageDraw.Draw(im)
    f_pill = ImageFont.truetype(SANS_B, 24)
    pill_text = "KOREAN FOUR PILLARS · SAJU"
    tw = d.textlength(pill_text, font=f_pill)
    pw = int(tw + 48)
    pill(d, ((S - pw) // 2, 62), pill_text, f_pill, pad_x=24, pad_y=11, outline=None, fill=PILL_BG, fg=BROWN, lw=0)
    f_title = ImageFont.truetype(SERIF_B, 92)
    for i, (txt, col) in enumerate([("FablePocket", NAVY), ("K-Saju", GOLD)]):
        tw = d.textlength(txt, font=f_title)
        d.text(((S - tw) / 2, 130 + i * 92), txt, font=f_title, fill=col)
    f_sub = ImageFont.truetype(SANS_B, 40)
    txt = "The Full 2027 & Love Reading"
    tw = d.textlength(txt, font=f_sub)
    d.text(((S - tw) / 2, 338), txt, font=f_sub, fill=NAVY)
    f_feat = ImageFont.truetype(SANS_B, 25)
    labels = ["2027 Fire Sheep", "Love Pattern", "Month-by-Month"]
    total = sum(d.textlength(l, font=f_feat) + 48 for l in labels) + 14 * 2
    x = (S - total) / 2
    for l in labels:
        w, h = pill(d, (int(x), 412), l, f_feat, pad_x=24, pad_y=11)
        x += w + 14
    m = Image.open("mascot-puffer.png").convert("RGBA")
    ms = 270
    m = m.resize((ms, ms), Image.LANCZOS)
    im.paste(m, ((S - ms) // 2, 512), m)
    f_price = ImageFont.truetype(SANS_B, 40)
    txt = "Personalized PDF · $2.50"
    tw = d.textlength(txt, font=f_price)
    d.text(((S - tw) / 2, 812), txt, font=f_price, fill=GOLD_D)
    f_small = ImageFont.truetype(SANS, 22)
    txt = "Created by FablePocket Studio"
    tw = d.textlength(txt, font=f_small)
    d.text(((S - tw) / 2, 866), txt, font=f_small, fill=(108, 112, 130))
    im.save("gumroad_thumb_900x900.png")


make_cover()
make_thumb()
print("done")
