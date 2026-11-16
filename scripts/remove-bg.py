"""Tách nền lại Mascot/Hero.png bằng rembg (birefnet-general), giữ chi tiết tóc/mép nón/ngón tay.
Chạy: python web/scripts/remove-bg.py   (từ thư mục gốc WEB)
Xuất: web/assets-processed/hero-cutout.png (độ phân giải đầy đủ)
"""
import sys
from pathlib import Path
from PIL import Image
from rembg import new_session, remove

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "Mascot" / "Hero.png"
OUT = ROOT / "web" / "assets-processed" / "hero-cutout.png"

def main():
    model = sys.argv[1] if len(sys.argv) > 1 else "birefnet-general"
    src = Image.open(SRC).convert("RGBA")
    # Ảnh gốc đã có alpha: ghép lên nền xám trung tính để model nhìn rõ mép, sau đó tách lại.
    flat = Image.new("RGB", src.size, (128, 128, 128))
    flat.paste(src, (0, 0), src)
    session = new_session(model)
    mask = remove(flat, session=session, only_mask=True, post_process_mask=False)
    mask = mask.convert("L")
    # Giữ phần chi tiết: lấy giao (min) giữa alpha gốc và mask mới để mép nền xám không lọt vào
    from PIL import ImageChops
    alpha = ImageChops.darker(src.getchannel("A"), mask)
    out = src.copy()
    out.putalpha(alpha)
    bbox = alpha.point(lambda v: 255 if v > 8 else 0).getbbox()
    if bbox:
        out = out.crop(bbox)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    out.save(OUT, optimize=True)
    print("saved", OUT, out.size)

if __name__ == "__main__":
    main()
