import { setLanguage, useLanguage } from '../hooks/useLanguage'
import { useTheme } from '../hooks/useTheme'
import { LANGUAGES } from '../i18n'
import { IconButton } from './Button'
import styles from './Header.module.scss'

const Logo = () => (
  <svg viewBox="0 0 19 24" aria-hidden>
    {[0, 5, 10, 15, 20].map((y) => (
      <rect key={y} y={y} width="4" height="4" />
    ))}
    <rect x="5" y="20" width="4" height="4" />
    <rect x="10" y="20" width="4" height="4" />
    <rect x="15" y="20" width="4" height="4" className={styles.goal} />
  </svg>
)

export function Header(props: { onArchive: () => void; onHelp: () => void }) {
  const { language, text } = useLanguage()
  const { theme, toggle } = useTheme()
  return (
    <header className={styles.header}>
      <div className={styles.brands}>
        <a className={styles.author} href={text.homeUrl} aria-label={text.home}>
          <span>&lt;</span>JYN<span>/&gt;</span>
        </a>
        <p className={styles.logo}>
          <Logo />
          <span>Logiclet</span>
        </p>
      </div>
      <div className={styles.tools}>
        <IconButton icon="calendar" label={text.archive.open} onClick={props.onArchive} />
        <IconButton icon="help" label={text.help.open} onClick={props.onHelp} />
        <div className={styles.languages} role="group" aria-label={text.language}>
          {LANGUAGES.map((code) => (
            <button
              key={code}
              type="button"
              lang={code}
              aria-pressed={code === language}
              onClick={() => setLanguage(code)}
            >
              {code.toUpperCase()}
            </button>
          ))}
        </div>
        <IconButton
          icon={theme === 'dark' ? 'sun' : 'moon'}
          label={theme === 'dark' ? text.toLight : text.toDark}
          onClick={(event) => toggle(event.currentTarget)}
        />
      </div>
    </header>
  )
}
