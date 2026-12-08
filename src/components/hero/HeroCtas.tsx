"use client";
import { scrollToId } from "@/components/providers/SmoothScroll";
import { cart } from "@/components/cart/store";

export default function HeroCtas() {
  return (
    <div className="hero-rise flex flex-wrap justify-center gap-3 lg:mt-5 lg:justify-start" style={{ animationDelay: "620ms" }}>
      <a
        href="#menu"
        className="btn btn-red"
        onClick={(e) => {
          e.preventDefault();
          scrollToId("menu");
        }}
      >
        Menu Chút Nè!
      </a>
      <button type="button" className="btn btn-ghost" onClick={() => cart.open()}>
        Đặt chè
      </button>
    </div>
  );
}
