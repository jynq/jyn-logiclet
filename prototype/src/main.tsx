import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { GameProvider } from './game'
import { Switcher, VARIANTS, type Variant } from './Switcher'
import { VariantA } from './VariantA'
import { VariantB } from './VariantB'
import { VariantC } from './VariantC'
import './style.scss'

const VIEWS = { A: VariantA, B: VariantB, C: VariantC }

function Prototype() {
  const [variant, setVariant] = useState<Variant>(() => {
    const asked = new URLSearchParams(location.search).get('variant')?.toUpperCase() as Variant
    return VARIANTS.includes(asked) ? asked : 'A'
  })
  useEffect(() => {
    try {
      history.replaceState(null, '', `?variant=${variant}`)
    } catch {}
  }, [variant])
  const View = VIEWS[variant]
  return (
    <>
      <View />
      <Switcher variant={variant} onChange={setVariant} />
    </>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GameProvider>
      <Prototype />
    </GameProvider>
  </StrictMode>,
)
