import { cn } from './cn'
import { CheckIcon, CopyIcon } from 'lucide-react'
import mergeRefs from 'merge-refs'
import { createElement, useEffect, useRef, useState } from 'react'

import { Button, type ButtonProps } from './button'
import { ScrollArea, ScrollBar } from './scroll-area'
import { getIconByLanguage } from './utils/get-icon-by-language'

type CodeBlockProps = {
  'data-lang'?: string
  figureClassName?: string
} & React.ComponentProps<'pre'>

const renderLanguageIcon = (language: string) => {
  return createElement(getIconByLanguage(language), { className: 'size-3.5' })
}

const CodeBlock = (props: CodeBlockProps) => {
  const {
    children,
    className,
    title,
    'data-lang': lang = '',
    figureClassName,
    ref,
    ...rest
  } = props

  const textInputRef = useRef<HTMLPreElement>(null)

  const onCopy = () => {
    void navigator.clipboard.writeText(textInputRef.current?.textContent ?? '')
  }

  return (
    <figure
      className={cn(
        'not-prose bg-bg-editor group shadow-feature-card relative my-6 overflow-hidden rounded-lg border border-[var(--border-subtle)] text-sm',
        figureClassName
      )}
    >
      {title ? (
        <div className='flex min-h-8 flex-row items-center gap-2 border-b border-[var(--border-faint)] bg-[var(--yu-bg-titlebar)] px-4 py-1.5'>
          <div className='text-muted-foreground'>{renderLanguageIcon(lang)}</div>
          <figcaption className='text-muted-foreground flex-1 truncate font-mono text-xs'>
            {title}
          </figcaption>
          <CopyButton className='-me-2' onCopy={onCopy} />
        </div>
      ) : (
        <CopyButton className='absolute top-2 right-2 z-10' onCopy={onCopy} />
      )}

      <ScrollArea>
        <pre
          ref={mergeRefs(textInputRef, ref)}
          className={cn(
            'p-4 font-mono text-[13px] leading-relaxed text-[var(--syntax-fg)]',
            className
          )}
          {...rest}
        >
          {children}
        </pre>
        <ScrollBar orientation='horizontal' />
      </ScrollArea>
    </figure>
  )
}

type CopyButtonProps = {
  onCopy: () => void
} & ButtonProps

const CopyButton = (props: CopyButtonProps) => {
  const { onCopy, className, ...rest } = props
  const [isCopied, setIsCopied] = useState(false)

  useEffect(() => {
    const copyResetTimeoutId = setTimeout(() => setIsCopied(false), 2000)

    return () => clearTimeout(copyResetTimeoutId)
  }, [isCopied])

  return (
    <Button
      variant='ghost'
      size='icon'
      onClick={() => {
        onCopy()
        setIsCopied(true)
      }}
      className={cn(
        'size-7.5 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100',
        className
      )}
      aria-label='Copy code to clipboard'
      {...rest}
    >
      {isCopied ? <CheckIcon className='size-3.5' /> : <CopyIcon className='size-3.5' />}
    </Button>
  )
}

export { CodeBlock }
