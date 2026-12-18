# Tách nền & khử viền trắng cho bộ vật phẩm game Chút Bay:
#   - 20 chén chè Huế (2 ảnh lưới 5×2 -> public/images/game/bowls/<slug>.webp)
#   - Ly Chút (Khiên) -> public/images/game/item-cup.webp
# Chạy: python scripts/game-items.py <bowls_1_10> <bowls_11_20> <ly_chut_cup>
import os, sys, shutil, numpy as np
from collections import deque
from PIL import Image

SLUGS_1_10 = [
    "bap-con-hen", "bot-loc-dau-xanh", "bot-loc-heo-quay", "buoi", "chuoi",
    "dau-den", "dau-do", "dau-ngu", "dau-van", "dau-xanh-danh",
]
SLUGS_11_20 = [
    "dau-xanh", "hat-ke", "hat-sen-long-nhan", "hat-sen", "hoa-cau",
    "khoai-mon", "khoai-tia", "nhan-nhuc", "suong-sao", "trai-cay",
]

os.makedirs("assets-processed/game/bowls", exist_ok=True)
os.makedirs("public/images/game/bowls", exist_ok=True)


def knockout_white_border(im: Image.Image, keep_glow: bool = False) -> Image.Image:
    """Tách nền trắng thuần bằng flood-fill từ biên ngoài — giữ nguyên 100% sữa dừa/bột lọc/thân ly trắng bên trong viền nâu."""
    rgb = np.array(im.convert("RGB")).astype(np.float32)
    H, W, _ = rgb.shape
    chroma = rgb.max(axis=2) - rgb.min(axis=2)
    whiteness = 255.0 - rgb.min(axis=2)

    if keep_glow:
        # Cho Ly Chút Khiên: giữ thêm ánh xanh tinh thể băng nhưng bỏ nền trắng thuần
        is_white = (rgb.min(axis=2) > 246) & (chroma < 8)
    else:
        is_white = (rgb.min(axis=2) > 244) & (chroma < 10)

    ext = np.zeros((H, W), dtype=bool)
    q = deque()
    for x in range(W):
        if is_white[0, x]: ext[0, x] = True; q.append((0, x))
        if is_white[H - 1, x]: ext[H - 1, x] = True; q.append((H - 1, x))
    for y in range(H):
        if is_white[y, 0]: ext[y, 0] = True; q.append((y, 0))
        if is_white[y, W - 1]: ext[y, W - 1] = True; q.append((y, W - 1))
    while q:
        y, x = q.popleft()
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < H and 0 <= nx < W and not ext[ny, nx] and is_white[ny, nx]:
                ext[ny, nx] = True
                q.append((ny, nx))

    alpha = np.full((H, W), 255.0, dtype=np.float32)
    alpha[ext] = 0.0

    # Làm mềm và khử viền trắng trên vành 2px sát nền ngoài
    ext_dil = ext.copy()
    n_rings = 3 if keep_glow else 2
    for _ in range(n_rings):
        ext_dil = (
            ext_dil
            | np.pad(ext_dil[1:, :], ((0, 1), (0, 0)))
            | np.pad(ext_dil[:-1, :], ((1, 0), (0, 0)))
            | np.pad(ext_dil[:, 1:], ((0, 0), (0, 1)))
            | np.pad(ext_dil[:, :-1], ((0, 0), (1, 0)))
        )
    non_white_a = np.clip(whiteness * 2.6 + chroma * 2.2, 0, 255)
    edge_mask = ext_dil & (~ext)
    alpha[edge_mask] = np.minimum(alpha[edge_mask], non_white_a[edge_mask])

    if keep_glow:
        # Vùng hào quang xanh nhạt bên ngoài thân ly (không có viền nâu bao quanh): chuyển thành bán trong suốt mượt
        pale_halo = (rgb.min(axis=2) > 224) & (rgb[:, :, 2] >= rgb[:, :, 0]) & (whiteness < 32)
        # Chỉ áp dụng bên ngoài vùng lõi đục của thân ly (dùng rembg hoặc toạ độ ngoài thân ly)
        halo_a = np.clip(whiteness * 4.2 + chroma * 3.8, 0, 255)
        # Không làm mờ thân ly trắng ấm (thân ly có R >= B, trong khi hào quang băng có B > R!)
        cool_tint = (rgb[:, :, 2] - rgb[:, :, 0]) > 3
        mask_cool = pale_halo & cool_tint
        alpha[mask_cool] = np.minimum(alpha[mask_cool], halo_a[mask_cool])

    semi = (alpha > 1) & (alpha < 250)
    a_norm = (alpha[semi] / 255.0)[:, None]
    rgb[semi] = np.clip((rgb[semi] - (1.0 - a_norm) * 255.0) / np.maximum(a_norm, 0.12), 0, 255)
    alpha[alpha < 10] = 0

    return Image.fromarray(np.dstack([rgb, alpha]).astype(np.uint8), "RGBA")


def slice_bowl_sheet(sheet_path: str, slugs: list[str]):
    im = Image.open(sheet_path).convert("RGB")
    clean = knockout_white_border(im, keep_glow=False)
    W, H = clean.size
    cw, ch = W / 5.0, H / 2.0
    for idx, slug in enumerate(slugs):
        c, r = idx % 5, idx // 5
        cell = clean.crop((round(c * cw), round(r * ch), round((c + 1) * cw), round((r + 1) * ch)))
        bb = cell.getbbox()
        if not bb:
            raise RuntimeError(f"Empty bowl cell for {slug}")
        piece = cell.crop(bb)
        piece.save(f"assets-processed/game/bowls/{slug}.png")
        w = piece.copy()
        w.thumbnail((160, 160), Image.LANCZOS)
        out_p = f"public/images/game/bowls/{slug}.webp"
        w.save(out_p, quality=88, method=6)
        print(f"bowl {slug:20s}: {piece.size} -> {w.size} ({os.path.getsize(out_p)} B)")


if len(sys.argv) >= 4:
    b1, b2, cup_p = sys.argv[1], sys.argv[2], sys.argv[3]
    slice_bowl_sheet(b1, SLUGS_1_10)
    slice_bowl_sheet(b2, SLUGS_11_20)
    shutil.copyfile("public/images/game/bowls/hat-sen.webp", "public/images/game/item-bowl.webp")

    cup_im = Image.open(cup_p).convert("RGB")
    cup_clean = knockout_white_border(cup_im, keep_glow=True)
    cup_clean = cup_clean.crop(cup_clean.getbbox())
    cup_clean.save("assets-processed/game/item-cup.png")
    cw = cup_clean.copy()
    cw.thumbnail((192, 192), Image.LANCZOS)
    cw.save("public/images/game/item-cup.webp", quality=90, method=6)
    print("item-cup (Ly Chút):", cup_clean.size, "->", cw.size, os.path.getsize("public/images/game/item-cup.webp"), "B")
