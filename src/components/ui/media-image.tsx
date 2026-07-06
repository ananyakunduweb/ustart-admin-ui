'use client';

import { cn } from '@/lib/utils';

type MediaImageProps = {
  alt: string;
  className?: string;
  src: string;
};

export function MediaImage({ alt, className, src }: MediaImageProps) {
  if (!src) {
    return (
      <div
        aria-label={alt}
        className={cn('bg-muted h-full w-full', className)}
        role="img"
      />
    );
  }

  // External URLs and blob previews are more reliable with a plain img tag here.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={cn('h-full w-full object-cover', className)} />;
}
