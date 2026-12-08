import { getContent, getMenu } from "@/lib/queries";
import Header from "@/components/ui/Header";
import SmoothScroll from "@/components/providers/SmoothScroll";
import Banner from "@/components/sections/Banner";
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
import MascotBuddy from "@/components/mascot/MascotBuddy";
import ChatBubble from "@/components/ui/ChatBubble";
import Splash from "@/components/ui/Splash";
import SoundManager from "@/components/ui/SoundManager";
import { HERO_ORDER } from "@/data/menu";
import { tie, tieAll } from "@/lib/typo";

// Làm mới dữ liệu menu/nội dung từ Supabase mỗi 60 giây
export const revalidate = 60;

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
        {/* 1. Món */}
        <Hero bowls={withPhoto} content={content.hero} />
        <Menu lines={menu.lines} products={menu.products} content={content.menu} />
        <MetChut met={menu.met} content={content.met} />
        <Signature items={signature} content={content.signature} />
        <KhachNoiChut />
        {/* 2. Thương hiệu */}
        <Story content={content.story} />
        <TvcSection />
        {/* 3. Trải nghiệm tại quán */}
        <ChutVui />
        <NgoiChut content={content.ngoiChut} />
        {/* 4. Giữ chân + chốt đơn */}
        <Loyalty content={content.loyalty} />
        <OrderCta content={content.cta} />
      </main>
      <Footer />
      <CartDrawer />
      <MascotBuddy />
      <ChatBubble />
      <SoundManager />
    </>
  );
}
