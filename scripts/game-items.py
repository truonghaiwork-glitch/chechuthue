# Tách nền bộ 3 vật phẩm Chè Chút (Google Flow) + giữ nguyên tinh thể băng & sao vàng + khử viền trắng.
# Chạy: python scripts/game-items.py [items-raw.webp]
import os, sys, numpy as np
from collections import deque
from PIL import Image
from rembg import remove, new_session

src_p = sys.argv[1] if len(sys.argv) > 1 else "assets-processed/game/items-raw.webp"
os.makedirs("assets-processed/game", exist_ok=True)
os.makedirs("public/images/game", exist_ok=True)

orig = Image.open(src_p).convert("RGB")
W, H = orig.size
cut = remove(orig, session=new_session("birefnet-general")).convert("RGBA")
rgb = np.array(orig).astype(np.float32)
alpha_bi = np.array(cut)[:, :, 3].astype(np.float32)

# Giữ thêm các tinh thể băng / sao vàng nhỏ xung quanh vật phẩm (có màu sắc khác nền trắng thuần)
whiteness = 255.0 - rgb.min(axis=2)
chroma = rgb.max(axis=2) - rgb.min(axis=2)
sparkle_a = np.clip((whiteness - 8.0) * 4.5 + chroma * 3.5, 0, 255)
# Bỏ góc dưới phải nơi có dấu mờ nhỏ của trình tạo ảnh
sparkle_a[int(H * 0.82):, int(W * 0.86):] = 0
alpha = np.maximum(alpha_bi, sparkle_a)

# Flood-fill nền trắng thuần từ mép ngoài (không lọt vào thân ly/chén sứ vì có viền nâu khép kín)
is_white_bg = (rgb.min(axis=2) > 243) & (chroma < 10)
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

alpha[ext] = 0

# Khử ám trắng ở vùng rìa bán trong suốt (0 < alpha < 250) để lên nền đêm trăng cực sạch
semi = (alpha > 1) & (alpha < 250)
a_norm = (alpha[semi] / 255.0)[:, None]
rgb[semi] = np.clip((rgb[semi] - (1.0 - a_norm) * 255.0) / np.maximum(a_norm, 0.12), 0, 255)
alpha[alpha < 10] = 0

clean = Image.fromarray(np.dstack([rgb, alpha]).astype(np.uint8), "RGBA")
clean.save("assets-processed/game/items-alpha.png")

# Chia 3 vùng ngang theo 3 vật phẩm (Trái: Chén chè, Giữa: Ly Chút Mát, Phải: Mẹt Chút Vàng)
zones = [
    ("item-bowl", 0, int(W * 0.34)),
    ("item-cup", int(W * 0.34), int(W * 0.64)),
    ("item-met", int(W * 0.64), W),
]
for name, x0, x1 in zones:
    sub = clean.crop((x0, 0, x1, H))
    bb = sub.getbbox()
    if not bb:
        raise RuntimeError(f"Empty bbox for {name}")
    sub = sub.crop(bb)
    sub.save(f"assets-processed/game/{name}.png")
    w = sub.copy()
    w.thumbnail((192, 192), Image.LANCZOS)
    w.save(f"public/images/game/{name}.webp", quality=90, method=6)
    print(name, sub.size, "->", w.size, os.path.getsize(f"public/images/game/{name}.webp"), "bytes")
