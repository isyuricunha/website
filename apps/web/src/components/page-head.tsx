import { cn } from '@isyuricunha/utils'

type PageHeadProps = {
  kicker?: string
  title: string
  description?: string
  // Contained mode aligns the title with a centered 72rem body (pages whose
  // content sits in a container). The default spans the full width aligned
  // with full-width sections via the outer padding.
  contained?: boolean
}

const PageHead = ({ kicker, title, description, contained = false }: PageHeadProps) => {
  return (
    <header className='bx-page-head'>
      <div className={cn('bx-page-head-inner', contained && 'bx-page-head-inner-contained')}>
        {kicker ? <span className='bx-kicker'>({kicker})</span> : null}
        <h1 className='bx-page-title'>{title}</h1>
        {description ? <p className='bx-page-desc'>{description}</p> : null}
      </div>
    </header>
  )
}

export default PageHead
