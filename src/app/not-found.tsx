import Link from "next/link";

export default function NotFound() {
  return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center">
      <div className="cel-card-pink rounded-2xl p-8">
        <h1 className="font-display italic text-5xl text-[#ff2a85] gta-subtitle-outline">
          404 • OFF THE MAP
        </h1>
        <p className="mt-3 text-sm text-[#cbb8c7]">
          This Vice City street doesn&apos;t exist. Head back to the main game
          zone.
        </p>
        <Link
          href="/"
          className="cel-btn-pink inline-block mt-6 px-6 py-2.5 rounded-lg text-sm font-bold"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
