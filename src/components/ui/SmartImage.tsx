import Image from "next/image";
import { cn } from "@/lib/utils";
import { LogoMark } from "./Logo";

type Props = { src?: string | null; alt: string; className?: string; sizes?: string; priority?: boolean; fill?: boolean; width?: number; height?: number };

/** next/image with responsive sizes, lazy loading and a branded placeholder when no image is set. */
export function SmartImage({ src, alt, className, sizes = "(max-width: 768px) 100vw, 50vw", priority, fill = true, width, height }: Props) {
  if (!src) {
    return (
      <div className={cn("flex items-center justify-center bg-gradient-to-br from-ink-800 to-ink-950", fill && "absolute inset-0", className)} role="img" aria-label={alt}>
        <LogoMark className="h-14 w-14 opacity-40" />
      </div>
    );
  }
  const unoptimized = src.endsWith(".svg");
  if (fill) {
    return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={cn("object-cover", className)} unoptimized={unoptimized} />;
  }
  return <Image src={src} alt={alt} width={width || 800} height={height || 600} sizes={sizes} priority={priority} className={className} unoptimized={unoptimized} />;
}
