from dessiner_images import C, R, B, G, Y, O, BR, W, K, P, GR, LB, PU, SK, DG, CR
import math

# Dessins ORIGINAUX des mondes 3 a 5 (36 mots). Canevas 0..128, fond transparent.

def clip_ell(c, cx, cy, rx, ry, x0, x1, col):
    c.fill((((c.X - cx) / rx) ** 2 + ((c.Y - cy) / ry) ** 2 <= 1) & (c.X >= x0) & (c.X <= x1), col)

# ---------------------------------------------------------------- MONDE 3
def sapin(c):
    c.rect(54, 104, 74, 124, BR)
    c.poly([(64, 12), (98, 52), (30, 52)], DG); c.poly([(64, 34), (106, 82), (22, 82)], '#2e7d32'); c.poly([(64, 58), (116, 110), (12, 110)], G)
    c.star(64, 14, 14, 6, Y)
    for (x, y, col) in ((62, 44, R), (50, 70, Y), (80, 74, B), (34, 98, Y), (66, 94, R), (96, 100, B)): c.circ(x, y, 5, col)

def souris(c):
    c.path([(92, 108), (116, 108), (122, 90), (112, 78)], 5, P)
    c.ell(64, 100, 32, 22, GR)
    c.circ(30, 40, 22, GR); c.circ(98, 40, 22, GR); c.circ(30, 40, 14, P); c.circ(98, 40, 14, P)
    c.circ(64, 66, 32, '#b0bec5')
    c.ell(64, 82, 18, 14, W)
    c.circ(52, 60, 5, K); c.circ(76, 60, 5, K); c.circ(54, 58, 1.8, W); c.circ(78, 58, 1.8, W)
    c.circ(64, 76, 6, P)
    for s in (-1, 1):
        c.line(64 + s * 12, 82, 64 + s * 40, 76, 2.5, K); c.line(64 + s * 12, 86, 64 + s * 40, 90, 2.5, K)
    c.ell(44, 118, 10, 5, P); c.ell(84, 118, 10, 5, P)

def rose(c):
    c.line(64, 56, 64, 124, 7, G)
    c.ell(88, 98, 18, 8, G, -35); c.ell(40, 80, 16, 7, '#2e7d32', 35)
    c.line(64, 94, 78, 90, 4, G)
    c.circ(64, 40, 32, '#b71c1c'); c.circ(46, 46, 16, R); c.circ(82, 46, 16, R); c.circ(64, 58, 16, R)
    c.circ(64, 36, 22, R); c.arc(64, 38, 14, 20, 330, 5, '#b71c1c'); c.arc(64, 40, 7, 100, 400, 4, '#b71c1c')
    c.poly([(40, 66), (88, 66), (76, 82), (52, 82)], G)
    c.star(64, 72, 14, 5, G, rot=90, k=3) if False else None

def cerise(c):
    c.path([(72, 14), (58, 50), (46, 82)], 4, G); c.path([(72, 14), (84, 46), (92, 80)], 4, G)
    c.ell(92, 20, 20, 9, '#2e7d32', -20); c.circ(72, 14, 4, BR)
    c.circ(44, 98, 22, R); c.circ(92, 94, 22, R)
    c.ell(36, 90, 6, 9, '#ef9a9a', 30); c.ell(84, 86, 6, 9, '#ef9a9a', 30)
    c.circ(46, 78, 3, '#b71c1c'); c.circ(92, 74, 3, '#b71c1c')

def citron(c):
    c.poly([(8, 82), (30, 62), (30, 100)], '#fdd835'); c.poly([(120, 46), (98, 66), (98, 28)], '#fdd835')
    c.ell(64, 64, 52, 34, '#fdd835', -25)
    c.ell(54, 54, 16, 7, '#fff59d', -25)
    c.ell(104, 108, 20, 9, G, 20) if False else None
    c.line(100, 36, 110, 24, 5, BR); c.ell(98, 20, 18, 8, G, -35)

def canard(c):
    c.rect(0, 108, 128, 128, '#4fc3f7') if False else None
    c.poly([(30, 80), (4, 60), (20, 94)], '#fbc02d')
    c.ell(58, 86, 42, 26, Y); c.circ(92, 48, 24, Y)
    c.ell(112, 56, 14, 7, O); c.ell(110, 52, 11, 3, '#ffb74d')
    c.circ(98, 42, 4, K); c.circ(99, 41, 1.5, W)
    c.ell(54, 88, 24, 14, '#f9a825', -15)
    c.line(66, 110, 66, 122, 5, O); c.line(52, 110, 52, 122, 5, O); c.line(56, 122, 74, 122, 5, O); c.line(42, 122, 60, 122, 5, O)

def camion(c):
    c.rrect(6, 30, 80, 92, 5, '#eceff1'); c.rect(6, 82, 80, 92, '#b0bec5'); c.rect(18, 46, 68, 62, B); c.circ(43, 54, 5, Y)
    c.poly([(84, 52), (106, 52), (122, 74), (122, 94), (84, 94)], R); c.poly([(90, 58), (104, 58), (114, 74), (90, 74)], LB)
    c.rect(116, 84, 124, 92, Y); c.rect(4, 92, 124, 100, K)
    for x in (28, 100): c.circ(x, 104, 15, K); c.circ(x, 104, 7, GR); c.circ(x, 104, 2.5, K)

def girafe(c):
    for x in (28, 38, 66, 76): c.rect(x - 4, 84, x + 4, 120, Y); c.rect(x - 5, 114, x + 5, 122, BR)
    c.ell(52, 84, 32, 22, Y); c.poly([(20, 78), (6, 100), (12, 102), (26, 90)], Y); c.circ(7, 102, 4, BR)
    c.poly([(60, 72), (78, 72), (94, 28), (78, 24)], Y)
    c.ell(92, 22, 18, 11, Y, -10); c.ell(108, 28, 9, 7, '#ffe082')
    c.line(86, 12, 84, 2, 4, BR); c.circ(84, 3, 3.5, BR); c.line(96, 12, 98, 2, 4, BR); c.circ(98, 3, 3.5, BR)
    c.ell(78, 18, 6, 3, Y, 30); c.circ(94, 21, 3, K); c.circ(110, 27, 1.8, BR)
    for (x, y, r) in ((36, 80, 7), (56, 92, 6), (62, 78, 6), (44, 98, 4), (74, 56, 5), (82, 42, 4.5), (70, 66, 4)): c.circ(x, y, r, '#8d5524')

def lapin(c):
    c.ell(50, 28, 11, 30, '#eceff1', -8); c.ell(78, 28, 11, 30, '#eceff1', 8)
    c.ell(50, 30, 5, 22, P, -8); c.ell(78, 30, 5, 22, P, 8)
    c.ell(64, 102, 32, 24, '#eceff1'); c.circ(64, 68, 28, W); c.circ(64, 68, 28, W)
    c.ell(50, 120, 14, 6, '#cfd8dc'); c.ell(80, 120, 14, 6, '#cfd8dc')
    c.circ(52, 62, 4.5, K); c.circ(76, 62, 4.5, K); c.circ(53, 61, 1.5, W); c.circ(77, 61, 1.5, W)
    c.circ(64, 74, 5, P); c.line(64, 79, 64, 84, 2.5, GR); c.arc(58, 84, 6, 0, 150, 2.5, GR); c.arc(70, 84, 6, 30, 180, 2.5, GR)
    c.circ(44, 76, 6, '#fce4ec'); c.circ(84, 76, 6, '#fce4ec')

def dauphin(c):
    c.rect(0, 112, 128, 128, '#4fc3f7') if False else None
    n = 40
    for i in range(n + 1):
        t = i / n
        x = 18 + 92 * t; y = 98 - 56 * math.sin(math.pi * t) * 0.9 - 6 * t
        r = 4 + 17 * math.sin(math.pi * min(1, t * 0.95 + 0.05)) ** 0.8
        c.circ(x, y, r, '#1e88e5')
    c.ell(116, 66, 10, 5, '#1e88e5', 20)
    c.poly([(8, 100), (28, 90), (26, 106)], '#1565c0'); c.poly([(8, 76), (32, 92), (24, 98)], '#1565c0')
    c.poly([(52, 62), (60, 36), (74, 62)], '#1565c0')
    c.poly([(70, 90), (84, 90), (66, 112)], '#1565c0')
    c.ell(76, 70, 22, 6, '#90caf9', 12)
    c.circ(98, 56, 3.5, K); c.circ(99, 55, 1.2, W)
    for x in (14, 40, 70, 100): c.arc(x + 8, 120, 9, 180, 360, 4, '#4fc3f7')

def orange(c):
    c.circ(64, 70, 46, O); c.circ(64, 70, 46, O); c.ell(46, 52, 9, 15, '#ffb74d', 35)
    for (x, y) in ((88, 90), (74, 100), (92, 66), (56, 96)): c.circ(x, y, 1.8, '#e65100')
    c.circ(64, 26, 4, G); c.line(64, 24, 66, 16, 4, BR); c.ell(84, 18, 18, 8, G, -20)

def lampe(c):
    for a in range(-60, 61, 30):
        t = math.radians(a - 90 + 0); pass
    for x0, y0, x1, y1 in ((12, 30, 2, 22), (22, 12, 14, 2), (106, 12, 114, 2), (116, 30, 126, 22), (64, 6, 64, 0)):
        c.line(x0, y0, x1, y1, 5, '#fdd835')
    c.poly([(36, 26), (92, 26), (112, 72), (16, 72)], Y); c.poly([(46, 30), (82, 30), (90, 50), (38, 50)], '#fff59d')
    c.rect(36, 22, 92, 28, '#f9a825'); c.rect(16, 68, 112, 74, '#f9a825')
    c.rect(59, 74, 69, 104, B); c.circ(64, 90, 8, B)
    c.ell(64, 108, 30, 10, '#1565c0'); c.ell(64, 106, 30, 9, B)
    c.rect(98, 98, 104, 124, BR) if False else None

# ---------------------------------------------------------------- MONDE 4
def maison(c):
    c.rect(86, 14, 100, 46, '#8d6e63'); c.rect(84, 10, 102, 18, '#6d4c41')
    c.circ(98, 4, 6, '#cfd8dc') if False else None
    c.poly([(64, 18), (122, 66), (6, 66)], R); c.rect(18, 64, 110, 120, '#ffe0b2')
    c.rect(52, 78, 78, 120, BR); c.circ(72, 100, 2.5, Y)
    for x in (24, 86):
        c.rect(x, 74, x + 20, 96, LB); c.rect(x + 9, 74, x + 11, 96, W); c.rect(x, 84, x + 20, 86, W); c.ring(x + 10, 85, 0, 0, W)
        c.rect(x - 3, 96, x + 23, 100, BR)
    c.circ(64, 48, 8, LB); c.ring(64, 48, 8, 3, W)

def oiseau(c):
    c.line(10, 108, 120, 100, 8, BR); c.line(26, 106, 12, 94, 5, BR)
    c.poly([(40, 76), (4, 70), (6, 96), (34, 92)], '#1565c0'); c.poly([(40, 76), (6, 84), (36, 92)], '#0d47a1')
    c.ell(64, 76, 36, 26, B); c.circ(94, 46, 22, B)
    c.ell(62, 86, 20, 10, '#bbdefb', 5)
    c.poly([(112, 40), (126, 48), (112, 54)], Y)
    c.circ(98, 42, 5, W); c.circ(99, 42, 3, K)
    c.ell(54, 74, 22, 12, '#1565c0', 20)
    c.line(66, 100, 66, 108, 4, O); c.line(78, 100, 78, 106, 4, O)

def etoile(c):
    c.star(64, 68, 60, 26, '#ff8f00'); c.star(64, 68, 52, 23, Y)
    c.circ(52, 64, 5, K); c.circ(76, 64, 5, K); c.circ(53.5, 62.5, 1.8, W); c.circ(77.5, 62.5, 1.8, W)
    c.arc(64, 70, 12, 30, 150, 4, R); c.circ(42, 76, 6, '#f48fb1'); c.circ(86, 76, 6, '#f48fb1')

def montagne(c):
    c.circ(104, 24, 14, Y)
    for a in range(0, 360, 45):
        t = math.radians(a); c.line(104 + 18 * math.cos(t), 24 + 18 * math.sin(t), 104 + 24 * math.cos(t), 24 + 24 * math.sin(t), 3, Y)
    c.poly([(40, 26), (84, 112), (0, 112)], '#78909c')
    c.poly([(40, 26), (53, 52), (46, 48), (40, 56), (33, 48), (27, 52)], W)
    c.poly([(86, 46), (128, 112), (44, 112)], '#546e7a')
    c.poly([(86, 46), (96, 66), (90, 62), (86, 70), (80, 62), (75, 66)], W)
    c.rect(0, 108, 128, 124, G)

def champignon(c):
    c.circ(64, 66, 52, R); c.rect(0, 66, 128, 128, None)
    c.rect(44, 66, 84, 114, CR) if False else None
    c.rrect(44, 62, 84, 118, 10, '#ffe0b2'); c.rect(44, 62, 84, 70, '#ffcc80')
    c.ell(64, 66, 52, 9, '#ffe0b2') if False else None
    c.circ(64, 66, 52, R); c.rect(0, 66, 128, 128, None); c.rrect(44, 66, 84, 118, 10, '#ffe0b2')
    c.ell(64, 66, 52, 6, '#b71c1c')
    for (x, y, r) in ((44, 36, 9), (80, 30, 8), (64, 52, 7), (24, 56, 6), (102, 54, 7), (92, 44, 4)): c.circ(x, y, r, W)

def raisin(c):
    c.line(66, 12, 66, 34, 6, BR); c.line(66, 14, 84, 10, 5, BR)
    c.ell(96, 20, 20, 12, G, 25); c.line(80, 24, 108, 14, 2, DG)
    for (y, xs) in ((44, (34, 54, 74, 94)), (62, (44, 64, 84)), (80, (54, 74)), (98, (64,))):
        for x in xs: c.circ(x, y + 6, 12, PU)
    for (y, xs) in ((44, (34, 54, 74, 94)), (62, (44, 64, 84)), (80, (54, 74)), (98, (64,))):
        for x in xs: c.circ(x - 4, y + 2, 3, '#ce93d8')

def fraise(c):
    c.circ(42, 62, 22, R); c.circ(86, 62, 22, R); c.circ(64, 60, 26, R)
    c.poly([(21, 66), (107, 66), (64, 122)], R); c.circ(64, 90, 4, R)
    for (x, y) in ((40, 62), (60, 54), (84, 62), (50, 80), (76, 82), (64, 98), (64, 72), (34, 76), (94, 76)):
        c.ell(x, y, 2.5, 4, '#fff59d')
    c.star(64, 38, 28, 8, G, k=6); c.line(64, 38, 64, 14, 5, '#2e7d32'); c.circ(64, 38, 5, DG)

def balai(c):
    c.rect(60, 4, 68, 84, BR); c.circ(64, 6, 5, BR)
    c.rrect(40, 76, 88, 92, 4, R)
    c.poly([(40, 90), (88, 90), (104, 124), (24, 124)], Y)
    for k in range(7):
        x = 44 + k * 6.7; c.line(x, 94, 28 + k * 12.2, 124, 2.5, '#f9a825')
    c.line(40, 84, 88, 84, 2, '#b71c1c')

def bouteille(c):
    c.rrect(40, 56, 88, 120, 8, '#b3e5fc'); c.poly([(40, 72), (56, 44), (72, 44), (88, 72)], '#b3e5fc'); c.rect(54, 22, 74, 52, '#b3e5fc')
    c.rrect(52, 10, 76, 26, 4, BR); c.rect(52, 22, 76, 25, '#8d6e63')
    c.rect(40, 80, 88, 106, W); c.circ(64, 93, 8, B)
    c.rect(46, 60, 52, 118, '#e1f5fe'); c.rect(60, 28, 63, 48, '#e1f5fe')
    c.rect(40, 114, 88, 120, '#4fc3f7')

def soleil(c):
    for k in range(12):
        t = math.radians(k * 30); u = t + math.radians(8); v = t - math.radians(8)
        c.poly([(64 + 40 * math.cos(u), 64 + 40 * math.sin(u)), (64 + 62 * math.cos(t), 64 + 62 * math.sin(t)), (64 + 40 * math.cos(v), 64 + 40 * math.sin(v))], O)
    c.circ(64, 64, 40, '#ff8f00'); c.circ(64, 64, 36, Y)
    c.circ(52, 58, 4.5, K); c.circ(76, 58, 4.5, K); c.arc(64, 66, 14, 30, 150, 4, R)
    c.circ(44, 72, 5, '#ffb74d'); c.circ(84, 72, 5, '#ffb74d')

def abeille(c):
    c.ell(48, 40, 14, 22, '#e1f5fe', -25); c.ell(74, 36, 14, 22, '#e1f5fe', 10)
    c.ell(48, 40, 14, 22, None, -25) if False else None
    c.poly([(26, 72), (4, 78), (26, 86)], K)
    c.ell(60, 76, 38, 26, Y)
    for x in (44, 62, 80): clip_ell(c, 60, 76, 38, 26, x - 5, x + 5, K)
    c.ell(48, 40, 14, 22, '#e1f5fe', -25) if False else None
    c.circ(102, 72, 18, Y); c.circ(106, 68, 5, K); c.circ(107, 67, 1.8, W)
    c.arc(108, 80, 7, 20, 150, 3, K)
    c.path([(98, 56), (98, 40), (92, 32)], 3, K); c.circ(92, 32, 3.5, K)
    c.path([(108, 58), (116, 42), (122, 38)], 3, K); c.circ(122, 38, 3.5, K)
    c.line(48, 100, 44, 114, 3, K); c.line(64, 102, 62, 116, 3, K); c.line(80, 100, 82, 114, 3, K)

def kangourou(c):
    c.poly([(40, 92), (4, 120), (10, 124), (50, 110)], '#a1662f')
    c.ell(58, 78, 26, 36, '#a1662f', -12)
    c.ell(66, 86, 14, 20, '#ffcc80', -12)
    c.ell(48, 100, 20, 16, '#8d5524', -10); c.rrect(34, 112, 90, 124, 6, '#8d5524')
    c.ell(80, 34, 14, 18, '#a1662f', 20); c.ell(94, 42, 12, 8, '#ffcc80', 20)
    c.ell(70, 14, 5, 15, '#a1662f', -20); c.ell(84, 12, 5, 15, '#a1662f', 10)
    c.ell(70, 15, 2.5, 10, P, -20); c.ell(84, 13, 2.5, 10, P, 10)
    c.circ(86, 32, 3.5, K); c.circ(102, 42, 3, K)
    c.line(76, 62, 94, 74, 7, '#a1662f'); c.circ(95, 75, 4.5, '#8d5524')
    c.path([(54, 84), (68, 94), (82, 82)], 3, '#8d5524')

# ---------------------------------------------------------------- MONDE 5
def pain(c):
    c.ell(64, 66, 62, 17, '#8d5524', -32)
    c.ell(64, 64, 60, 15, '#e0a030', -32); c.ell(60, 60, 50, 6, '#f0c060', -32)
    t = math.radians(-32); ct, st = math.cos(t), math.sin(t)
    for d in (-30, -10, 10, 30):
        x = 64 + d * ct * 1.2; y = 64 + d * st * 1.2
        c.ell(x, y, 3.5, 11, '#fff3c4', -32 + 65)
        c.ell(x, y, 1.5, 9, '#c68a2a', -32 + 65)

def main(c):
    for (x0, y0, x1, y1) in ((30, 28, 44, 70), (48, 14, 62, 70), (66, 18, 80, 70), (84, 38, 98, 74)):
        c.rrect(x0, y0, x1, y1 + 30, 7, SK)
    c.rrect(30, 60, 98, 120, 18, SK)
    c.line(36, 94, 18, 62, 16, SK); c.circ(18, 62, 8, SK)
    c.arc(64, 98, 16, 20, 160, 3, '#ffb74d'); c.line(64, 80, 64, 90, 3, '#ffb74d')
    for x in (37, 55, 73, 91): c.line(x, 74, x, 66, 2, '#ffb74d') if False else None

def chien(c):
    c.line(30, 70, 14, 40, 10, '#d7a86e'); c.circ(14, 40, 5, '#d7a86e')
    for x in (36, 52, 84, 100): c.rect(x - 5, 90, x + 5, 118, '#d7a86e'); c.rrect(x - 7, 112, x + 7, 120, 3, '#c08a4a')
    c.rrect(26, 56, 106, 98, 18, '#d7a86e'); c.ell(64, 92, 26, 8, '#e8c898')
    c.rrect(80, 28, 116, 64, 12, '#d7a86e'); c.ell(112, 52, 12, 10, '#e8c898'); c.circ(122, 48, 4.5, K)
    c.circ(98, 42, 4, K); c.circ(99, 41, 1.3, W)
    c.ell(84, 50, 9, 18, '#8d5524', 10)
    c.poly([(104, 62), (116, 62), (114, 80), (106, 80)], P); c.arc(110, 64, 8, 20, 160, 3, K)
    c.poly([(104, 58), (116, 58), (110, 66)], '#ec407a') if False else None
    c.ell(88, 66, 5, 4, '#5d4037') if False else None
    c.rect(78, 60, 82, 64, '#d7a86e') if False else None

def fruit(c):
    c.circ(46, 74, 36, R); c.circ(82, 74, 36, R); c.ell(64, 80, 44, 36, R)
    c.circ(64, 52, 12, '#b71c1c'); c.ell(64, 50, 9, 3, R) if False else None
    c.ell(48, 64, 7, 12, '#ef9a9a', 25)
    c.line(64, 44, 70, 18, 6, BR); c.ell(88, 20, 20, 9, G, -25); c.line(70, 24, 100, 14, 2, DG)

def coeur(c):
    c.circ(44, 50, 28, R); c.circ(84, 50, 28, R)
    c.poly([(18, 60), (110, 60), (64, 118)], R); c.poly([(19, 50), (109, 50), (64, 112)], R)
    c.ell(34, 38, 6, 12, '#ef9a9a', 35)

def oeuf(c):
    c.ell(64, 54, 32, 40, '#bdbdbd'); c.ell(64, 54, 30, 38, '#fffde7'); c.ell(52, 40, 6, 12, W, 25)
    c.poly([(34, 78), (94, 78), (86, 120), (42, 120)], R)
    c.ell(64, 78, 30, 5, '#b71c1c'); c.rect(38, 96, 90, 104, Y); c.rect(42, 116, 86, 122, '#b71c1c')

def xylophone(c):
    c.line(8, 34, 120, 34, 6, BR); c.line(8, 86, 120, 86, 6, BR) if False else None
    c.line(8, 36, 120, 36, 7, BR); c.line(8, 84, 120, 84, 7, BR)
    cols = [R, O, Y, G, B, PU]
    for i, col in enumerate(cols):
        x = 12 + i * 18; h = 76 - i * 7
        c.rrect(x, 60 - h / 2, x + 15, 60 + h / 2, 5, col); c.circ(x + 7.5, 60 - h / 2 + 8, 2, W); c.circ(x + 7.5, 60 + h / 2 - 8, 2, W)
    c.line(36, 124, 98, 106, 4, '#d7ccc8'); c.circ(100, 105, 7, R)
    c.line(92, 124, 24, 108, 4, '#d7ccc8'); c.circ(22, 107, 7, B)

def wagon(c):
    for (x, y) in ((24, 36), (40, 32), (58, 34), (76, 30), (94, 36), (108, 40)): c.circ(x, y, 10, K)
    c.rect(10, 40, 118, 90, '#b71c1c'); c.rect(10, 40, 118, 48, '#7f0000')
    for x in (28, 46, 64, 82, 100): c.line(x, 50, x, 88, 3, '#7f0000')
    c.line(10, 64, 118, 64, 3, '#7f0000')
    c.rect(4, 90, 124, 100, K); c.rect(0, 94, 10, 98, GR); c.rect(118, 94, 128, 98, GR)
    for x in (34, 94): c.circ(x, 108, 14, K); c.circ(x, 108, 6, GR); c.circ(x, 108, 2, K)

def kiwi(c):
    def moitie(cx):
        c.ell(cx, 64, 28, 46, BR); c.ell(cx, 64, 24, 42, '#7cb342'); c.ell(cx, 64, 15, 28, '#c5e1a5'); c.ell(cx, 64, 8, 18, W)
        for k in range(12):
            t = math.radians(k * 30); c.ell(cx + 13 * math.cos(t), 64 + 24 * math.sin(t), 1.8, 3, K, math.degrees(t) + 90)
        for k in range(12):
            t = math.radians(k * 30 + 15); c.line(cx + 9 * math.cos(t), 64 + 19 * math.sin(t), cx + 21 * math.cos(t), 64 + 38 * math.sin(t), 1.5, '#aed581')
    moitie(34); moitie(94)

def train(c):
    for (x, y, r) in ((24, 22, 7), (34, 13, 9), (50, 9, 8)): c.circ(x, y, r, '#cfd8dc')
    c.poly([(14, 30), (38, 30), (34, 54), (18, 54)], K); c.rect(10, 28, 42, 34, '#455a64')
    c.rrect(8, 52, 84, 94, 10, R); c.circ(56, 52, 11, Y); c.rect(24, 60, 82, 64, '#fff59d')
    c.rect(80, 32, 120, 96, '#b71c1c'); c.rect(74, 24, 126, 34, K); c.rect(90, 42, 110, 64, LB)
    c.rect(4, 94, 124, 104, K); c.poly([(0, 104), (16, 104), (4, 118)], GR) if False else None
    c.circ(8, 70, 5, Y)
    for (x, r) in ((32, 14), (62, 14), (102, 12)): c.circ(x, 108, r, K); c.circ(x, 108, r - 5, R); c.circ(x, 108, 3, GR)
    c.line(32, 108, 62, 108, 4, GR)

def sirene(c):
    c.ell(64, 44, 32, 36, '#ef6c00'); c.ell(64, 24, 20, 8, '#ef6c00')
    c.poly([(46, 74), (82, 74), (84, 92), (78, 106), (96, 108), (118, 92), (114, 124), (84, 124), (56, 110), (44, 92)], '#26a69a')
    c.poly([(46, 74), (82, 74), (84, 92), (78, 106), (56, 110), (44, 92)], '#00897b') if False else None
    for (x, y) in ((58, 86), (70, 86), (52, 98), (64, 98), (76, 98), (62, 110)): c.arc(x, y, 6, 0, 180, 2.5, '#80cbc4')
    c.rrect(48, 46, 80, 78, 8, SK); c.circ(64, 30, 17, SK)
    c.ell(64, 18, 20, 9, '#ef6c00'); c.ell(46, 38, 6, 22, '#ef6c00'); c.ell(82, 38, 6, 22, '#ef6c00')
    c.circ(58, 32, 2.5, K); c.circ(70, 32, 2.5, K); c.arc(64, 36, 5, 30, 150, 2.5, R)
    c.circ(56, 58, 8, P); c.circ(72, 58, 8, P)
    c.line(48, 52, 36, 72, 7, SK); c.line(80, 52, 92, 70, 7, SK)

def dinosaure(c):
    for x in (36, 48, 70, 82): c.rrect(x - 6, 84, x + 6, 120, 4, '#2e7d32')
    c.poly([(30, 74), (4, 98), (2, 106), (16, 104), (44, 100)], G)
    c.ell(60, 82, 38, 24, G)
    c.poly([(74, 78), (96, 64), (110, 30), (94, 28), (82, 52), (66, 66)], G)
    c.ell(106, 24, 16, 10, G, 5); c.circ(110, 20, 3, K); c.circ(111, 19, 1.2, W)
    c.arc(112, 28, 5, 20, 150, 2.5, DG)
    for (x, y, r) in ((46, 76, 6), (64, 90, 6), (74, 72, 5), (34, 90, 4), (90, 52, 3.5), (100, 40, 3)): c.circ(x, y, r, DG)
    c.ell(60, 98, 28, 6, '#a5d6a7')

MOTS = dict(sapin=sapin, souris=souris, rose=rose, cerise=cerise, citron=citron, canard=canard, camion=camion, girafe=girafe,
            lapin=lapin, dauphin=dauphin, orange=orange, lampe=lampe,
            maison=maison, oiseau=oiseau, etoile=etoile, montagne=montagne, champignon=champignon, raisin=raisin,
            fraise=fraise, balai=balai, bouteille=bouteille, soleil=soleil, abeille=abeille, kangourou=kangourou,
            pain=pain, main=main, chien=chien, fruit=fruit, coeur=coeur, oeuf=oeuf, xylophone=xylophone,
            wagon=wagon, kiwi=kiwi, train=train, sirene=sirene, dinosaure=dinosaure)
