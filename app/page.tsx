import Link from "next/link";

export default function Home() {
  return (
    <main className="max-w-[560px] mx-auto px-6 py-24">
      <h1 className="text-2xl font-semibold">Zomato Lite</h1>
      <p className="mt-3 text-[#6B6862]">
        The app is alive. Visit{" "}
        <Link href="/restaurant/1" className="underline text-[#B45309]">
          /restaurant/1
        </Link>
      </p>
    </main>
  );
}
