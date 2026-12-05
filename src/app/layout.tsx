import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { SITE } from "@/data/content";
import "./globals.css";

const shantell = localFont({
  src: [
    { path: "../fonts/shantell-600.woff2", weight: "600", style: "normal" },
    { path: "../fonts/shantell-800.woff2", weight: "800", style: "normal" },
  ],
  variable: "--font-shantell",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});
const gilroy = localFont({
  src: [
    { path: "../fonts/gilroy-400.woff2", weight: "400", style: "normal" },
    { path: "../fonts/gilroy-500.woff2", weight: "500", style: "normal" },
    { path: "../fonts/gilroy-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-gilroy",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});
const bebas = localFont({
  src: [{ path: "../fonts/bebas-400.woff2", weight: "400", style: "normal" }],
  variable: "--font-bebas-local",
  display: "swap",
  fallback: ["Impact", "sans-serif"],
});
const alegreya = localFont({
  src: [{ path: "../fonts/alegreya-400.woff2", weight: "400", style: "normal" }],
  variable: "--font-alegreya",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "Chè Chút - Ẩm thực Chè Huế",
    template: "%s · Chè Chút",
  },
  description:
    "Chè Chút - Ẩm thực Chè Huế, quán chè Huế ở An Cựu (75 Võ Nguyên Giáp, Huế). Chè Huế truyền thống kể lại kiểu Gen Z: Chút Huế, Chút Bùi, Chút Mát, Chút Thanh, Mẹt Chút 14 món. Đặt chè online, freeship dưới 5 km.",
  keywords: ["chè Huế", "chè", "quán chè An Cựu", "Chè Chút", "chè Huế An Cựu", "mẹt chè", "chè cung đình"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    siteName: "Chè Chút",
    title: "Chè Chút - Ẩm thực Chè Huế",
    description: "Làm một Chút, mát lòng nhau! Chè Huế chính gốc, đặt online, Mẹt Chút 14 món chỉ 189.000đ.",
    images: [{ url: "/og-che-chut.jpg", width: 1200, height: 630, alt: "Chè Chút - Ẩm thực Chè Huế" }],
  },
  twitter: { card: "summary_large_image", images: ["/og-che-chut.jpg"] },
};

export const viewport: Viewport = {
  themeColor: "#FFFEF3",
  width: "device-width",
  initialScale: 1,
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Restaurant",
  name: "Chè Chút",
  slogan: SITE.slogan,
  servesCuisine: ["Chè Huế", "Món tráng miệng Việt Nam"],
  priceRange: "17.000đ – 189.000đ",
  telephone: "+84865507760",
  address: {
    "@type": "PostalAddress",
    streetAddress: "75 Võ Nguyên Giáp",
    addressLocality: "An Cựu, Huế",
    addressRegion: "Thừa Thiên Huế",
    addressCountry: "VN",
  },
  openingHours: "Mo-Su 08:00-22:00",
  url: SITE.url,
  image: `${SITE.url}/og-che-chut.jpg`,
  sameAs: [SITE.facebook, SITE.instagram],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi" suppressHydrationWarning className={`${shantell.variable} ${gilroy.variable} ${alegreya.variable} ${bebas.variable}`}>
      <head>
        {/* Màn hình chờ chỉ hiện 1 lần mỗi phiên: ẩn ngay trước khi vẽ nếu đã xem; nếu chưa, tạm dừng animation vào cảnh của Hero */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(/[?&]splash/.test(location.search))sessionStorage.removeItem('chechut-splash-seen');document.documentElement.classList.add(sessionStorage.getItem('chechut-splash-seen')==='1'?'splash-seen':'splash-active')}catch(e){}",
          }}
        />
        <noscript>
          <style>{".splash{display:none}"}</style>
        </noscript>
      </head>
      <body>
        <a href="#menu" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-navy focus:px-5 focus:py-3 focus:text-cream">
          Bỏ qua, tới Menu
        </a>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
