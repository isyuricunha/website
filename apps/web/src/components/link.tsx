import { Link as LocalizedLink } from '@isyuricunha/i18n/routing'

type LinkProps = React.ComponentProps<'a'> & {
  /** Opt in only where speculative navigation has a measured benefit. */
  prefetch?: boolean | null
}

const Link = (props: LinkProps) => {
  const { href, children, prefetch = false, ...rest } = props

  if (!href) {
    throw new Error('Link must have an href')
  }

  if (href.startsWith('http')) {
    return (
      <a target='_blank' rel='noopener noreferrer' href={href} {...rest}>
        {children}
      </a>
    )
  }

  return (
    <LocalizedLink href={href} prefetch={prefetch} {...rest}>
      {children}
    </LocalizedLink>
  )
}

export default Link
