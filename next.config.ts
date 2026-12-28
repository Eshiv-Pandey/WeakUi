import type { NextConfig } from "next";
import { readdirSync } from "node:fs";
import path from "node:path";
import { COMPONENT_RENAMES } from "./src/lib/component-aliases";

// Keep downloadable source traces scoped to public library files.
const downloadableSource = ["./src/components/ui/**/*", "./src/lib/avatar/**/*", "./src/lib/utils.ts", "./src/styles/**/*", "./public/portfolio/**/*", "./public/art/footer/**/*", "./public/art/sections/**/*", "./public/art/templates/**/*", "./public/fonts/**/*", "./public/audio/weakui/**/*", "./public/photos/keepsakes/**/*", "./LICENSE", "./docs/THIRD_PARTY_NOTICES.md"];
// Turbopack can conservatively trace the project around dynamic fs paths.
// Enumerate only shallow directory entries at config time, then exclude exact
// non-public paths. Runtime chunks and installed packages remain untouched.
const traceScopes: Record<string, readonly string[]> = {
  "": ["node_modules", ".next", "src", "docs", "public", "LICENSE", "package.json"],
  src: ["components", "lib", "styles"],
  "src/components": ["ui"],
  docs: ["THIRD_PARTY_NOTICES.md"],
  "src/lib": ["avatar", "utils.ts"],
  public: ["fonts", "audio", "photos", "portfolio", "art"],
  "public/art": ["footer", "sections", "templates"],
  "public/photos": ["keepsakes"],
};
const nonPublicSources = Object.entries(traceScopes).flatMap(([folder, retained]) =>
  readdirSync(path.join(__dirname, folder)).filter((name) => !retained.includes(name)).flatMap((name) => {
    const segment = name.replace(/[[\]{}()!+@]/g, (character) => `[${character}]`);
    const target = `./${folder ? `${folder}/` : ""}${segment}`;
    return [target, `${target}/**/*`];
  }),
);
const privateFiles = ["./AGENTS.md", "./USER_INSTRUCTIONS.md", "./CONTRIBUTION_RULES.md", "./.env*", "./.git/**/*", "./out/**/*", "./references/**/*", "./*.tsbuildinfo", "./next-env.d.ts", ...nonPublicSources];

function contentSecurityPolicy(embeddable: boolean) {
  const development = process.env.NODE_ENV === "development";
  const configuredHost = URL.parse(process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com");
  const analyticsOrigin = configuredHost?.protocol === "https:" ? configuredHost.origin : "";
  return [
    "default-src 'self'", "base-uri 'none'", "object-src 'none'", "form-action 'self'",
    embeddable ? "frame-ancestors 'self' https:" : "frame-ancestors 'self'",
    // Static Next pages include inline hydration scripts and live CSS variables.
    `script-src 'self' 'unsafe-inline'${development ? " 'unsafe-eval'" : ""}`,
    "script-src-attr 'none'", "style-src 'self' 'unsafe-inline'", "font-src 'self' data:",
    "img-src 'self' data: blob: https:", "media-src 'self' blob: data: https:", "worker-src 'self' blob:",
    `connect-src 'self' blob: data: https://github-contributions-api.jogruber.de ${analyticsOrigin}${development ? " ws: wss:" : ""}`,
    "frame-src 'self' blob:",
  ].join("; ");
}

const config: NextConfig = {
  // The repository maintains its own instructions in AGENTS.md.
  agentRules: false,
  // Optional recovery for interrupted local Webpack caches without deleting files.
  ...(process.env.WEAKUI_UNCACHED_BUILD === "1" ? { webpack: (webpackConfig: Record<string, unknown>) => { webpackConfig.cache = false; return webpackConfig; } } : {}),
  experimental: {
    agentUpgrade: "security",
    // Opt into fewer build workers on memory-constrained development machines.
    ...(process.env.WEAKUI_BUILD_WORKERS ? { cpus: Math.max(1, Number(process.env.WEAKUI_BUILD_WORKERS) || 2) } : {}),
  },
  poweredByHeader: false,
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(self), microphone=(self), geolocation=(), payment=(), usb=()" },
        { key: "Content-Security-Policy", value: contentSecurityPolicy(false) },
        ...(process.env.VERCEL_ENV === "preview" ? [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] : []),
      ],
    },
    {
      source: "/preview/blocks/:path*",
      headers: [
        { key: "Content-Security-Policy", value: contentSecurityPolicy(true) },
        { key: "X-Robots-Tag", value: "noindex, nofollow" },
      ],
    },
  ],
  // Production checks application/public API types; npm run typecheck also checks tests and stories.
  typescript: { tsconfigPath: process.env.NODE_ENV === "production" ? "tools/tsconfig.build.json" : "tsconfig.json" },
  redirects: async () => [
    { source: "/audio/orangeui/:path*", destination: "/audio/weakui/:path*", permanent: true },
    ...["0.1.0", "0.1.1", "0.1.2"].map(version => ({ source: `/downloads/orangeui-stickers-${version}.tgz`, destination: "/downloads/weakui-stickers-0.1.2.tgz", permanent: true })),
    ...COMPONENT_RENAMES.map(({ previous, slug }) => ({ source: `/components/${previous}`, destination: `/components/${slug}`, permanent: true })),
    { source: "/components/accordion", destination: "/blocks/accordion-faq", permanent: true },
    { source: "/blocks/auth", destination: "/blocks/category/auth", permanent: true },
    { source: "/blocks/category/header", destination: "/blocks/category/navbar", permanent: true },
    { source: "/components/neon-sign-404", destination: "/blocks/neon-sign-404", permanent: true },
    { source: "/components/chai-break-404", destination: "/blocks/chai-break-404", permanent: true },
    { source: "/components/pavilion-footer", destination: "/blocks/pavilion-footer", permanent: true },
    { source: "/components/live-orb", destination: "/components/emberling", permanent: true },
    { source: "/components/shader-canvas", destination: "/components/grain-gradient", permanent: true },
    { source: "/components/livery-editor", destination: "/components/open-wheel-car", permanent: true },
    { source: "/components/helmet-editor", destination: "/components/helmet", permanent: true },
  ],
  outputFileTracingIncludes: { "/api/components/*": downloadableSource, "/api/blocks/*": downloadableSource, "/r/*": downloadableSource },
  outputFileTracingExcludes: { "/api/components/*": privateFiles, "/api/blocks/*": privateFiles, "/r/*": privateFiles },
};
export default config;
