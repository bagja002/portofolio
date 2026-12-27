"""Tileable surface textures, generated so the project ships no third-party art.
Run: python3 blender/textures.py   (numpy + Pillow)"""
import os
import numpy as np
from PIL import Image

OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'room', 'tex')
os.makedirs(OUT, exist_ok=True)
N = 1024


def noise(seed, beta=1.8, sx=1, sy=1, lo=0, n=N):
    """FFT-filtered noise in 0..1; periodic by construction. sx/sy stretch it."""
    r = np.random.default_rng(seed)
    f = np.fft.fft2(r.standard_normal((n, n)))
    ky, kx = np.meshgrid(np.fft.fftfreq(n) * n, np.fft.fftfreq(n) * n, indexing='ij')
    k = np.sqrt((kx * sx) ** 2 + (ky * sy) ** 2)
    k[0, 0] = 1
    a = k ** (-beta / 2 * 1.0)
    a[k < lo] = 0
    a[0, 0] = 0
    z = np.real(np.fft.ifft2(f * a))
    lo_, hi = np.percentile(z, [.5, 99.5])
    return np.clip((z - lo_) / (hi - lo_), 0, 1)


def step(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def save(name, albedo, height, rough, bump):
    if albedo.ndim == 2:
        albedo = np.stack([albedo] * 3, -1)
    gx = (np.roll(height, -1, 1) - np.roll(height, 1, 1)) * bump
    gy = (np.roll(height, -1, 0) - np.roll(height, 1, 0)) * bump
    nrm = np.stack([-gx, gy, np.ones_like(gx)], -1)
    nrm /= np.linalg.norm(nrm, axis=-1, keepdims=True)
    for suffix, arr, q in (('d', albedo, 82), ('n', nrm * .5 + .5, 84), ('r', np.stack([rough] * 3, -1), 76)):
        img = Image.fromarray((np.clip(arr, 0, 1) * 255).astype('uint8'))
        if suffix == 'r':
            img = img.resize((512, 512), Image.LANCZOS)
        img.save(f'{OUT}/{name}_{suffix}.webp', quality=q, method=6)


def tint(v, dark, light):
    d, l = np.array(dark), np.array(light)
    return d + (l - d) * v[..., None]


# Albedos sit near white: each material multiplies its own colour on top.
yy, xx = np.mgrid[0:N, 0:N] / N

# concrete: 4 m tile, with a saw-cut joint on its border, cracks and oil stains
big, mid, fine = noise(1, 2.6), noise(2, 1.6), noise(3, .5)
ridge = np.abs(noise(4, 2.3) - .5)
crack = (1 - step(ridge, .0, .006)) * step(noise(5, 2.4), .55, .7)
joint = 1 - step(np.minimum(np.minimum(xx, 1 - xx), np.minimum(yy, 1 - yy)), .001, .0028)
stain = step(noise(6, 3.2), .6, .98)
v = .66 + .2 * big + .16 * mid + .14 * (fine - .5)
v = v * (1 - .5 * crack) * (1 - .55 * joint) * (1 - .3 * stain)
save('concrete', tint(np.clip(v, 0, 1), (0, 0, .01), (1.0, .985, .95)),
     .5 * mid + .16 * fine - .8 * crack - joint, np.clip(.92 - .42 * stain - .3 * step(big, .6, .9) + .1 * fine, 0, 1), 2.2)

# plaster: roller texture, damp bloom, chipped patches
big, mid, fine = noise(11, 2.5), noise(12, 1.3, lo=6), noise(13, .3)
chip = step(noise(14, 2.0, lo=2), .77, .79)
run = step(noise(15, 2.0, sx=.5, sy=7), .62, .95)
v = (.8 + .16 * big + .07 * (mid - .5) + .05 * (fine - .5)) * (1 - .2 * run)
alb = tint(np.clip(v, 0, 1), (0, 0, 0), (1, .99, .97))
alb = alb * (1 - chip[..., None]) + chip[..., None] * tint(.55 + .25 * mid, (0, 0, 0), (.95, .88, .8))
save('plaster', alb, .35 * mid + .12 * fine - .7 * chip, .82 + .16 * chip + .04 * fine, 2.4)

# wood: grain along U
g = noise(21, 1.7, sx=1.0, sy=.09)
line = noise(22, .9, sx=1.0, sy=.02)
big = noise(23, 2.4, sy=.4)
rings = .5 + .5 * np.sin((g * 9 + yy * 6 * 1) * 2 * np.pi)
v = .56 + .18 * big + .16 * rings + .2 * (line - .5) + .06 * (noise(24, .3) - .5)
save('wood', tint(np.clip(v, 0, 1), (.02, 0, 0), (1.05, 1, .93)), .5 * line + .2 * rings, .7 + .2 * line, 1.8)

# painted metal: scuffs, edge rust in the lows
big, mid, fine = noise(31, 2.4), noise(32, 1.4), noise(33, .4)
scr = step(noise(34, 1.0, sx=.03, sy=1.2, lo=4), .86, .96) * step(noise(35, 2.2), .5, .7)
rust = step(noise(36, 2.1), .84, .93)
v = .84 + .1 * big + .05 * (fine - .5) + .12 * scr
alb = tint(np.clip(v, 0, 1), (0, 0, 0), (1, 1, 1))
alb = alb * (1 - rust[..., None]) + rust[..., None] * tint(.45 + .5 * mid, (.05, .01, 0), (.8, .5, .32))
save('metal', alb, .12 * fine + .3 * rust * mid - .2 * scr, .5 + .38 * rust + .14 * mid - .14 * scr, 1.6)

# fabric: plain weave
u, w = np.sin(xx * 2 * np.pi * 96), np.sin(yy * 2 * np.pi * 96)
weave = .5 + .25 * u * np.sign(w) + .25 * w * np.sign(-u)
big, fine = noise(41, 2.2), noise(42, .5)
save('fabric', .68 + .16 * big + .12 * weave + .1 * (fine - .5), weave * .6 + .25 * fine, .92 + .05 * fine, 1.5)

# cardboard: flute lines plus fibre
fl = .5 + .5 * np.sin(yy * 2 * np.pi * 128)
big, fine = noise(51, 2.3), noise(52, .7, sx=.3)
save('cardboard', tint(np.clip(.78 + .13 * big + .03 * fl + .1 * (fine - .5), 0, 1), (.02, .0, .0), (1, .98, .94)),
     .3 * fl + .3 * fine, .9 + .06 * fine, .8)

print({f: os.path.getsize(f'{OUT}/{f}') // 1024 for f in sorted(os.listdir(OUT))})
