import type { MetadataRoute } from "next";
import { SITE_NAME } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SAJIWA - Curated for Perfection",
    short_name: SITE_NAME,
    description: "Curated building materials showroom in BSB City, Semarang.",
    start_url: "/",
    display: "browser",
    background_color: "#f4eee6",
    theme_color: "#f4eee6",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
