import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "The Fire Wala OS",
    short_name: "Fire Wala",
    start_url: "/refilling",
    display: "standalone",
    background_color: "#004890",
    theme_color: "#004890",
    icons: [{ src: "/icon.png", sizes: "256x256", type: "image/png" }],
  };
}
