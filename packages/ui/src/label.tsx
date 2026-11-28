import * as LabelPrimitive from '@radix-ui/react-label'
import { cn } from './cn'
import { cva, type VariantProps } from 'class-variance-authority'

const labelVariants = cva([
  'text-sm leading-none font-medium',
  'peer-disabled:cursor-not-allowed peer-disabled:opacity-70'
])

type LabelProps = React.ComponentProps<typeof LabelPrimitive.Root> &
  VariantProps<typeof labelVariants>

const Label = (props: LabelProps) => {
  const { className, ...rest } = props

  return <LabelPrimitive.Root className={cn(labelVariants(), className)} {...rest} />
}

export { Label, labelVariants }
