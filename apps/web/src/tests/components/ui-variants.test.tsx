import { Badge, Button, Link, buttonVariants } from '@isyuricunha/ui/server'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

describe('local YuTheme primitives', () => {
  it('keeps the default button color and size when variants are omitted', () => {
    expect(buttonVariants({ variant: undefined, size: undefined }).split(' ')).toEqual(
      expect.arrayContaining(['inline-flex', 'bg-action-primary', 'text-text-inverse', 'h-9'])
    )
  })

  it('keeps the explicit button variant, size, and extra classes', () => {
    expect(
      buttonVariants({ variant: 'destructive', size: 'icon', className: 'w-full' }).split(' ')
    ).toEqual(expect.arrayContaining(['bg-status-danger', 'size-9', 'w-full']))
  })

  it('disables the pending button even when disabled is false', () => {
    render(
      <Button isPending disabled={false}>
        Save
      </Button>
    )

    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled()
  })

  it('keeps badge variants and supports an external link opening in a new tab', () => {
    render(
      <>
        <Badge variant='success'>Available</Badge>
        <Link href='https://example.com' variant='muted'>
          Read more
        </Link>
      </>
    )

    expect(screen.getByText('Available')).toHaveClass('bg-status-success-soft')
    const link = screen.getByRole('link', { name: 'Read more' })
    expect(link).toHaveClass('text-muted-foreground')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })
})
