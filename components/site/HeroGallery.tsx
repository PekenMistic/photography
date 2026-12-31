"use client"

import { useReducedMotion } from "framer-motion"
import { ThreeDMarquee, type MarqueeImage } from "@/components/ui/3d-marquee"
import SmartImage from "@/components/SmartImage"
import { thumbnailUrl } from "@/lib/images"
import { cn } from "@/lib/utils"

/**
 * Di desktop menampilkan dinding foto 3D; di ponsel atau saat pengguna memilih
 * "kurangi gerakan", berganti ke grid foto statis.
 */
export default function HeroGallery({ images }: { images: MarqueeImage[] }) {
  const reduceMotion = useReducedMotion()

  if (images.length === 0) {
    return (
      <div className="flex aspect-[4/5] items-center justify-center rounded-3xl border border-border bg-muted text-sm text-muted-foreground">
        Foto portofolio akan tampil di sini.
      </div>
    )
  }

  const previewImages = images.slice(0, 4)

  return (
    <div>
      <div className={cn("hidden lg:block", reduceMotion && "lg:hidden")}>
        <ThreeDMarquee images={images} />
      </div>

      <div
        className={cn(
          "grid grid-cols-2 gap-3 lg:hidden",
          reduceMotion && "lg:grid",
        )}
      >
        {previewImages.map((image, index) => (
          <div
            key={`${image.src}-${index}`}
            className={cn(
              "relative overflow-hidden rounded-2xl border border-border bg-muted",
              index === 0 && previewImages.length > 2 ? "col-span-2 aspect-[16/10]" : "aspect-[4/5]",
            )}
          >
            <SmartImage
              src={thumbnailUrl(image.src, 900)}
              alt={image.alt}
              fill
              width={900}
              height={1125}
              priority={index === 0}
              sizes="(min-width: 640px) 45vw, 50vw"
              className="object-cover"
            />
          </div>
        ))}
      </div>
    </div>
  )
}
