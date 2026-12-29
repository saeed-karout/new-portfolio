import { useReveal } from '../hooks/useReveal'
import { faq } from '../data/profile'
import styles from './Faq.module.css'

export default function Faq() {
  const ref = useReveal()

  return (
    <section id="faq" className="section">
      <div ref={ref} className="container reveal">
        <div className="section-head">
          <h2 className="section-title">Common questions</h2>
        </div>
        <dl className={styles.list}>
          {faq.map(({ q, a }) => (
            <div key={q} className={styles.item}>
              <dt>{q}</dt>
              <dd>{a}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
