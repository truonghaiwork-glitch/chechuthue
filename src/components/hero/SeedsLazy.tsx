"use client";
import dynamic from "next/dynamic";

// Tách three.js ra chunk riêng, chỉ tải trên trình duyệt sau khi Hero đã hiển thị
const FloatingSeeds = dynamic(() => import("./FloatingSeeds"), { ssr: false });
export default FloatingSeeds;
