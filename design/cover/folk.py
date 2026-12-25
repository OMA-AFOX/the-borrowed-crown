"""Heads and limbs to build people from. Heads are sculpted facing the camera, then turned with M (a 3 x 3 turn and scale) and T."""
from pixel import *
def mix(a, b, t): return a + (b - a) * np.clip(t, 0, 1)[..., None]
def step(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
unit = lambda v: np.array(v, float) / np.linalg.norm(v)
S_ = (-1, 1); M_ = lambda: mat('m')
def part(f, lo, hi, cell, col, M=None, T=None):
    lo, hi = np.minimum(lo, hi), np.maximum(lo, hi); v, t, n = bake(f, lo, hi, cell); return mesh(v, t, n, col(v, n) if callable(col) else (hexc(col) if isinstance(col, str) else col), M_(), M, T)
def limb(P, col, cell=.02, squash=None, n=40, pad=.12, M=None, T=None): A = np.array(P, float); r = A[:, 3].max() + pad; return part(tube(P, n, squash), A[:, :3].min(0) - r, A[:, :3].max(0) + r, cell, col, M, T)
def sheet(P, col, thick=.03):
    a, b = P.shape[:2]; i = (np.arange(a - 1)[:, None] * b + np.arange(b - 1)).ravel(); q = np.stack([i, i + 1, i + b + 1, i + b], -1); t = np.r_[q[:, [0, 1, 2]], q[:, [0, 2, 3]]]; o = mesh(P.reshape(-1, 3), t, None, np.broadcast_to(col, P.shape).reshape(-1, 3), M_()); d = o.modifiers.new('s', 'SOLIDIFY'); d.thickness = thick; return o
def quill(a, b, width, face, bend, cols, n=60, thick=.05):
    a, b = np.array(a, float), np.array(b, float); d = b - a; L = np.linalg.norm(d); d /= L; s = unit(np.cross(d, face)); f = np.cross(s, d); U, V = np.meshgrid(np.linspace(0, 1, n), np.linspace(-1, 1, 21), indexing='ij'); w = np.maximum(width * (np.clip(U * 5, .2, 1) ** .7) * np.sqrt(np.clip(1 - np.clip((U - .62) / .38, 0, 1) ** 2.2, 0, 1)), .01)
    P = a + d * (U * L)[..., None] + s * (V * w)[..., None] + f * (bend * np.sin(U * 2.4) - .16 * width * V ** 2)[..., None]; return sheet(P, mix(np.broadcast_to(hexc(cols[0]), P.shape), hexc(cols[1]), step(.45, .75, U)), thick)
def fox_head(M, T, fur='#ee7d2b', white='#fff0d8', tip='#5a2a22', iris=('#0f8f86', '#4fe0c8'), brow='#8a3414', nose='#17101f', inner='#c9695a', look=(0, 0), lids=(.13, -.20), tilt=.20, frown=.0, muzzle=1., mane=True, smile=1., q=1., cheeks=1., jowl=1., ears=1., open_=0.):
    skull = melt(.30, ell((0, .05, .10), (.84, .88, .80)), *[ell((s * .38, -.12, -.24), (.50 * jowl, .52, .44 * jowl)) for s in S_]); L = lambda y: -.40 + (y + .40) * muzzle
    snout = tube([[0, -.40, -.13, .45], [0, L(-.86), -.18, .33], [0, L(-1.25), -.22, .25], [0, L(-1.52), -.235, .19]], 24); jaw = melt(.12, ell((0, L(-.82), -.48 - open_ * .16), (.24, .60 * muzzle, .15), rot(-5 - open_ * 12)), *[ell((s * .26, -.36, -.50), (.27, .38, .22)) for s in S_])
    flat = ((0, 1, 0), .6); tufts = [tube([[s * .52, .0, z0, r], [s * (.52 + .52 * w), .06, z0 + dz * .38, r * .78], [s * (.52 + w), .16, z0 + dz, .010]], 30, flat) for s in S_ for z0, dz, w, r in [(-.04, .04, .66 * cheeks, .24), (-.28, -.10, .64 * cheeks, .26), (-.46, -.22, .40 * cheeks, .20)]]
    hair = [tube([[x0, -.44, z0, r], [x1, -.42, z1, r * .95], [x2, .10, z2, .008]], 40) for x0, z0, x1, z1, x2, z2, r in [(.02, .62, -.02, .96, -.26, 1.30, .19), (.24, .62, .30, .90, .16, 1.18, .16), (-.22, .62, -.32, .86, -.62, 1.08, .16)]] if mane else []
    gape = lambda p: ell((0, L(-.98), -.40), (.36, .62 * muzzle, .05 + .10 * open_), rot(-10))(p - np.stack([p[..., 0] * 0, p[..., 0] * 0, 1.1 * p[..., 0] ** 2], -1))
    f = melt(.05, melt(.09, melt(.10, melt(.12, skull, snout)), jaw, *tufts), *hair); f = cut(f, gape, .03) if open_ else f
    v, t, n = bake(f, (-1.6, -1.95, -1.45), (1.6, 1.15, 1.65), .018 / q); x, y, z = v.T; ax = np.abs(x); edge = np.interp(ax, [0, .07, .16, .34, .52, .72, 1.0, 1.5], [.0, -.02, .0, -.06, -.04, -.10, -.16, -.3]); wh = step(-.012, .012, edge - z) * step(.32, .30, y); col = mix(np.broadcast_to(hexc(fur), v.shape), hexc(white), wh)
    if open_: col = mix(col, hexc('#8f1c3f'), (gape(v) < .012) * 1.)
    mesh(v, t, n, col, M_(), M, T)
    def along(P, r, colour, lift=.004):
        P = spline(np.array(P, float), 50); ys = np.linspace(-1.95, .3, 1500); L_ = []
        for i, (a_, b_) in enumerate(P): g = f(np.stack([np.full(1500, a_), ys, np.full(1500, b_)], -1).astype('f')); L_.append([a_, ys[np.argmax(g < 0)] - lift, b_, r * np.clip(min(i, 49 - i) / 7, .35, 1)])
        limb(L_[::2] + [L_[-1]], colour, .010, n=50, pad=.06, M=M, T=T)
    if open_ > .5: ball((0, L(-.95), -.52 - .05 * open_), (.16, .34 * muzzle, .05), hexc('#ff7d77'), M_(), 48, M, T, rot(-10))
    if not open_: along([[-.42, -.27], [-.25, -.42 + .02 * smile], [0, -.45], [.22, -.42 + .02 * smile], [.42, -.27]] if smile > .5 else [[-.36, -.36], [-.2, -.42], [0, -.44], [.2, -.42], [.36, -.36]], .032, nose)
    part(melt(.08, ell((0, L(-1.70), -.14), (.165, .11, .115)), ell((0, L(-1.68), -.21), (.07, .09, .08))), (-.3, -2.05, -.42), (.3, -1.1, .08), .010, nose, M, T); ball((-.05, L(-1.70) - .10, -.09), (.045, .02, .03), hexc('#ffffff'), M_(), 24, M, T)
    for s in S_:
        c = np.array([s * .365, -.725, .11]); Re = rot(4, 0, s * 24); r = np.array([.25, .15, .29])
        def eye(d, s=s): u, k = d[:, 0], d[:, 2]; col = np.broadcast_to(hexc('#ffffff'), d.shape); iu, ik = (u - (-.10 * s) - look[0]) / .64, (k - look[1]) / .74; rr = np.hypot(iu, ik); col = mix(col, mix(np.broadcast_to(hexc(iris[0]), d.shape), hexc(iris[1]), (ik < -.25) * 1.), (rr < 1) * 1.); col = mix(col, hexc('#17101f'), (np.hypot(iu / .62, (ik - .08) / .72) < 1) * 1.); return mix(col, hexc('#ffffff'), (np.hypot(iu + .36, ik - .40) < .30) * 1.)
        ball(c, r, eye, M_(), 300, M, T, Re)
        for up, col_, off in ((1, fur, lids[0]), (-1, white, lids[1])): sl = unit([s * (tilt if up > 0 else .08), 0, -1.]) * up; at = c + np.array([0, 0, off]); lid = meet(ell(c, r + .035, Re), lambda p: (p - at) @ sl.astype('f'), .03); part(lid, c - .37, c + .37, .010, lambda v, n: mix(np.broadcast_to(hexc(col_), v.shape), hexc('#17101f'), (-((v - at) @ sl) < (.050 if up > 0 else .012)) * 1.), M, T)
        limb([[s * .12, -.96, .47 - frown, .05], [s * .32, -.97, .56 - frown * .4, .085], [s * .58, -.80, .63, .075], [s * .84, -.50, .60, .012]], brow, .012, ((0, 1, .2), .7), 30, M=M, T=T)
        e = ears; ear = tube([[s * .46, .14, .52, .36], [s * .64, .18, .52 + .44 * e, .34], [s * .78, .22, .52 + .80 * e, .21], [s * .88, .26, .52 + 1.12 * e, .02]], 50, ((s * .2, 1, 0), .45)); hollow = tube([[s * .55, -.12, .76, .17], [s * .65, -.06, .52 + .48 * e, .205], [s * .75, .02, .52 + .74 * e, .12], [s * .80, .06, .52 + .84 * e, .01]], 40, ((s * .2, 1, 0), .6)); part(cut(ear, hollow, .05), (min(s * .02, s * 1.35), -.4, .2), (max(s * .02, s * 1.35), .7, 2.05), .016, lambda v, n: mix(mix(np.broadcast_to(hexc(fur), v.shape), hexc(tip), (v[:, 2] > .52 + .72 * e) * 1.), hexc(inner), (hollow(v) < .02) * 1.), M, T)
def bird_head(M, T, plume='#4149a0', deep='#2a2b66', pale='#7d8ae0', beak='#ffb52e', beak2='#d9701c', look=(0, 0), lids=(.16, -.24), tilt=.12, frown=0., open_=.0, crest=True, tufts=1., brow='#22234f', eyewhite='#fffaf0', iris=None, q=1.):
    skull = melt(.3, ell((0, .05, .10), (.80, .84, .84)), ell((0, .05, -.36), (.60, .62, .44)), *[ell((s * .38, -.30, -.18), (.40, .42, .40)) for s in S_]); flat = ((0, 1, 0), .62); hair = [tube([[x, -.25, .72, r], [x * 1.5 + sx * .3, .10, .72 + h * .6, r * .85], [x * 1.8 + sx, .60, .72 + h, .01]], 30) for x, sx, h, r in ((0, -.02, 1.05, .22), (.24, .22, .78, .19), (-.24, -.30, .80, .19), (.02, .0, .55, .26))] if crest else []; back = [tube([[s * .48, .0, z0, r], [s * (.48 + w * .5), .10, z0 + dz * .30, r * .85], [s * (.48 + w), .22, z0 + dz, .01]], 34, flat) for s in S_ for z0, w, dz, r in [(-.30, .44 * tufts, -.22, .24), (-.50, .34 * tufts, -.34, .22)]] if tufts else []
    f = melt(.05, melt(.08, skull, *back), *hair); part(f, (-1.5, -1.3, -1.4), (1.5, 1.4, 1.8), .018 / q, lambda v, n: mix(mix(np.broadcast_to(hexc(plume), v.shape), hexc(deep), ((np.abs(v[:, 0]) > .82) | (v[:, 1] > .45)) * 1.), hexc(pale), ((v[:, 2] > .62 + .1 * np.sin(v[:, 0] * 14)) & (v[:, 1] < .1)) * 1.), M, T)
    up = tube([[0, -.40, -.10, .36], [0, -.84, -.08, .32], [0, -1.26, -.13, .235], [0, -1.62, -.25, .135], [0, -1.82, -.48, .010]], 50, ((1, 0, 0), .95)); low = tube([[0, -.40, -.30 - open_ * .2, .25], [0, -.80, -.33 - open_ * .35, .195], [0, -1.16, -.36 - open_ * .55, .14], [0, -1.42, -.37 - open_ * .7, .012]], 40); gape = ell((0, -1.02, -.31 - open_ * .12), (.50, .80, .020 + .16 * open_), rot(-4 - open_ * 10))
    for g, c_ in ((cut(up, gape, .02), beak), (cut(low, lambda p: np.minimum(gape(p), up(p) - .012), .02), beak2)): part(g, (-.7, -2.0, -1.2), (.7, .1, .6), .014 / q, lambda v, n, c_=c_: mix(np.broadcast_to(hexc(c_), v.shape), hexc('#8f1c3f'), (gape(v) < .012) * 1.), M, T)
    if open_ > .1: ball((0, -.70, -.40), (.17, .40, .05), hexc('#ff7d77'), M_(), 60, M, T, rot(-14))
    for s in S_:
        c = np.array([s * .39, -.66, .24]); Re = rot(8, 0, s * 25); r = np.array([.28, .15, .31])
        def eye(d, s=s): u, k = d[:, 0], d[:, 2]; col = np.broadcast_to(hexc(eyewhite), d.shape); iu, ik = (u + .10 * s - look[0]) / .50, (k - look[1]) / .58; rr = np.hypot(iu, ik); col = mix(col, hexc(iris or '#17101f'), (rr < 1) * 1.); col = mix(col, hexc('#17101f'), (rr < .55) * 1.); return mix(col, hexc('#ffffff'), (np.hypot(iu + .34, ik - .40) < .32) * 1.)
        ball(c, r, eye, M_(), 300, M, T, Re)
        for up_, off in ((1, lids[0]), (-1, lids[1])): sl = unit([s * (tilt if up_ > 0 else .1), 0, -1.]) * up_; at = c + np.array([0, 0, off]); part(meet(ell(c, r + .035, Re), lambda p: (p - at) @ sl.astype('f'), .03), c - .4, c + .4, .010, lambda v, n: mix(np.broadcast_to(hexc(plume), v.shape), hexc('#17101f'), (-((v - at) @ sl) < (.050 if up_ > 0 else .012)) * 1.), M, T)
        limb([[s * .12, -.90, .56 - frown, .05], [s * .34, -.92, .68 - frown * .4, .09], [s * .62, -.70, .74, .075], [s * .90, -.36, .70, .012]], brow, .012, ((0, 1, .3), .72), 30, M=M, T=T)
def hand(at, along, palm, col, size=1., curl=.5, n=4, thumb=1, spread=.2, cell=.013, tipcol=None):
    """A mitten of a hand: `along` is where the fingers point, `palm` is the way the palm faces"""
    at, d, p = np.array(at, float), unit(along), unit(palm); p = unit(p - d * (p @ d)); s = np.cross(d, p); k = size; F = [ell(at, (.20 * k,) * 3)]
    for i in range(n): u = (i - (n - 1) / 2) / max(n - 1, 1); b = at + s * u * .36 * k + d * .10 * k; e = unit(d + s * u * spread * 2); F.append(tube([[*b, .085 * k], [*(b + e * .20 * k + p * .03 * k), .085 * k], [*(b + e * (.36 - .12 * curl) * k + p * (.03 + .20 * curl) * k), .078 * k], [*(b + e * (.42 - .30 * curl) * k + p * (.04 + .36 * curl) * k), .055 * k]], 14))
    F.append(tube([[*(at - s * .12 * k * thumb), .095 * k], [*(at - s * .30 * k * thumb + d * .06 * k + p * .10 * k), .085 * k], [*(at - s * .34 * k * thumb + d * .20 * k + p * .22 * k), .058 * k]], 12)); return part(melt(.045 * k, *F), at - .75 * k, at + .75 * k, cell, col)
