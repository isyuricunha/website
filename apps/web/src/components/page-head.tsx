type PageHeadProps = {
  kicker?: string
  title: string
  description?: string
}

const PageHead = ({ kicker, title, description }: PageHeadProps) => {
  return (
    <header className='bx-page-head'>
      {kicker ? <span className='bx-kicker'>({kicker})</span> : null}
      <h1 className='bx-page-title'>{title}</h1>
      {description ? <p className='bx-page-desc'>{description}</p> : null}
    </header>
  )
}

export default PageHead
