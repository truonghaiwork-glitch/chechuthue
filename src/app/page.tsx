import { getContent, getMenu } from "@/lib/queries";
import Header from "@/components/ui/Header";
import SmoothScroll from "@/components/providers/SmoothScroll";
import Banner from "@/components/sections/Banner";
import TvcBanner from "@/components/sections/TvcBanner";
import Hero from "@/components/sections/Hero";
import ChutVui from "@/components/sections/ChutVui";
import Signature from "@/components/sections/Signature";
import Story from "@/components/sections/Story";
import TvcSection from "@/components/sections/TvcSection";
import KhachNoiChut from "@/components/sections/KhachNoiChut";
import Menu from "@/components/sections/Menu";
import MetChut from "@/components/sections/MetChut";
import NgoiChut from "@/components/sections/NgoiChut";
import Loyalty from "@/components/sections/Loyalty";
import OrderCta from "@/components/sections/OrderCta";
import Footer from "@/components/sections/Footer";
import CartDrawer from "@/components/cart/CartDrawer";
import MobileCartBar from "@/components/cart/MobileCartBar";
import MascotBuddy from "@/components/mascot/MascotBuddy";
import ChatBubble from "@/components/ui/ChatBubble";
import MobileActionBar from "@/components/ui/MobileActionBar";
import PrivacyDialog from "@/components/ui/PrivacyDialog";
import Splash from "@/components/ui/Splash";
import SectionFade from "@/components/ui/SectionFade";
import PromoPopup from "@/components/ui/PromoPopup";
import SoundManager from "@/components/ui/SoundManager";
import BgMusic from "@/components/ui/BgMusic";
import { HERO_ORDER } from "@/data/menu";
import { tie, tieAll } from "@/lib/typo";

// Làm mới dữ liệu menu/nội dung từ Supabase mỗi 60 giây
export const revalidate = 60;

// Bật/tắt phần Hero (vòng chén quanh Bé Chút)
const SHOW_HERO = false;

export default async function Home() {
  const [rawMenu, rawContent] = await Promise.all([getMenu(), getContent()]);
  const content = tieAll(rawContent);
  const menu = { ...rawMenu, products: rawMenu.products.map((p) => ({ ...p, description: tie(p.description) })), lines: rawMenu.lines.map((l) => ({ ...l, personality: tie(l.personality) })) };
  const rank = (id: string) => (HERO_ORDER.indexOf(id) + 1 || 999);
  const withPhoto = menu.products.filter((p) => p.image).sort((a, b) => rank(a.id) - rank(b.id));
  const signature = menu.products.filter((p) => p.signature);

  return (
    <>
      <Splash />
      <SmoothScroll />
      <Header />
      <main>
        {/* Thứ tự theo mục tiêu "xem menu → đặt món": món trước, câu chuyện sau.
            Màu nền xen kẽ để không có hai khối đậm nằm sát nhau. */}
        {/* 0. Banner */}
        <Banner />
        {/* 0b. TVC — trang thứ 2, ngay sau banner */}
        <TvcBanner />
        {/* 1. Món */}
        <SectionFade from="var(--chut-brown-deep)" to="var(--chut-cream)" above={0} />
        {/* Hero vòng chén 3D: tạm ẩn theo yêu cầu chủ quán (13/12). Code vẫn giữ nguyên ở Hero.tsx + components/hero/;
            muốn bật lại chỉ cần đổi SHOW_HERO = true (và đặt lại liên kết "Bé Chút" trên header về #top). */}
        {SHOW_HERO && <Hero bowls={withPhoto} content={content.hero} />}
        <Menu lines={menu.lines} products={menu.products} content={content.menu} />
        <SectionFade from="var(--chut-cream)" to="var(--chut-red-deep)" />
        <MetChut met={menu.met} content={content.met} />
        <SectionFade from="var(--chut-red-deep)" to="var(--chut-brown)" />
        <Signature items={signature} content={content.signature} />
        <SectionFade from="var(--chut-brown)" to="var(--chut-brown-deep)" />
        <KhachNoiChut />
        {/* 2. Thương hiệu */}
        <Story content={content.story} />
        <TvcSection />
        {/* 3. Trải nghiệm tại quán */}
        <SectionFade from="var(--chut-brown-deep)" to="var(--chut-red-deep)" />
        <ChutVui />
        <NgoiChut content={content.ngoiChut} />
        {/* 4. Giữ chân + chốt đơn */}
        <Loyalty content={content.loyalty} />
        <SectionFade from="var(--chut-cream)" to="var(--chut-red-deep)" />
        <OrderCta content={content.cta} />
        <SectionFade from="var(--chut-red-deep)" to="var(--chut-brown-deep)" />
      </main>
      <Footer />
      <CartDrawer />
      <MobileCartBar />
      <MobileActionBar />
      <MascotBuddy />
      <ChatBubble />
      <PromoPopup />
      <PrivacyDialog />
      <SoundManager />
      <BgMusic />
    </>
  );
}
