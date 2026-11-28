import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const routes = [
    { path: "", priority: 1.0, freq: "weekly" as const },
    { path: "/study-material", priority: 0.9, freq: "weekly" as const },
    { path: "/study-material/pyq", priority: 0.8, freq: "monthly" as const },
    { path: "/study-material/repeated", priority: 0.8, freq: "monthly" as const },
    { path: "/study-material/important", priority: 0.8, freq: "monthly" as const },
    { path: "/study-material/guide", priority: 0.8, freq: "monthly" as const },
    { path: "/free-resources", priority: 0.8, freq: "weekly" as const },
    { path: "/about", priority: 0.7, freq: "monthly" as const },
    { path: "/contact", priority: 0.7, freq: "monthly" as const },
    { path: "/login", priority: 0.5, freq: "monthly" as const },
    { path: "/privacy", priority: 0.3, freq: "yearly" as const },
    { path: "/terms", priority: 0.3, freq: "yearly" as const },
    { path: "/refunds", priority: 0.3, freq: "yearly" as const },
  ];

  return routes.map((r) => ({
    url: `${origin}${r.path}`,
    lastModified: new Date(),
    changeFrequency: r.freq,
    priority: r.priority,
  }));
}
