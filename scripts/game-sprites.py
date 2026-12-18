# Tách nền bộ pose nhân vật (Bé Chút / Bé Chè) + khử viền trắng + cắt 4 pose bay sang phải + xuất icon (& nền nếu có).
# Chạy:
#   python scripts/game-sprites.py <sprites> <bg-day> [bg-night]          (mặc định prefix = chut)
#   python scripts/game-sprites.py <sprites> --prefix=che                 (chỉ xuất 4 pose + icon cho Bé Chè)
import os, sys, numpy as np
from collections import deque
from PIL import Image
from rembg import remove, new_session

args = [a for a in sys.argv[1:] if not a.startswith("--")]
opts = {a.split("=", 1)[0].lstrip("-"): (a.split("=", 1)[1] if "=" in a else "1") for a in sys.argv[1:] if a.startswith("--")}

sp = args[0]
bg_day = args[1] if len(args) > 1 else None
bg_night = args[2] if len(args) > 2 else None
prefix = opts.get("prefix", "chut")

os.makedirs("assets-processed/game", exist_ok=True)
os.makedirs("public/images/game", exist_ok=True)

orig = Image.open(sp).convert("RGB")
cut = remove(orig, session=new_session("birefnet-general")).convert("RGBA")
rgb = np.array(orig).astype(np.float32)
alpha_bi = np.array(cut)[:, :, 3].astype(np.float32)

H, W = alpha_bi.shape
# Giữ nguyên các nét mảnh (xoáy chóng mặt, sao vàng, giọt mồ hôi, vệt vỗ tay) có độ đậm / màu khác nền trắng
whiteness = 255.0 - rgb.min(axis=2)
chroma = rgb.max(axis=2) - rgb.min(axis=2)
detail_a = np.clip((whiteness - 14.0) * 3.8 + chroma * 2.5, 0, 255)
alpha = np.maximum(alpha_bi, detail_a)

# Flood-fill nền trắng từ biên ảnh (lọt vào khe hở dưới cánh tay vỗ mà không lọt vào áo/quần có viền nâu khép kín)
is_white_bg = (rgb.min(axis=2) > 236) & (chroma < 16)
ext = np.zeros((H, W), dtype=bool)
q = deque()
for x in range(W):
    if is_white_bg[0, x]: ext[0, x] = True; q.append((0, x))
    if is_white_bg[H - 1, x]: ext[H - 1, x] = True; q.append((H - 1, x))
for y in range(H):
    if is_white_bg[y, 0]: ext[y, 0] = True; q.append((y, 0))
    if is_white_bg[y, W - 1]: ext[y, W - 1] = True; q.append((y, W - 1))
while q:
    y, x = q.popleft()
    for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
        ny, nx = y + dy, x + dx
        if 0 <= ny < H and 0 <= nx < W and not ext[ny, nx] and is_white_bg[ny, nx]:
            ext[ny, nx] = True
            q.append((ny, nx))

# Nếu khoảng trắng khép kín dưới nón lá ở pose 3 (birefnet đã nhận diện là nền: alpha_bi < 12 và rất trắng) thì xoá luôn
enclosed_hat_gap = (alpha_bi < 12) & (rgb.min(axis=2) > 238) & (chroma < 14)
bg_mask = ext | enclosed_hat_gap
alpha[bg_mask] = 0

bg_dil = bg_mask.copy()
for _ in range(2):
    bg_dil = (
        bg_dil
        | np.pad(bg_dil[1:, :], ((0, 1), (0, 0)))
        | np.pad(bg_dil[:-1, :], ((1, 0), (0, 0)))
        | np.pad(bg_dil[:, 1:], ((0, 0), (0, 1)))
        | np.pad(bg_dil[:, :-1], ((0, 0), (1, 0)))
    )
non_white_a = np.clip((255.0 - rgb.min(axis=2)) * 2.4 + chroma * 1.6, 0, 255)
edge_mask = bg_dil & (~bg_mask)
alpha[edge_mask] = np.minimum(alpha[edge_mask], non_white_a[edge_mask])

semi = (alpha > 1) & (alpha < 250)
a_norm = (alpha[semi] / 255.0)[:, None]
rgb[semi] = np.clip((rgb[semi] - (1.0 - a_norm) * 255.0) / np.maximum(a_norm, 0.12), 0, 255)
alpha[alpha < 10] = 0

clean = Image.fromarray(np.dstack([rgb, alpha]).astype(np.uint8), "RGBA")
clean.save(f"assets-processed/game/{prefix}-sprites-alpha.png")

a = np.array(clean)[:, :, 3]
col = (a > 24).sum(0) > 0
runs, x = [], 0
while x < W:
    if col[x]:
        s = x
        while x < W and col[x]: x += 1
        runs.append([s, x])
    else:
        x += 1
merged = []
for r in runs:
    if merged and r[0] - merged[-1][1] < W * 0.012:
        merged[-1][1] = r[1]
    else:
        merged.append(r)
merged = [r for r in merged if r[1] - r[0] > W * 0.05]
print(f"[{prefix}] poses:", len(merged), merged)
if len(merged) != 4:
    raise RuntimeError(f"Expected 4 poses for {prefix}, got {len(merged)}: {merged}")

poses = ["up", "glide", "fall", "dizzy"]
flip_right = {"glide", "fall", "dizzy"}
for p, (x0, x1) in zip(poses, merged):
    n = f"{prefix}-{p}"
    piece = clean.crop((x0, 0, x1, clean.height))
    piece = piece.crop(piece.getbbox())
    if p in flip_right:
        piece = piece.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    piece.save(f"assets-processed/game/{n}.png")
    w = piece.copy()
    w.thumbnail((240, 240), Image.LANCZOS)
    w.save(f"public/images/game/{n}.webp", quality=90, method=6)
    print(n, piece.size, "->", w.size, os.path.getsize(f"public/images/game/{n}.webp"), "bytes")

up = Image.open(f"assets-processed/game/{prefix}-up.png")
bust = up.crop((0, 0, up.width, round(up.height * 0.68)))
bust = bust.crop(bust.getbbox())
side = max(bust.size)
sq = Image.new("RGBA", (side, side), (0, 0, 0, 0))
sq.paste(bust, ((side - bust.width) // 2, side - bust.height))
sq.thumbnail((128, 128), Image.LANCZOS)
sq.save(f"public/images/game/{prefix}-icon.webp", quality=92, method=6)
print(f"{prefix}-icon:", sq.size)

def export_bg(src_p, out_name):
    im = Image.open(src_p).convert("RGB")
    im.save(f"assets-processed/game/{out_name}-full.png")
    cropped = im.crop((0, 0, im.width, round(im.height * 0.875)))
    b = cropped.resize((576, round(576 * cropped.height / cropped.width)), Image.LANCZOS)
    b.save(f"public/images/game/{out_name}.webp", quality=84, method=6)
    print(out_name, b.size)

if bg_day:
    export_bg(bg_day, "bg")
if bg_night:
    export_bg(bg_night, "bg-night")
