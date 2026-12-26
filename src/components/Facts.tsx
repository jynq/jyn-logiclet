import type { ReactNode } from 'react'
import styles from './Facts.module.scss'

export const Facts = ({ items }: { items: [string, ReactNode][] }) => (
  <dl className={styles.facts}>
    {items.map(([name, value]) => (
      <div key={name}>
        <dt>{name}</dt>
        <dd>{value}</dd>
      </div>
    ))}
  </dl>
)
