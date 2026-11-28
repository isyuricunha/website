import NextImage from 'next/image'
import { useState } from 'react'
import { cn } from './cn'

type BlurImageProps = {
  /** Extra classes for the rendered image element. */
  imageClassName?: string
  /** When false, the image renders without the pending blur and fade-in. */
  lazy?: boolean
} & React.ComponentProps<typeof NextImage>

// Render the image directly so Next.js `fill` uses the consumer's positioned parent.
const BlurImage = (props: BlurImageProps) => {
  const { alt, className, imageClassName, lazy = true, onLoad, onError, ...rest } = props
  const [pending, setPending] = useState(lazy)
  const [failed, setFailed] = useState(false)

  const handleLoad = (event: React.SyntheticEvent<HTMLImageElement>) => {
    setPending(false)
    onLoad?.(event)
  }

  const handleError = (event: React.SyntheticEvent<HTMLImageElement>) => {
    setFailed(true)
    onError?.(event)
  }

  return (
    <NextImage
      {...rest}
      alt={alt}
      className={cn(
        'yu-blur-image',
        lazy &&
          pending &&
          !failed &&
          'yu-blur-image--pending motion-reduce:opacity-100 motion-reduce:filter-none',
        failed && 'yu-blur-image--failed',
        className,
        imageClassName
      )}
      onError={handleError}
      onLoad={handleLoad}
    />
  )
}

export { BlurImage }
