import type { MetadataRoute } from "next";
import { getBranding } from "@/shell/branding/server";

// What a phone reads to install the dashboard like an app: its name, colours and icon. Open to everyone (a phone asks for it without signing in).
export const dynamic = "force-dynamic";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const { name } = await getBranding();
  return {
    name,
    short_name: name.length > 12 ? name.slice(0, 12).trim() : name,
    description: "Your business dashboard.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#0f1419",
    theme_color: "#0f1419",
    icons: [
      { src: "/pwa-icon?s=192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/pwa-icon?s=512", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/pwa-icon?s=512&m=1", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
