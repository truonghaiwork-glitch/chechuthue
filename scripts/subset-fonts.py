"""Subset font (Latin + tiếng Việt) → WOFF2 trong web/src/fonts. Chạy từ thư mục gốc WEB."""
from pathlib import Path
from fontTools import subset
ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "web" / "src" / "fonts"
OUT.mkdir(parents=True, exist_ok=True)
FONTS = {
    "Font/Shantell_Sans/static/ShantellSans-SemiBold.ttf": "shantell-600.woff2",
    "Font/Shantell_Sans/static/ShantellSans-ExtraBold.ttf": "shantell-800.woff2",
    "Font/SVN-Gilroy Regular.otf": "gilroy-400.woff2",
    "Font/SVN-Gilroy Medium.otf": "gilroy-500.woff2",
    "Font/SVN-Gilroy Bold.otf": "gilroy-700.woff2",
    "Font/AlegreyaSans-Regular.ttf": "alegreya-400.woff2",
    "Font/UTM Bebas.ttf": "bebas-400.woff2",
}
UNICODES = "U+0000-00FF,U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB,U+2013-2014,U+2018-201E,U+2022,U+2026,U+2190-2193,U+2605,U+2744"
for src, name in FONTS.items():
    opts = subset.Options(); opts.flavor = "woff2"; opts.layout_features = ["*"]; opts.name_IDs = ["*"]
    f = subset.load_font(str(ROOT / src), opts)
    s = subset.Subsetter(opts); s.populate(unicodes=subset.parse_unicodes(UNICODES)); s.subset(f)
    subset.save_font(f, str(OUT / name), opts)
    print(name, (OUT / name).stat().st_size)
