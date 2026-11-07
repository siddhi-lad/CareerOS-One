
import Image from "next/image";
import Link from "next/link";

export function Brand({ href = "/dashboard" }: { href?: string }) {
  return (
    <Link
      href={href}
      className="flex items-center rounded-lg px-space-xs py-1"
    >
      <Image
        src="/careerOS-logo.png"
        alt="CareerOS One"
        width={160}
        height={160}
        priority
        className="h-10 w-10 object-contain"
      />
      <span className="ml-2 font-headline-sm text-headline-sm tracking-tight text-primary">
        CareerOS <span className="text-[#4F8055]">One</span>
      </span>
    </Link>
  );
}
