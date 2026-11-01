import { SITE_NAME } from "@/lib/site";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">{SITE_NAME}</h1>
      <p className="mt-3 text-zinc-600">Free money calculators. Coming soon.</p>
    </main>
  );
}
