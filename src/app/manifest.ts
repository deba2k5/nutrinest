import type { MetadataRoute } from "next";
import { STORE } from "@/config/store";
import { SEO_DESCRIPTION } from "@/lib/seo";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${STORE.name}: genuine Nutrilite supplements`,
    short_name: STORE.name,
    description: SEO_DESCRIPTION,
    start_url: "/",
    display: "standalone",
    background_color: "#fffcf5",
    theme_color: "#1e4d2b",
    lang: "en-IN",
    categories: ["shopping", "health", "food"],
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
