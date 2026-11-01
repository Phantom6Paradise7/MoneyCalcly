import { OG_ALT, OG_SIZE, renderOgImage } from "@/components/seo/OgImage";

// Default social card for every page without its own image.
export const alt = OG_ALT;
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return renderOgImage({
    title: "Free money calculators",
    description: "Loan payments, interest and payoff schedules, with plain-English guides.",
  });
}
