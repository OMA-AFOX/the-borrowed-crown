"""python cast.py out.png [quality]: Tam and Corvin with the crown between them, as pixel art, 400 x 267 with a clear background"""
import sys, time, pickle; from folk import *
q = float(sys.argv[2]) if len(sys.argv) > 2 else 1.; t0 = time.time(); start(); sky(.8)
for e in bpy.context.scene.world.node_tree.nodes['Color Ramp'].color_ramp.elements: e.color = (.40, .40, .44, 1)
FUR, CREAM, TEAL, SHIRT, VEST, NAVY, RED, GOLD, HORN = '#ee7d2b', '#fff0d8', '#35c4b4', '#fdf6e6', '#8f5836', '#3f479a', '#d8304a', '#ffd23f', '#ffb52e'; c = .024 / q
def ringed(n0, r, w, k=0, sq=.9): return tube([[n0[0] + r * np.cos(t), n0[1] + r * sq * np.sin(t), n0[2] + .07 * np.cos(t + k), w] for t in np.linspace(0, 6.6, 16)], 50)
def tam():
    chest = melt(.35, ell(W(292, 690, .1), (1.02, .74, 1.15)), ell(W(290, 610, .05), (1.12, .62, .50))); lo, hi = W(130, 830, 0) - [0, 1.3, .3], W(450, 540, 0) + [0, 1.3, 0]; part(chest, lo, hi, c, SHIRT)
    mid = W(330, 650)[0]; open_ = lambda p: .16 + .16 * np.clip((p[..., 2] - W(0, 760)[2]) / 1.6, 0, 1.4) - np.abs(p[..., 0] - mid); part(meet(puff(chest, .09), lambda p: np.where(p[..., 1] < .1, open_(p), -1.), .03), lo, hi, c, VEST); part(meet(puff(chest, .12), lambda p: np.abs(p[..., 2] - W(0, 792)[2]) - .11, .03), lo, hi, c, '#5a3520')
    for z in (690, 735): p = W(mid * 100 + 600 - 34, z, -.62); ball(p + [0, -.10, 0], .055, hexc(GOLD), M_(), 24)
    N = W(300, 556, -.05); part(melt(.05, ringed(N + [0, 0, .06], .52, .19), ringed(N + [.02, -.03, -.14], .58, .18, 1.6)), N - 1, N + 1, .02, TEAL)
    U, V = np.meshgrid(np.linspace(0, 1, 70), np.linspace(-1, 1, 24), indexing='ij'); path = spline([W(250, 560, .4), W(190, 566, .6), W(130, 546, .7), W(66, 572, .7), W(6, 548, .8)], 70); w = .17 + .20 * U; P = path[:, None] + np.stack([.05 * V, .16 * np.sin(U * 8 + V), w * V + .05 * np.sin(U * 9)], -1); sheet(P, mix(np.broadcast_to(hexc(TEAL), P.shape), hexc('#1c8f8c'), (np.abs(V) > .72) * 1.), .04)
    fox_head(rot(-5, 4, 22) * 1.52, W(302, 420, -.35), look=(.12, -.02), muzzle=.80, jowl=.84, lids=(.19, -.23), tilt=.05, frown=-.10, brow='#a8431a', q=q, ears=1.02)
    # The near arm reaches for the crown, the other steadies it from below
    A, E, H = W(196, 622, -.25), W(262, 742, -1.55), W(452, 716, -2.0); limb([[*A, .36], [*(A * .5 + E * .5), .34], [*E, .29], [*(E * .4 + H * .6), .25], [*(E * .12 + H * .88), .27]], SHIRT, c); d = unit(H - E); limb([[*(E * .14 + H * .86), .285], [*(E * .06 + H * .94), .285]], VEST, .016); hand(H + d * .10, (.75, -.1, .55), (.55, .5, -.2), FUR, 1.35, .55, thumb=1)
    A, E, H = W(396, 606, -.1), W(436, 640, -.9), W(478, 620, -1.0); limb([[*A, .32], [*E, .27], [*H, .23]], SHIRT, c); limb([[*(E * .12 + H * .88), .25], [*H, .25]], VEST, .016); hand(H + unit(H - E) * .16, (.8, 0, .5), (.5, .4, -.3), FUR, 1.15, .5, thumb=-1)
    t = tube([[*W(196, 780, .9), .22], [*W(120, 770, 1.1), .42], [*W(62, 700, 1.2), .58], [*W(54, 610, 1.2), .56], [*W(92, 520, 1.1), .40], [*W(134, 462, 1.0), .02]], 70); part(t, W(-20, 830, 1) - [.6, 1.4, .3], W(240, 440, 1) + [0, 1.4, .3], .03, lambda v, n: mix(np.broadcast_to(hexc(FUR), v.shape), hexc(CREAM), (v[:, 2] > W(0, 580, 1.1)[2] + .14 * np.sin(v[:, 0] * 9)) * 1.))
def corvin():
    chest = melt(.4, ell(W(892, 700, .3), (1.05, .85, 1.35)), ell(W(892, 610, .2), (1.15, .75, .60))); lo, hi = W(720, 850, .3) - [.2, 1.5, .3], W(1070, 520, .3) + [.2, 1.5, 0]; part(chest, lo, hi, c, NAVY)
    for row, (y0, n, r) in enumerate([(640, 5, .20), (676, 6, .20), (712, 5, .20), (748, 6, .20), (786, 5, .20)]):
        for i in range(n): x = 850 + (i - (n - 1) / 2) * 31; a = W(x, y0, -.55 - .10 * np.cos((x - 860) / 90)); quill(a, a + [0, -.10, -.52], r, (0, -1, .2), .05, ('#4f5ab4', '#3a3f7d'), thick=.06)
    # A red cape, thrown back off one shoulder
    for s, x0, x1 in ((1, 960, 1130), (-1, 800, 726)):
        U, V = np.meshgrid(np.linspace(0, 1, 60), np.linspace(0, 1, 60), indexing='ij'); X = x0 + (x1 - x0) * V ** .8 + (30 * U * V + 14 * np.sin(V * 13 + U * 2) * U) * s; Z = 580 + 34 * V ** 2 + U * 300; Y = -.55 + V * 1.1 + .22 * np.cos(V * 13 + U * 2) * U ** .6 + .1 * U; k = (D + Y) / D; P = np.stack([(X - 600) / 100 * k, Y, ZC + ((400 - Z) / 100 - ZC) * k], -1); sheet(P, mix(np.broadcast_to(hexc(RED), P.shape), hexc(GOLD), ((V < .06)) * 1.), .05)
    N = W(888, 556, .1); limb([[*(N - [0, 0, .5]), .62], [*(N + [0, -.1, .6]), .66]], NAVY, c)
    for ring_, (r, z, n, L) in enumerate([(1.10, -.02, 17, .72), (1.0, .16, 15, .60)]):
        for i in range(n): a = i / n * 6.283 + ring_ * .2; o = np.array([np.cos(a), np.sin(a) * .9, 0]); b = N + o * r * .55 + [0, 0, z + .10]; quill(b, b + o * L * .95 + [0, 0, -.34], .24, o + [0, 0, 1.2], .08, ('#fffaf0', '#fffaf0'), thick=.06)
    J = N + [-.42, -1.0, -.28]; ball(J, (.21, .12, .21), hexc(GOLD), M_(), 48); ball(J + [0, -.08, 0], (.13, .10, .13), hexc(TEAL), M_(), 40)
    bird_head(rot(-3, -3, -30) * 1.55, W(884, 398, -.25), look=(-.06, -.24), lids=(.17, -.26), tilt=.03, frown=-.08, open_=.0, tufts=0, q=q)
    # A wing with fingers at the end of it, reaching for the crown
    A, E, H = W(1000, 640, -.2), W(930, 752, -1.7), W(752, 706, -2.05)
    limb([[*A, .40], [*(A * .5 + E * .5), .38], [*E, .32], [*(E * .4 + H * .6), .25], [*H, .20]], NAVY, c)
    for i, (u, L) in enumerate([(1.0, .62), (.8, .72), (.58, .80), (.35, .86), (.12, .9)]): b = E * (1 - u) + H * u + [0, -.22, -.08]; quill(b, b + np.array([.38, -.04, -.92]) * L, .25, (0, -1, .1), .06, ('#5a66c4', '#2f3478'), thick=.06)
    for i, (dx, dz, L) in enumerate([(-.95, .62, .66), (-1, .30, .74), (-1, .0, .74), (-.9, -.32, .62)]): b = H + [0, -.06, .14 - i * .10]; quill(b, b + unit((dx, -.05 + i * .02, dz)) * L, .155, (0, -1, .15), -.16, ('#5a66c4', '#5a66c4'), thick=.12)
    b = H + [.05, -.10, .16]; quill(b, b + unit((-.2, -.3, 1)) * .55, .15, (-.3, -1, 0), -.10, ('#5a66c4', '#5a66c4'), thick=.12)
def crown(at=(601, 640), y=-1.35, k=1.06, lean=(-10, 0, 8)):
    """Old, heavy and gold. There's something in the big red stone, if you look"""
    M, T = rot(*lean) * k, W(*at, y); r_ = lambda p: np.hypot(p[..., 0], p[..., 1]); an = lambda p: np.arctan2(p[..., 1], p[..., 0]) + 1.571; flare = lambda p: .86 + .20 * np.clip(p[..., 2], -.3, 1.2); lo, hi = (-1.4, -1.4, -.55), (1.4, 1.4, 1.35); w5 = lambda p: 1 - np.abs(((an(p) * 5 / 6.2832 + .5) % 1) - .5) * 2; top = lambda p: .12 + .86 * w5(p) ** 1.5
    part(lambda p: np.maximum(np.maximum(np.abs(r_(p) - flare(p)) - .06, p[..., 2] - top(p)), -p[..., 2] - .42) * .5, lo, hi, .018, GOLD, M, T); [part(lambda p, z=z, r=r: np.hypot(r_(p) - flare(p) - .02, p[..., 2] - z) - r, lo, hi, .016, col, M, T) for z, r, col in ((-.40, .095, GOLD), (.06, .055, '#c9851f'))]
    for i in range(5): a = i * 2 * np.pi / 5 - 1.571; f = .86 + .20 * .98; ball((f * np.cos(a), f * np.sin(a), 1.02), .125, hexc(GOLD), M_(), 40, M, T); a2 = a + np.pi / 5; [ball(((flare(np.array([0, 0, -.17])) + .05) * np.cos(b), (flare(np.array([0, 0, -.17])) + .05) * np.sin(b), -.17), (.10, .10, .12), hexc(cc), M_(), 32, M, T) for b, cc in ((a2, TEAL), (a2 - .30, '#fffaf0'), (a2 + .30, '#fffaf0'))]
    g = np.array([0, -.985, .20]); ball(g + [0, .06, 0], (.30, .10, .36), hexc('#c9851f'), M_(), 80, M, T)
    def face(d): x, z = d[:, 0], d[:, 2]; col = np.broadcast_to(hexc('#d8304a'), d.shape); ink = (np.hypot((np.abs(x) - .36) / .22, (z - .16 - .25 * (np.abs(x) - .36)) / .15) < 1) | ((np.abs(z + .42 + .35 * x * x) < .09) & (np.abs(x) < .42)); col = mix(col, hexc('#9a1c3f'), ink * 1.); return mix(col, hexc('#ff9a94'), ((np.hypot(x + .42, z - .68) < .20)) * 1.)
    ball(g, (.235, .13, .295), face, M_(), 200, M, T)
tam(); print('tam', time.time() - t0, flush=True); corvin(); crown(); print('sculpted', time.time() - t0, flush=True)
lamp('SUN', (-5, -8, 8), (0, 0, 0), 2.5, size=.2); C = W(601, 620, -2.4); lamp('POINT', C + [0, .4, .2], C, 40, size=.5)
P = passes(); pickle.dump(P, open('/tmp/s/bc.pkl', 'wb')); print('done', time.time() - t0)
