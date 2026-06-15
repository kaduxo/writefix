import Link from "next/link"
import Image from "next/image"

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`flex items-center gap-2 transition-opacity hover:opacity-80 ${className}`}>
      <Image
        src="/writefix.svg"
        alt="WriteFix"
        width={120}
        height={36}
        className="h-7 sm:h-8 w-auto max-w-[100px] sm:max-w-none"
        priority
      />
    </Link>
  )
}