import type { VariantProps } from 'class-variance-authority'

import * as ToggleGroupPrimitive from '@radix-ui/react-toggle-group'
import { cn } from './cn'
import { createContext, use, useMemo } from 'react'

import { toggleVariants } from './toggle'

const ToggleGroupContext = createContext<VariantProps<typeof toggleVariants>>({
  size: 'default',
  variant: 'default'
})
ToggleGroupContext.displayName = 'ToggleGroupContext'

type ToggleGroupProps = React.ComponentProps<typeof ToggleGroupPrimitive.Root> &
  VariantProps<typeof toggleVariants>

const ToggleGroup = (props: ToggleGroupProps) => {
  const { className, variant, size, children, ...rest } = props

  const context_value = useMemo<VariantProps<typeof toggleVariants>>(
    () => ({ variant, size }),
    [size, variant]
  )

  return (
    <ToggleGroupPrimitive.Root
      className={cn('flex items-center justify-center gap-1', className)}
      {...rest}
    >
      <ToggleGroupContext value={context_value}>{children}</ToggleGroupContext>
    </ToggleGroupPrimitive.Root>
  )
}

type ToggleGroupItemProps = React.ComponentProps<typeof ToggleGroupPrimitive.Item> &
  VariantProps<typeof toggleVariants>

const ToggleGroupItem = (props: ToggleGroupItemProps) => {
  const { className, children, variant, size, ...rest } = props

  const context = use(ToggleGroupContext)

  return (
    <ToggleGroupPrimitive.Item
      className={cn(
        toggleVariants({
          variant: context.variant ?? variant,
          size: context.size ?? size
        }),
        className
      )}
      {...rest}
    >
      {children}
    </ToggleGroupPrimitive.Item>
  )
}

export { ToggleGroup, ToggleGroupItem }
