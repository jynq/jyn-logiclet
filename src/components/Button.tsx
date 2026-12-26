import type { ComponentProps, MouseEvent } from 'react'
import { Icon, type IconName } from './Icon'
import styles from './Button.module.scss'

type ButtonProps = ComponentProps<'button'> & { icon?: IconName; primary?: boolean }

export const Button = ({ icon, primary, children, ...rest }: ButtonProps) => (
  <button type="button" className={primary ? styles.primary : styles.button} {...rest}>
    {icon && <Icon name={icon} size={18} />}
    {children}
  </button>
)

type IconButtonProps = {
  icon: IconName
  label: string
  disabled?: boolean
  onClick: (event: MouseEvent<HTMLButtonElement>) => void
}

export const IconButton = ({ icon, label, ...rest }: IconButtonProps) => (
  <button type="button" className={styles.icon} aria-label={label} title={label} {...rest}>
    <Icon name={icon} />
  </button>
)
