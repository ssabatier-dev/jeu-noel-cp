# Usage (depuis le dossier du site) :  python outils/dessiner_images.py .
# Dessins ORIGINAUX du jeu, générés par code (numpy, aucune image externe).
# Usage : python -I art.py <dossier-du-site>
import numpy as np, struct, zlib, os, sys, math

SS = 3
def hexc(h):
    h = h.lstrip('#')
    if len(h) == 3: h = ''.join(ch * 2 for ch in h)
    return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], float)

class C:
    def __init__(s, n=128):
        s.n = n; s.m = n * SS
        s.rgb = np.zeros((s.m, s.m, 3)); s.a = np.zeros((s.m, s.m))
        ys, xs = np.mgrid[0:s.m, 0:s.m]
        s.X = (xs + 0.5) / s.m * 128.0; s.Y = (ys + 0.5) / s.m * 128.0
    def fill(s, mask, col):
        if col is None:
            s.a[mask] = 0
        else:
            s.rgb[mask] = hexc(col); s.a[mask] = 1
    def circ(s, cx, cy, r, col): s.fill((s.X - cx) ** 2 + (s.Y - cy) ** 2 <= r * r, col)
    def ell(s, cx, cy, rx, ry, col, rot=0):
        t = math.radians(rot); dx = s.X - cx; dy = s.Y - cy
        u = dx * math.cos(t) + dy * math.sin(t); v = -dx * math.sin(t) + dy * math.cos(t)
        s.fill((u / rx) ** 2 + (v / ry) ** 2 <= 1, col)
    def rect(s, x0, y0, x1, y1, col): s.fill((s.X >= x0) & (s.X <= x1) & (s.Y >= y0) & (s.Y <= y1), col)
    def rrect(s, x0, y0, x1, y1, r, col):
        cx = np.clip(s.X, x0 + r, x1 - r); cy = np.clip(s.Y, y0 + r, y1 - r)
        s.fill(((s.X - cx) ** 2 + (s.Y - cy) ** 2 <= r * r) & (s.X >= x0) & (s.X <= x1) & (s.Y >= y0) & (s.Y <= y1), col)
    def poly(s, pts, col):
        m = np.zeros(s.X.shape, bool)
        for i in range(len(pts)):
            x1, y1 = pts[i]; x2, y2 = pts[(i + 1) % len(pts)]
            if y1 == y2: continue
            cond = (s.Y >= min(y1, y2)) & (s.Y < max(y1, y2))
            xi = x1 + (s.Y - y1) * (x2 - x1) / (y2 - y1)
            m ^= cond & (s.X < xi)
        s.fill(m, col)
    def line(s, x1, y1, x2, y2, w, col):
        dx, dy = x2 - x1, y2 - y1; L = dx * dx + dy * dy or 1
        t = np.clip(((s.X - x1) * dx + (s.Y - y1) * dy) / L, 0, 1)
        s.fill((s.X - (x1 + t * dx)) ** 2 + (s.Y - (y1 + t * dy)) ** 2 <= (w / 2) ** 2, col)
    def path(s, pts, w, col):
        for i in range(len(pts) - 1): s.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], w, col)
    def ring(s, cx, cy, r, w, col):
        d = np.sqrt((s.X - cx) ** 2 + (s.Y - cy) ** 2); s.fill(np.abs(d - r) <= w / 2, col)
    def arc(s, cx, cy, r, a0, a1, w, col):
        pts = [(cx + r * math.cos(math.radians(a)), cy + r * math.sin(math.radians(a))) for a in np.linspace(a0, a1, 24)]
        s.path(pts, w, col)
        for p in (pts[0], pts[-1]): s.circ(p[0], p[1], w / 2, col)
    def star(s, cx, cy, R, r, col, rot=-90, k=5):
        pts = []
        for i in range(k * 2):
            a = math.radians(rot + i * 180 / k); rr = R if i % 2 == 0 else r
            pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
        s.poly(pts, col)
    def out(s):
        k = SS
        a = s.a.reshape(s.n, k, s.n, k).mean(axis=(1, 3))
        p = (s.rgb * s.a[..., None]).reshape(s.n, k, s.n, k, 3).mean(axis=(1, 3))
        rgb = np.where(a[..., None] > 0, p / np.maximum(a[..., None], 1e-6), 0)
        return np.dstack([np.clip(rgb, 0, 255), np.clip(a * 255, 0, 255)]).astype(np.uint8)

def save(path, arr):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    h, w = arr.shape[:2]
    raw = b"".join(b"\x00" + arr[y].tobytes() for y in range(h))
    def ch(t, d):
        c = struct.pack(">I", len(d)) + t + d
        return c + struct.pack(">I", zlib.crc32(t + d) & 0xffffffff)
    open(path, "wb").write(b"\x89PNG\r\n\x1a\n" + ch(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0))
                           + ch(b"IDAT", zlib.compress(raw, 9)) + ch(b"IEND", b""))

def hue(arr, deg):
    t = math.radians(deg); c, s_ = math.cos(t), math.sin(t)
    M = np.array([[.213 + c * .787 - s_ * .213, .715 - c * .715 - s_ * .715, .072 - c * .072 + s_ * .928],
                  [.213 - c * .213 + s_ * .143, .715 + c * .285 + s_ * .140, .072 - c * .072 - s_ * .283],
                  [.213 - c * .213 - s_ * .787, .715 - c * .715 + s_ * .715, .072 + c * .928 + s_ * .072]])
    o = arr.copy(); o[..., :3] = np.clip(arr[..., :3].astype(float) @ M.T, 0, 255).astype(np.uint8); return o

R, B, G, Y, O, BR, W, K, P, GR, LB, PU, SK, DG, CR = ('#d32f2f', '#1976d2', '#43a047', '#fbc02d', '#f57c00', '#6d4c41', '#ffffff',
    '#263238', '#f48fb1', '#90a4ae', '#81d4fa', '#8e24aa', '#ffcc80', '#1b5e20', '#fff8e1')

# ------------------------------------------------------------------ MOTS
def velo(c):
    for x in (30, 98): c.ring(x, 90, 21, 6, K); c.circ(x, 90, 4, GR)
    c.path([(30, 90), (58, 90), (76, 54), (98, 90)], 5, R); c.path([(58, 90), (46, 56)], 5, R); c.line(46, 56, 76, 54, 5, R)
    c.line(76, 54, 86, 44, 5, K); c.line(80, 42, 94, 42, 6, K); c.line(38, 52, 56, 52, 7, K)
def jupe(c):
    c.poly([(42, 34), (86, 34), (112, 106), (16, 106)], PU); c.rect(42, 28, 86, 40, '#4a148c')
    for x in (34, 54, 74, 94): c.line(64 + (x - 64) * .35, 42, x, 104, 4, '#ba68c8')
def poule(c):
    c.line(40, 84, 20, 62, 8, '#ffb74d'); c.line(40, 90, 18, 78, 8, '#ffb74d')
    c.ell(60, 82, 36, 28, CR); c.ell(52, 84, 18, 12, '#ffe0b2', -20); c.circ(92, 48, 17, CR)
    c.poly([(106, 46), (124, 52), (106, 58)], O); c.circ(98, 42, 3.5, K)
    for x in (82, 91, 100): c.circ(x, 30, 7, R)
    c.circ(92, 62, 5, R); c.line(56, 108, 56, 118, 4, O); c.line(72, 108, 72, 118, 4, O)
    c.line(46, 118, 64, 118, 4, O); c.line(62, 118, 80, 118, 4, O)
def pile(c):
    c.rrect(38, 30, 90, 112, 8, '#455a64'); c.rect(54, 20, 74, 32, GR); c.rect(38, 50, 90, 78, G)
    c.rect(58, 56, 70, 72, W); c.rect(62, 52, 66, 76, W); c.rect(52, 62, 76, 66, '#455a64'); c.rect(62, 56, 66, 72, '#455a64')
    c.rect(46, 92, 82, 98, GR)
def fee(c):
    c.ell(40, 52, 20, 10, '#b3e5fc', -30); c.ell(40, 74, 20, 9, '#b3e5fc', 25)
    c.poly([(64, 56), (84, 114), (44, 114)], P); c.circ(64, 40, 15, SK); c.ell(64, 28, 18, 10, Y); c.circ(58, 40, 2, K); c.circ(70, 40, 2, K)
    c.arc(64, 44, 6, 20, 160, 2, R); c.line(80, 76, 108, 40, 4, BR); c.star(110, 36, 13, 6, Y)
def olive(c):
    c.line(64, 38, 70, 22, 5, BR); c.ell(82, 24, 14, 6, G, -30)
    c.ell(64, 74, 27, 36, '#7cb342'); c.ell(54, 62, 6, 12, '#aed581', 15); c.circ(64, 100, 6, '#d32f2f')
def rue(c):
    c.rect(0, 0, 128, 128, None); c.poly([(46, 54), (82, 54), (122, 128), (6, 128)], '#78909c')
    for y, h in ((74, 6), (92, 8), (110, 9)): c.rect(61, y, 67, y + h, W)
    c.rect(4, 40, 40, 100, '#ef9a9a'); c.poly([(0, 40), (22, 18), (44, 40)], R); c.rect(14, 64, 26, 84, BR)
    c.rect(88, 30, 124, 100, '#90caf9'); c.poly([(84, 30), (106, 10), (128, 30)], B); c.rect(96, 50, 108, 62, Y); c.rect(110, 70, 120, 82, Y)
def joue(c):
    c.circ(64, 64, 48, SK); c.circ(46, 52, 5, K); c.circ(82, 52, 5, K); c.circ(94, 76, 14, '#f06292'); c.circ(34, 76, 14, '#f06292')
    c.arc(64, 70, 18, 30, 150, 4, R); c.path([(112, 44), (104, 66)], 4, R)
    c.poly([(120, 72), (104, 78), (108, 90)], R)
def four(c):
    c.rrect(14, 24, 114, 108, 8, GR); c.rect(14, 24, 114, 40, '#607d8b'); c.rrect(30, 50, 98, 98, 6, K); c.rrect(36, 56, 92, 92, 4, '#ff8f00')
    c.rect(36, 80, 92, 92, '#e65100')
    for x in (30, 48, 66, 84, 102): c.circ(x, 32, 4, '#cfd8dc')
    c.line(30, 46, 98, 46, 4, '#cfd8dc')
def loupe(c):
    c.line(78, 78, 112, 112, 13, BR); c.circ(52, 52, 38, '#e1f5fe'); c.ring(52, 52, 36, 9, '#455a64'); c.arc(52, 52, 24, 200, 260, 4, W)
def livre(c):
    c.rrect(22, 20, 106, 108, 6, '#1565c0'); c.rect(32, 26, 100, 102, W)
    for y in (42, 56, 70, 84): c.line(42, y, 90, y, 4, '#b0bec5')
    c.rect(22, 20, 32, 108, '#0d47a1')
def moto(c):
    for x in (28, 100): c.ring(x, 92, 19, 7, K); c.circ(x, 92, 4, GR)
    c.poly([(40, 80), (62, 54), (88, 54), (100, 92), (84, 92), (74, 76), (50, 92)], R); c.ell(66, 52, 18, 9, K)
    c.line(86, 52, 94, 34, 5, K); c.line(88, 34, 106, 34, 6, K); c.line(48, 92, 80, 92, 6, GR)
def tomate(c):
    c.circ(64, 74, 42, '#e53935'); c.circ(52, 62, 8, '#ef9a9a')
    c.poly([(64, 38), (54, 22), (62, 30), (64, 14), (70, 30), (82, 22), (72, 38)], G)
def vache(c):
    for x in (34, 50, 82, 98): c.rect(x - 5, 88, x + 5, 116, W); c.rect(x - 5, 108, x + 5, 116, K)
    c.rrect(22, 46, 108, 96, 18, W); c.circ(44, 62, 10, K); c.circ(82, 80, 12, K); c.circ(96, 56, 7, K)
    c.rrect(92, 28, 124, 70, 10, W); c.circ(100, 44, 3, K); c.circ(116, 44, 3, K); c.rrect(94, 56, 122, 72, 6, P); c.circ(103, 64, 2, K); c.circ(113, 64, 2, K)
    c.poly([(96, 30), (92, 14), (102, 26)], Y); c.poly([(120, 30), (126, 14), (114, 26)], Y); c.ell(70, 100, 10, 6, P)
def bebe(c):
    c.ell(64, 104, 32, 22, W); c.rect(44, 108, 84, 124, '#bbdefb'); c.circ(64, 52, 32, SK); c.ell(64, 22, 7, 10, '#6d4c41', 0)
    c.circ(52, 52, 4, K); c.circ(76, 52, 4, K); c.circ(46, 64, 6, '#f8bbd0'); c.circ(82, 64, 6, '#f8bbd0'); c.arc(64, 62, 8, 30, 150, 3, R)
def banane(c):
    pts = [(24 + i * 3.4, 98 - 62 * math.sin(math.pi * i / 30 * 0.9 + 0.2) ) for i in range(31)]
    for i, (x, y) in enumerate(pts):
        r = 6 + 9 * math.sin(math.pi * i / 30); c.circ(x, y + 6, r, Y)
    c.circ(pts[0][0], pts[0][1] + 6, 5, BR); c.circ(pts[-1][0], pts[-1][1] + 6, 5, BR)
def lune(c):
    c.circ(64, 64, 46, Y); c.circ(84, 54, 38, None); c.star(104, 24, 8, 3.5, Y); c.star(110, 70, 6, 2.5, Y); c.star(98, 100, 7, 3, Y)
def domino(c):
    c.rrect(8, 32, 120, 96, 10, K); c.rrect(12, 36, 116, 92, 7, W); c.rect(62, 38, 66, 90, K)
    for p in ((26, 50), (36, 64), (46, 78), (88, 52), (104, 78), (88, 78), (104, 52)): c.circ(p[0], p[1], 5.5, K)
def ballon(c):
    c.circ(64, 64, 48, W); c.ring(64, 64, 48, 4, K)
    c.poly([(64, 42), (84, 56), (76, 80), (52, 80), (44, 56)], K)
    for a in range(5):
        t = math.radians(-90 + a * 72); c.line(64 + 20 * math.cos(t), 64 + 20 * math.sin(t), 64 + 46 * math.cos(t), 64 + 46 * math.sin(t), 4, K)
def pompe(c):
    c.rrect(54, 44, 76, 108, 5, R); c.rect(34, 108, 96, 118, K); c.line(65, 20, 65, 46, 6, GR); c.rrect(34, 12, 96, 24, 5, K)
    c.path([(76, 96), (100, 96), (108, 76)], 5, K)
def feu(c):
    c.poly([(64, 8), (88, 44), (104, 72), (96, 104), (64, 120), (32, 104), (24, 72), (42, 48), (52, 66)], '#ef6c00')
    c.poly([(64, 44), (82, 74), (84, 100), (64, 112), (44, 100), (46, 76)], Y); c.poly([(64, 72), (74, 92), (64, 106), (54, 92)], '#fff59d')
def chapeau(c):
    c.ell(64, 98, 56, 12, '#5d4037'); c.rrect(34, 32, 94, 98, 12, '#795548'); c.ell(64, 32, 30, 8, '#8d6e63'); c.rect(34, 78, 94, 92, R)
    c.ell(64, 96, 56, 12, None); c.ell(64, 98, 56, 12, '#5d4037'); c.rrect(36, 34, 92, 92, 10, '#795548'); c.rect(36, 74, 92, 88, R)
def chevre(c):
    for x in (36, 48, 84, 96): c.rect(x - 4, 88, x + 4, 118, W); c.rect(x - 4, 110, x + 4, 118, K)
    c.rrect(26, 52, 104, 96, 18, W); c.poly([(94, 60), (108, 30), (124, 38), (118, 66)], W)
    c.circ(116, 46, 14, W); c.poly([(108, 56), (124, 56), (118, 74)], '#eee'); c.circ(118, 42, 2.5, K)
    c.arc(104, 22, 10, 160, 330, 4, GR); c.arc(116, 20, 10, 190, 340, 4, GR); c.poly([(22, 62), (10, 54), (24, 74)], W)
def robot(c):
    c.line(64, 10, 64, 26, 4, GR); c.circ(64, 10, 6, R); c.rrect(34, 26, 94, 66, 8, '#78909c')
    c.circ(50, 44, 8, Y); c.circ(78, 44, 8, Y); c.circ(50, 44, 3, K); c.circ(78, 44, 3, K); c.rect(48, 56, 80, 62, K)
    c.rrect(28, 70, 100, 108, 6, '#b0bec5'); c.circle = None; c.circ(64, 88, 9, R)
    c.rect(10, 72, 26, 100, '#78909c'); c.rect(102, 72, 118, 100, '#78909c'); c.rect(40, 108, 54, 124, K); c.rect(74, 108, 88, 124, K)
def bateau(c):
    c.rect(0, 100, 128, 128, '#4fc3f7')
    for x in (10, 40, 70, 100): c.arc(x + 10, 100, 10, 180, 360, 4, W)
    c.poly([(16, 84), (112, 84), (96, 108), (32, 108)], R); c.line(62, 18, 62, 84, 4, BR)
    c.poly([(66, 22), (66, 78), (106, 78)], W); c.poly([(58, 30), (58, 78), (26, 78)], Y)
def mouton(c):
    for x in (44, 56, 80, 92): c.rect(x - 3, 90, x + 3, 118, K)
    for p in ((40, 62), (58, 52), (78, 52), (94, 62), (46, 80), (66, 84), (88, 80), (66, 66)): c.circ(p[0], p[1], 20, '#f5f5f5')
    c.ell(104, 62, 14, 17, K); c.circ(100, 56, 2.5, W); c.circ(110, 56, 2.5, W)
def melon(c):
    c.circ(64, 70, 46, '#aed581'); c.circ(64, 70, 46, None); c.circ(64, 70, 46, '#9ccc65')
    for k in (-26, -9, 9, 26): c.arc(64 + k * 1.5, 70, 46 - abs(k) * .3, 100, 260, 3, '#689f38') if False else c.line(64 + k, 28, 64 + k * 1.2, 112, 3, '#7cb342')
    c.line(64, 22, 70, 8, 6, BR)
def cheval(c):
    for x in (36, 48, 88, 100): c.rect(x - 4, 90, x + 4, 120, '#5d4037'); c.rect(x - 5, 114, x + 5, 120, K)
    c.rrect(26, 56, 106, 98, 18, '#8d6e63'); c.poly([(88, 64), (96, 28), (118, 24), (124, 46), (108, 52), (104, 76)], '#8d6e63')
    c.poly([(94, 30), (88, 20), (100, 26)], '#5d4037'); c.poly([(92, 30), (84, 60), (96, 70), (98, 36)], K); c.circ(112, 34, 2.5, K)
    c.poly([(30, 66), (6, 78), (12, 104), (28, 82)], K)

MOTS = dict(velo=velo, jupe=jupe, poule=poule, pile=pile, fee=fee, olive=olive, rue=rue, joue=joue, four=four, loupe=loupe, livre=livre,
            moto=moto, tomate=tomate, vache=vache, bebe=bebe, banane=banane, lune=lune, domino=domino, ballon=ballon, pompe=pompe,
            feu=feu, chapeau=chapeau, chevre=chevre, robot=robot, bateau=bateau, mouton=mouton, melon=melon, cheval=cheval)

# ------------------------------------------------------------------ INTERFACE
def maison(c):
    c.poly([(64, 12), (118, 62), (10, 62)], R); c.rect(24, 60, 104, 112, '#ffe0b2'); c.rect(54, 76, 76, 112, BR); c.rect(30, 70, 44, 86, LB); c.rect(84, 70, 98, 86, LB)
def retour(c):
    c.poly([(14, 64), (62, 18), (62, 46), (114, 46), (114, 82), (62, 82), (62, 110)], '#1565c0')
def hautparleur(c):
    c.poly([(14, 50), (40, 50), (72, 22), (72, 106), (40, 78), (14, 78)], K)
    c.arc(76, 64, 18, -50, 50, 7, K); c.arc(76, 64, 34, -50, 50, 7, K); c.arc(76, 64, 50, -45, 45, 7, K)
def muet(c):
    c.poly([(10, 50), (36, 50), (68, 22), (68, 106), (36, 78), (10, 78)], K); c.line(84, 46, 118, 82, 10, R); c.line(118, 46, 84, 82, 10, R)
def etoile(c): c.star(64, 68, 58, 24, '#ff8f00'); c.star(64, 68, 50, 21, Y)
def etoile_vide(c): c.star(64, 68, 58, 24, '#b0bec5'); c.star(64, 68, 48, 20, '#eceff1')
def cadeau(c):
    c.rect(18, 56, 110, 116, R); c.rect(12, 40, 116, 60, '#c62828'); c.rect(56, 40, 72, 116, Y)
    c.ell(48, 32, 20, 12, Y, -20); c.ell(80, 32, 20, 12, Y, 20); c.circ(64, 38, 8, '#f9a825')
def cadeau_ouvert(c):
    c.rect(18, 66, 110, 116, R); c.rect(56, 66, 72, 116, Y); c.rect(8, 44, 70, 62, '#c62828', ) ; c.poly([(8, 48), (70, 36), (74, 52), (12, 62)], '#c62828')
    for p in ((50, 20), (80, 14), (100, 34)): c.star(p[0], p[1], 10, 4, Y)
def cadenas(c):
    c.arc(64, 50, 24, 180, 360, 10, K); c.rect(40, 50, 44, 66, K); c.rect(84, 50, 88, 66, K); c.rrect(30, 60, 98, 114, 8, '#f9a825'); c.circ(64, 84, 8, K); c.rect(61, 86, 67, 102, K)
def flocon(c):
    for a in range(6):
        t = math.radians(a * 60); c.line(64, 64, 64 + 54 * math.cos(t), 64 + 54 * math.sin(t), 7, '#e3f2fd')
        for d in (30, 44):
            x, y = 64 + d * math.cos(t), 64 + d * math.sin(t)
            for s_ in (-1, 1):
                u = t + s_ * 0.9; c.line(x, y, x + 14 * math.cos(u), y + 14 * math.sin(u), 5, '#e3f2fd')
    c.circ(64, 64, 8, W)
def coche(c): c.path([(18, 66), (50, 100), (112, 24)], 16, G)
def croix(c): c.line(26, 26, 102, 102, 14, '#ef6c00'); c.line(102, 26, 26, 102, 14, '#ef6c00')
def cube10(c):
    c.rect(8, 8, 120, 120, '#1565c0')
    for i in range(1, 10): c.line(8, 8 + i * 11.2, 120, 8 + i * 11.2, 2, '#90caf9')
    c.rect(8, 8, 120, 120, None) if False else None
def pieces(c, v):
    c.circ(64, 64, 60, '#b0bec5' if v >= 5 else '#ffca28'); c.circ(64, 64, 50, '#cfd8dc' if v >= 5 else '#ffe082'); c.ring(64, 64, 50, 3, '#8d6e63' if v < 5 else '#78909c')
    c.star(64, 66, 26, 11, '#fbc02d' if v < 5 else '#90a4ae')

# Icônes de jeux
def i_ecoute(c):
    c.ell(64, 64, 34, 50, '#ffb74d'); c.ell(64, 64, 22, 38, SK); c.arc(64, 62, 12, 180, 420, 6, '#ef6c00'); c.line(64, 100, 64, 118, 8, '#ffb74d')
def i_train(c):
    c.rrect(10, 52, 70, 100, 8, R); c.rect(18, 36, 58, 52, R); c.rect(24, 60, 40, 76, LB); c.rect(46, 60, 62, 76, LB)
    c.rrect(74, 62, 120, 100, 6, B); c.line(70, 92, 76, 92, 6, K)
    for x in (24, 54, 88, 110): c.circ(x, 106, 10, K); c.circ(x, 106, 4, GR)
def i_fusee(c):
    c.poly([(64, 6), (90, 40), (90, 92), (38, 92), (38, 40)], W); c.poly([(64, 6), (86, 38), (42, 38)], R)
    c.circ(64, 62, 12, LB); c.poly([(38, 70), (16, 106), (38, 98)], R); c.poly([(90, 70), (112, 106), (90, 98)], R)
    c.poly([(48, 94), (80, 94), (64, 124)], '#ff9800')
def i_grille(c):
    c.rect(14, 14, 114, 114, K)
    for i in range(3):
        for j in range(3):
            c.rect(18 + i * 32, 18 + j * 32, 46 + i * 32, 46 + j * 32, W if (i + j) % 2 == 0 else Y)
def i_memory(c):
    c.rrect(8, 28, 56, 100, 8, '#1565c0'); c.star(32, 64, 14, 6, Y); c.rrect(72, 28, 120, 100, 8, W); c.circ(96, 64, 14, R); c.ring(96, 64, 14, 0, R)
def i_paquets(c):
    for k in range(3): c.rect(12 + k * 18, 20, 26 + k * 18, 108, ['#1565c0', '#1e88e5', '#42a5f5'][k]); [c.line(12 + k * 18, 20 + i * 8.8, 26 + k * 18, 20 + i * 8.8, 1.5, W) for i in range(1, 10)]
    for i in range(3): c.rect(78, 20 + i * 24, 108, 40 + i * 24, '#fb8c00')
def i_chemin(c):
    for k, x in enumerate((8, 50, 92)): c.rrect(x, 40 + (1 - abs(k - 1)) * -10, x + 30, 76 + (1 - abs(k - 1)) * -10, 8, [G, Y, O][k])
    c.poly([(14, 100), (112, 100), (96, 90), (96, 110)], K) if False else c.path([(12, 102), (110, 102)], 8, K); c.poly([(104, 88), (124, 102), (104, 116)], K)
def i_bataille(c):
    c.line(64, 24, 64, 112, 7, K); c.line(20, 40, 108, 40, 7, K); c.rect(34, 108, 94, 118, K)
    c.path([(20, 40), (8, 78), (40, 78), (20, 40)], 3, K); c.path([(108, 40), (88, 78), (120, 78), (108, 40)], 3, K)
    c.rect(8, 76, 40, 84, R); c.rect(88, 76, 120, 84, B)
def i_marchande(c):
    c.circ(40, 80, 34, '#ffca28'); c.circ(40, 80, 26, '#ffe082'); c.star(40, 82, 14, 6, '#fbc02d')
    c.circ(88, 56, 30, '#b0bec5'); c.circ(88, 56, 22, '#cfd8dc'); c.star(88, 58, 12, 5, '#90a4ae')
def i_hotte(c):
    c.poly([(26, 38), (102, 38), (118, 112), (10, 112)], R); c.ell(64, 36, 40, 12, '#c62828'); c.rect(10, 94, 118, 106, W)
    c.circ(40, 22, 14, Y); c.rect(32, 18, 48, 26, R); c.circ(88, 20, 12, B)
def i_lis(c):
    livre(c); c.line(40, 52, 56, 52, 4, K); c.line(40, 64, 56, 64, 4, K); c.line(72, 52, 88, 52, 4, K); c.line(72, 64, 88, 64, 4, K)
def i_phrase(c):
    c.rrect(10, 30, 118, 98, 10, W); c.rrect(10, 30, 118, 98, 10, W)
    for y, x in ((46, 100), (62, 80), (78, 96)): c.line(22, y, x, y, 6, K)
    c.ring(64, 64, 58, 4, K) if False else None
def i_doubles(c):
    c.circ(38, 64, 24, R); c.circ(90, 64, 24, R); c.circ(38, 64, 10, W); c.circ(90, 64, 10, W)
def i_horloge(c):
    horloge(c); c.line(64, 64, 64, 22, 6, K); c.line(64, 64, 90, 64, 8, R)
def i_longueurs(c):
    c.rect(8, 40, 120, 88, '#ffe082'); c.rect(8, 40, 120, 88, '#ffe082')
    for x in range(14, 120, 12): c.line(x, 40, x, 58 if (x // 12) % 2 else 66, 3, K)
def i_droite(c):
    c.line(10, 80, 118, 80, 6, K); c.poly([(112, 68), (126, 80), (112, 92)], K)
    for x in (22, 46, 70, 94): c.line(x, 70, x, 90, 4, K)
    c.poly([(70, 30), (60, 8), (80, 8)], R) if False else c.poly([(46, 62), (36, 36), (56, 36)], R)
def i_problemes(c):
    c.circ(64, 64, 52, '#fff9c4'); c.ring(64, 64, 52, 5, O)
    c.rect(58, 28, 70, 72, K); c.circ(64, 90, 8, K)
def i_cubes(c):
    for p in ((20, 70), (62, 70), (41, 28)): c.rect(p[0], p[1], p[0] + 42, p[1] + 42, '#1976d2'); c.rect(p[0] + 4, p[1] + 4, p[0] + 38, p[1] + 38, '#42a5f5')
def i_livre(c):
    livre(c); c.fill((c.X > 36) & (c.X < 96) & (c.Y > 34) & (c.Y < 54), '#ffcc80'); c.line(46, 46, 54, 38, 4, K); c.line(54, 38, 62, 46, 4, K)
def i_sapin_menu(c):
    c.poly([(64, 8), (104, 56), (24, 56)], DG); c.poly([(64, 34), (112, 90), (16, 90)], G); c.rect(56, 90, 72, 118, BR); c.star(64, 10, 10, 4, Y)

# ------------------------------------------------------------------ SAPIN (4 niveaux de lumière)
def sapin(c, niveau):
    c.rect(54, 108, 74, 126, BR)
    c.poly([(64, 6), (100, 50), (28, 50)], DG); c.poly([(64, 28), (108, 82), (20, 82)], '#2e7d32'); c.poly([(64, 56), (118, 112), (10, 112)], G)
    c.star(64, 10, 12, 5, Y)
    pos = [(64, 32), (46, 62), (84, 66), (30, 100), (66, 92), (98, 102), (54, 46), (76, 48), (42, 88), (90, 86), (20, 106), (108, 108), (64, 74), (56, 104), (78, 106)]
    nb = [0, 4, 9, 15][niveau]
    for (x, y) in pos[:nb]:
        if niveau >= 3: c.circ(x, y, 7, '#fff9c4')
        c.circ(x, y, 3.5, '#ffeb3b' if (x + y) % 3 else '#ff5252')
    if niveau >= 3: c.star(64, 10, 17, 8, '#fff59d'); c.star(64, 10, 12, 5, Y)

# ------------------------------------------------------------------ DÉCORATIONS (12 modèles)
def d_boule_r(c): c.rect(58, 6, 70, 22, '#fbc02d'); c.circ(64, 72, 44, R); c.ell(48, 56, 10, 16, '#ef9a9a', 30); c.rect(40, 66, 88, 74, '#fff59d')
def d_boule_b(c): c.rect(58, 6, 70, 22, GR); c.circ(64, 72, 44, B); c.ell(48, 56, 10, 16, '#90caf9', 30); c.star(66, 78, 16, 7, W)
def d_boule_or(c): c.rect(58, 6, 70, 22, GR); c.circ(64, 72, 44, '#fbc02d'); c.ell(48, 56, 10, 16, '#fff9c4', 30); c.ring(64, 72, 24, 5, '#f57f17')
def d_guirlande(c):
    c.path([(8, 40), (36, 84), (64, 100), (92, 84), (120, 40)], 8, G)
    for p, col in (((22, 62), R), ((50, 94), Y), ((78, 94), B), ((106, 62), R)): c.circ(p[0], p[1], 10, col)
def d_etoile(c): c.star(64, 68, 60, 26, '#f57f17'); c.star(64, 68, 52, 22, '#ffee58')
def d_renne(c):
    c.path([(40, 36), (30, 10), (22, 22)], 6, BR); c.path([(30, 22), (14, 20)], 5, BR); c.path([(88, 36), (98, 10), (106, 22)], 6, BR); c.path([(98, 22), (114, 20)], 5, BR)
    c.poly([(36, 34), (92, 34), (78, 100), (50, 100)], '#8d6e63'); c.circ(64, 100, 12, R); c.circ(48, 58, 5, K); c.circ(80, 58, 5, K)
    c.ell(64, 84, 22, 14, '#a1887f')
def d_bonhomme(c):
    c.circ(64, 90, 32, W); c.circ(64, 46, 22, W); c.rect(44, 18, 84, 26, K); c.rect(52, 0, 76, 20, K)
    c.circ(57, 44, 3, K); c.circ(71, 44, 3, K); c.poly([(64, 48), (82, 52), (64, 56)], O); c.rect(46, 64, 82, 72, R)
    for y in (82, 94, 106): c.circ(64, y, 3, K)
def d_lutin(c):
    c.poly([(64, 4), (92, 50), (36, 50)], G); c.circ(64, 4, 6, W); c.circ(64, 62, 20, SK); c.rect(36, 48, 92, 56, W)
    c.circ(57, 62, 3, K); c.circ(71, 62, 3, K); c.arc(64, 68, 8, 30, 150, 3, R); c.rrect(38, 82, 90, 124, 8, R); c.rect(38, 100, 90, 106, K)
def d_traineau(c):
    c.poly([(20, 40), (108, 40), (100, 84), (28, 84)], R); c.rect(20, 40, 108, 50, '#b71c1c')
    c.path([(10, 104), (96, 104), (118, 88)], 7, '#fbc02d'); c.line(34, 84, 34, 104, 5, '#fbc02d'); c.line(84, 84, 84, 104, 5, '#fbc02d')
    c.circ(50, 32, 10, G); c.circ(76, 30, 10, Y)
def d_cloche(c):
    c.poly([(64, 16), (100, 60), (112, 96), (16, 96), (28, 60)], '#fbc02d'); c.circ(64, 100, 10, '#f57f17'); c.circ(64, 14, 7, '#f57f17'); c.ell(48, 60, 6, 18, '#fff59d', 10)
    c.rect(18, 90, 110, 98, '#f9a825')
def d_bonbon(c):
    c.path([(78, 14), (50, 14), (36, 30), (36, 120)], 16, W)
    for k in range(5): c.line(30 + 0, 40 + k * 16, 44, 54 + k * 16, 7, R)
    c.circ(78, 30, 5, R) if False else None
    c.path([(78, 14), (50, 14), (36, 30)], 4, R)
def d_chaussette(c):
    c.rect(38, 8, 78, 30, W); c.poly([(40, 30), (76, 30), (76, 84), (112, 98), (108, 122), (62, 116), (40, 84)], R); c.rect(40, 40, 76, 50, W); c.rect(40, 60, 76, 70, W)
    c.poly([(80, 100), (110, 108), (108, 122), (86, 118)], W)

DECOS = [d_boule_r, d_boule_b, d_boule_or, d_guirlande, d_etoile, d_renne, d_bonhomme, d_lutin, d_traineau, d_cloche, d_bonbon, d_chaussette]
DECO_NOMS = ['boule', 'boule-bleue', 'boule-doree', 'guirlande', 'etoile', 'renne', 'bonhomme', 'lutin', 'traineau', 'cloche', 'sucre', 'chaussette']

def fusee(c, stage):
    c.rect(0, 0, 128, 128, None)
    c.poly([(64, 6), (90, 40), (90, 92), (38, 92), (38, 40)], W) if stage >= 1 else None
    if stage >= 1: c.poly([(64, 6), (86, 38), (42, 38)], R); c.circ(64, 62, 12, LB)
    if stage >= 2: c.poly([(38, 70), (14, 108), (38, 98)], R); c.poly([(90, 70), (114, 108), (90, 98)], R)
    if stage >= 3: c.poly([(48, 94), (80, 94), (64, 126)], '#ff9800'); c.poly([(56, 94), (72, 94), (64, 114)], Y)
    if stage == 0:
        c.poly([(64, 6), (90, 40), (90, 92), (38, 92), (38, 40)], '#e3e9ec'); c.poly([(38, 70), (14, 108), (38, 98)], '#e3e9ec'); c.poly([(90, 70), (114, 108), (90, 98)], '#e3e9ec'); c.circ(64, 62, 12, '#cfd8dc')

def horloge(c):
    c.circ(64, 64, 62, '#455a64'); c.circ(64, 64, 57, W)
    for h in range(12):
        t = math.radians(h * 30 - 90); c.line(64 + 46 * math.cos(t), 64 + 46 * math.sin(t), 64 + 54 * math.cos(t), 64 + 54 * math.sin(t), 4 if h % 3 else 6, K)
    c.circ(64, 64, 4, K)

def main(dest):
    try:
        import dessiner_mondes_3_5 as extra
    except ImportError:
        extra = None
    if extra:
        for nom, f in extra.MOTS.items():
            c = C(); f(c); save(os.path.join(dest, "img", "mots", nom + ".png"), c.out())
    c = C(256); horloge(c); save(os.path.join(dest, "img", "ui", "horloge.png"), c.out())
    img = lambda *p: os.path.join(dest, "img", *p)
    for nom, f in MOTS.items():
        c = C(); f(c); save(img("mots", nom + ".png"), c.out())
    ui = dict(maison=maison, retour=retour, haut_parleur=hautparleur, muet=muet, etoile=etoile, etoile_vide=etoile_vide, cadeau=cadeau,
              cadeau_ouvert=cadeau_ouvert, cadenas=cadenas, flocon=flocon, coche=coche, croix=croix, cubes=i_cubes, livre_fr=i_livre, sapin=i_sapin_menu)
    for nom, f in ui.items():
        c = C(); f(c); save(img("ui", nom.replace("_", "-") + ".png"), c.out())
    for v, nom in ((1, "piece1"), (5, "piece5")):
        c = C(); pieces(c, v); save(img("ui", nom + ".png"), c.out())
    jeux = dict(ecoute=i_ecoute, train=i_train, fusee=i_fusee, grille=i_grille, memory=i_memory, paquets=i_paquets, chemin=i_chemin,
                bataille=i_bataille, marchande=i_marchande, hotte=i_hotte,
                lis=i_lis, phrase=i_phrase, doubles=i_doubles, horloge=i_horloge, longueurs=i_longueurs, droite=i_droite, problemes=i_problemes)
    for nom, f in jeux.items():
        c = C(); f(c); save(img("jeux", nom + ".png"), c.out())
    for k in range(4):
        c = C(256); sapin(c, k); save(img("sapin", "sapin-%d.png" % k), c.out())
    for k in range(4):
        c = C(); fusee(c, k); save(img("ui", "fusee-%d.png" % k), c.out())
    for i, f in enumerate(DECOS):
        base = C(); f(base); a = base.out()
        for v in range(12):   # 12 variantes de couleur par modèle : 12 x 12 = 144 décorations différentes
            save(img("noel", "deco-%d-%d.png" % (i, v)), hue(a, v * 30) if v else a)
    print("images ok")

if __name__ == '__main__':
    main(sys.argv[1])
