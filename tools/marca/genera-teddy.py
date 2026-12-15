"""Teddy in 3D: from the three poses generated with Figma to the app's images and icons.

Source: tools/marca/teddy-3d-figma.png (1920x640, three poses side by side on a light blue background,
generated in the Figma file "TeachLang – Teddy mascot").
Usage: python3 tools/marca/genera-teddy.py
Writes assets/teddy/{normale,saluta,festa}.png (transparent background) and the icons in assets/.
"""
from collections import deque
from pathlib import Path

from PIL import Image

QUI = Path(__file__).parent
ASSETS = QUI.parent.parent / "assets"
POSE = ["normale", "saluta", "festa"]
OXFORD = (0x1D, 0x3A, 0x6E)
NUVOLA = (0xF3, 0xF6, 0xFB)


def scontorna(im: Image.Image) -> Image.Image:
    """Makes the background connected to the edges transparent; soft edges and the shadow stay semi-transparent."""
    im = im.convert("RGB")
    w, h = im.size
    px = im.load()
    angoli = [px[2, 2], px[w - 3, 2], px[2, h - 3], px[w - 3, h - 3]]
    sfondo = tuple(sum(c[i] for c in angoli) // 4 for i in range(3))

    def distanza(c):
        return sum((c[i] - sfondo[i]) ** 2 for i in range(3)) ** 0.5

    BASSA, ALTA = 5.0, 30.0  # below BASSA: full background; above ALTA: subject
    fuori = bytearray(w * h)
    coda = deque()
    for x in range(w):
        coda.extend([(x, 0), (x, h - 1)])
    for y in range(h):
        coda.extend([(0, y), (w - 1, y)])
    while coda:
        x, y = coda.popleft()
        i = y * w + x
        c = px[x, y]
        # the cream-white fur is "warm" (more red than blue), the background and shadow are cool: cream is never background
        if fuori[i] or distanza(c) > ALTA or c[0] > c[2] + 2:
            continue
        fuori[i] = 1
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < w and 0 <= ny < h and not fuori[ny * w + nx]:
                coda.append((nx, ny))

    out = Image.new("RGBA", (w, h))
    po = out.load()
    for y in range(h):
        for x in range(w):
            c = px[x, y]
            if not fuori[y * w + x]:
                po[x, y] = (*c, 255)
                continue
            a = max(0.0, min(1.0, (distanza(c) - BASSA) / (ALTA - BASSA)))
            if a == 0:
                po[x, y] = (0, 0, 0, 0)
            else:  # removes the background colour that was "blended" into the edge
                col = tuple(max(0, min(255, round((c[i] - (1 - a) * sfondo[i]) / a))) for i in range(3))
                po[x, y] = (*col, round(a * 255))
    return out


def main() -> None:
    foglio = Image.open(QUI / "teddy-3d-figma.png")
    lato = foglio.height
    (ASSETS / "teddy").mkdir(exist_ok=True)
    pose = {}
    for n, nome in enumerate(POSE):
        ritaglio = scontorna(foglio.crop((n * lato, 0, (n + 1) * lato, lato)))
        pose[nome] = ritaglio
        ritaglio.resize((512, 512), Image.LANCZOS).save(ASSETS / "teddy" / f"{nome}.png", optimize=True)
        print(f"assets/teddy/{nome}.png")

    def quadro(posa: str, lato: int, scala: float, fondo, cerchio=None) -> Image.Image:
        tela = Image.new("RGBA", (lato, lato), (*fondo, 255) if fondo else (0, 0, 0, 0))
        if cerchio:
            from PIL import ImageDraw
            r = int(lato * 0.42)
            ImageDraw.Draw(tela).ellipse((lato // 2 - r, lato // 2 - r, lato // 2 + r, lato // 2 + r), fill=(*cerchio, 255))
        d = int(lato * scala)
        figura = pose[posa].resize((d, d), Image.LANCZOS)
        tela.alpha_composite(figura, ((lato - d) // 2, (lato - d) // 2 + int(lato * 0.01)))
        return tela

    quadro("normale", 1024, 0.86, OXFORD, NUVOLA).convert("RGB").save(ASSETS / "icon.png")  # iOS: no transparency
    quadro("saluta", 1024, 0.9, None).save(ASSETS / "splash-icon.png")
    quadro("normale", 196, 1.0, NUVOLA).save(ASSETS / "favicon.png")
    quadro("normale", 1024, 0.62, None).save(ASSETS / "android-icon-foreground.png")
    sfondo_android = Image.new("RGBA", (1024, 1024), (*OXFORD, 255))
    from PIL import ImageDraw
    ImageDraw.Draw(sfondo_android).ellipse((190, 190, 834, 834), fill=(*NUVOLA, 255))
    sfondo_android.save(ASSETS / "android-icon-background.png")
    monocromatica(quadro("normale", 432, 0.62, None)).save(ASSETS / "android-icon-monochrome.png")
    print("icone in assets/")


def monocromatica(figura: Image.Image) -> Image.Image:
    """Android themed icon: only the shape counts (the system colours it). Teddy in one flat colour,
    with the dark parts (glasses, eyes, nose, bandana) cut out so he stays recognisable."""
    out = Image.new("RGBA", figura.size, (0, 0, 0, 0))
    px, dst = figura.load(), out.load()
    for y in range(figura.height):
        for x in range(figura.width):
            r, g, b, a = px[x, y]
            luce = 0.299 * r + 0.587 * g + 0.114 * b
            if a > 128 and luce > 95 and r >= b:  # r >= b: the bluish shadow under his paws is not Teddy
                dst[x, y] = (255, 255, 255, 255)
    return out


if __name__ == "__main__":
    main()
