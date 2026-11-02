import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { MARK_PATHS } from "@/components/layout/Logo";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const OG_SIZE = { width: 1200, height: 630 };

const ACCENT = "#0f766e";

// Satori needs real font files to render weights; Inter matches the site font. Read once at
// module load (as in the Next.js docs) so the image routes stay static.
const fonts = await Promise.all(
  ([400, 600, 800] as const).map(async (weight) => ({
    name: "Inter",
    weight,
    style: "normal" as const,
    data: await readFile(join(process.cwd(), `assets/fonts/Inter-${weight}.woff`)),
  })),
);

/** Shared 1200×630 social card. Satori only supports inline styles and flexbox. */
export function renderOgImage({
  title,
  description,
  eyebrow,
}: {
  title: string;
  description: string;
  eyebrow?: string;
}) {
  const host = new URL(SITE_URL).host;
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "72px 80px",
        background: "linear-gradient(135deg, #f0fdfa 0%, #ffffff 55%, #ccfbf1 100%)",
        color: "#18181b",
        fontFamily: "Inter",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <svg width="64" height="64" viewBox="0 0 32 32">
          <rect width="32" height="32" rx="7" fill={ACCENT} />
          <path d={MARK_PATHS.bar} stroke="#fff" strokeWidth="2.75" strokeLinecap="round" />
          <path
            d={MARK_PATHS.s}
            fill="none"
            stroke="#fff"
            strokeWidth="3.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <div style={{ display: "flex", gap: 10, fontSize: 36 }}>
          <span style={{ color: ACCENT, fontWeight: 800 }}>ClearMoney</span>
          <span style={{ color: "#52525b", fontWeight: 400 }}>Calcs</span>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        {eyebrow && (
          <div
            style={{
              display: "flex",
              alignSelf: "flex-start",
              padding: "8px 18px",
              borderRadius: 999,
              background: "#ffffff",
              border: `2px solid ${ACCENT}33`,
              color: ACCENT,
              fontSize: 26,
              fontWeight: 600,
            }}
          >
            {eyebrow}
          </div>
        )}
        <div style={{ display: "flex", fontSize: 76, fontWeight: 800, letterSpacing: -2 }}>
          {title}
        </div>
        <div style={{ display: "flex", fontSize: 32, lineHeight: 1.4, color: "#52525b" }}>
          {description}
        </div>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: 26,
          color: "#71717a",
        }}
      >
        <span>Free · No sign-up · Private</span>
        <span style={{ color: ACCENT, fontWeight: 600 }}>{host}</span>
      </div>
    </div>,
    { ...OG_SIZE, fonts },
  );
}

export const OG_ALT = `${SITE_NAME}: free money calculators`;
