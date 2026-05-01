import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-[#070e0d] text-white">
      <h1 className="font-heading text-5xl font-extrabold mb-4 text-teal-400">404</h1>
      <h2 className="text-2xl font-bold mb-2">Page Not Found</h2>
      <p className="text-teal-200/80 mb-6">Sorry, the page you are looking for does not exist.</p>
      <Link href="/" className="bg-teal-400 text-[#050e0c] px-6 py-2 rounded-full font-heading font-bold text-sm no-underline hover:shadow-lg transition">Go Home</Link>
    </main>
  );
}
