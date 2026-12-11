import { Fragment } from 'react'

type BrutalistMarqueeProps = {
  items: string[]
}

const BrutalistMarquee = ({ items }: BrutalistMarqueeProps) => {
  if (items.length === 0) return null

  // the track is duplicated so the -50% translate loops seamlessly
  const sequence = [...items, ...items]

  return (
    <div className='bx-marquee' aria-hidden='true'>
      <div className='bx-marquee-track'>
        {sequence.map((item, index) => (
          <Fragment key={`${item}-${index}`}>
            <span>{item}</span>
            <span className='bx-dia'>&#9670;</span>
          </Fragment>
        ))}
      </div>
    </div>
  )
}

export default BrutalistMarquee
