type PageTitleProps = {
  title: string
  description: string
}

const PageTitle = ({ title, description }: PageTitleProps) => (
  <div className='orbita-title'>
    <h1>{title}</h1>
    {description ? <p>{description}</p> : null}
  </div>
)

export default PageTitle
