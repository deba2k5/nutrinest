import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-x grid min-h-[60vh] place-items-center pt-10 text-center">
      <div>
        <p className="font-display text-[7rem] leading-none text-turmeric-400">404</p>
        <h1 className="mt-2 text-4xl text-leaf-800">This page wandered off</h1>
        <p className="mt-3 text-muted">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/" className="btn btn-primary">Go home</Link>
          <Link href="/shop" className="btn btn-ghost">Shop all</Link>
        </div>
      </div>
    </div>
  );
}
