"""Turns a sculpture into pixel art in the game's own style: every colour becomes the same eight shades that art/sculpt.js uses,
dark and purple to light and warm, with one-pixel ink lines round everything."""
from stage import *
import os, tempfile
from PIL import Image
from scipy.ndimage import median_filter
INK = (23, 16, 31)
def over(name, build):
    m = bpy.data.materials.new(name); m.use_nodes = True; T = m.node_tree; T.nodes.clear(); o = T.nodes.new('ShaderNodeOutputMaterial'); build(T, o); return m
def glow(T, o, sock, k=1.): e = T.nodes.new('ShaderNodeEmission'); T.links.new(sock, e.inputs[0]); e.inputs[1].default_value = k; T.links.new(e.outputs[0], o.inputs[0])
def passes(w=1200, h=800, samples=32):
    s = bpy.context.scene; vl = s.view_layers[0]; s.render.film_transparent = True; s.cycles.use_adaptive_sampling = False
    for i, o in enumerate(x for x in s.collection.all_objects if x.type == 'MESH'): o.color = ((i * 37 % 251) / 251, (i * 91 % 241) / 241, (i % 239) / 239, 1)
    def col(T, o): a = T.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'col'; glow(T, o, a.outputs['Color'])
    def ident(T, o): a = T.nodes.new('ShaderNodeObjectInfo'); glow(T, o, a.outputs['Color'])
    def deep(T, o): a = T.nodes.new('ShaderNodeCameraData'); m = T.nodes.new('ShaderNodeMath'); m.operation = 'MULTIPLY'; m.inputs[1].default_value = 1 / 40; T.links.new(a.outputs['View Z Depth'], m.inputs[0]); glow(T, o, m.outputs[0])
    def lit(T, o): b = T.nodes.new('ShaderNodeBsdfDiffuse'); b.inputs[0].default_value = (.8, .8, .8, 1); T.links.new(b.outputs[0], o.inputs[0])
    out = {}; s.view_settings.view_transform = 'Raw'; s.render.filter_size = .01 if hasattr(s.render, 'filter_size') else 1; tmp = tempfile.mkdtemp()
    for name, f, n in (('col', col, 1), ('id', ident, 1), ('z', deep, 1), ('lit', lit, samples)):
        vl.material_override = over(name, f); s.cycles.use_denoising = n > 1; s.cycles.pixel_filter_type = 'BOX'; s.cycles.filter_width = .01 if n == 1 else 1; p = f'{tmp}/{name}.png'; s.render.image_settings.color_mode = 'RGBA'; shoot(p, w, h, n)
        im = bpy.data.images.load(p); im.colorspace_settings.name = 'Non-Color'; a = np.empty(w * h * 4, 'f'); im.pixels.foreach_get(a); out[name] = a.reshape(h, w, 4)[::-1]
    vl.material_override = None; return out
srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - .055)
def ramp(c):
    c = np.array(c, float); D_, L_ = np.array([38, 14, 62.]), np.array([255, 244, 206.]); m = lambda a, b, k: a + (b - a) * k; return np.array([m(m(c, D_, .78), 0, .15), m(c, D_, .6), m(c, D_, .4), m(c, D_, .2), c, m(c, L_, .26), m(c, L_, .52), m(c, L_, .8)])
BAYER = np.array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]).reshape(4, 4) / 16 - .5
def draw(P, palette, k=3, lo=.10, hi=.95, gamma=.9, dither=.35, crease=.012, flat=()):
    """palette: hex colours; every painted colour snaps to the nearest. flat: ones that ignore the light (eyes and gleams)"""
    H, W = P['col'].shape[0] // k, P['col'].shape[1] // k; B = lambda a: a[:H * k, :W * k].reshape(H, k, W, k, -1).transpose(0, 2, 1, 3, 4).reshape(H, W, k * k, -1)
    pal = np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in palette], float); a = B(P['col']); rgb = srgb(np.clip(a[..., :3], 0, 1)) * 255; solid = a[..., 3] > .5; wt = np.array([.55, .9, .45]); d = (((rgb[..., None, :] - pal) * wt) ** 2).sum(-1); near = d.argmin(-1); near[~solid] = -1
    votes = np.stack([(near == i).sum(-1) for i in range(len(pal))], -1); pick = votes.argmax(-1); on = solid.mean(-1) >= .5
    l = B(P['lit'])[..., :3].mean(-1); l = np.where(solid, l, 0).sum(-1) / np.maximum(solid.sum(-1), 1); lm = median_filter(l, 3); l = np.where(np.abs(l - lm) > .12, lm, l); z = B(P['z'])[..., 0]; z = np.where(solid, z, 9).min(-1) * 40; idm = B(P['id'])[..., :3]; idv = np.round(idm[:, :, k * k // 2] * 255)
    v = np.clip((l - lo) / (hi - lo), 0, 1.2) ** gamma * 5.9 + .15; yy, xx = np.mgrid[0:H, 0:W]; v = v + BAYER[yy & 3, xx & 3] * dither
    pad = lambda q, dy, dx, fill: np.pad(q, ((1, 1), (1, 1)) + ((0, 0),) * (q.ndim - 2), constant_values=fill)[1 + dy:H + 1 + dy, 1 + dx:W + 1 + dx]
    zz = np.where(on, z, 1e3); behind = np.zeros((H, W))
    for dy, dx in ((0, 1), (1, 0), (0, -1), (-1, 0)): behind = np.maximum(behind, zz - pad(zz, dy, dx, 1e3))
    line = on & (behind > .16); soft = on & (behind > .05) & ~line; lev = np.clip(np.round(v), 0, 7).astype(int); R = np.array([ramp(c) for c in pal]); F = np.array([c in flat for c in palette])
    lev = np.where(F[pick], 4, lev); lev = np.where(line, 0, np.where(soft & ~F[pick], np.maximum(lev - 2, 0), lev)); im = R[pick, lev]; dark = R[pick, 0] * .55 + np.array(INK) * .45; im = np.where(line[..., None], dark, im); out = np.zeros((H, W, 4)); out[on] = np.c_[im[on], np.full(on.sum(), 255)]
    edge = ~on & (pad(on, 0, 1, False) | pad(on, 1, 0, False) | pad(on, 0, -1, False) | pad(on, -1, 0, False)); out[edge] = [*INK, 255]; return Image.fromarray(out.round().clip(0, 255).astype('uint8'))
