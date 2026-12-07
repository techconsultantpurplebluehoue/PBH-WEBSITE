import {useEffect, useRef} from 'react'
import type {ObjectInputProps} from 'sanity'
import {usePaneRouter} from 'sanity/structure'

/** Menu entries that open Site Settings use the id `settings-<tab name>`. */
export const SETTINGS_PANE_PREFIX = 'settings-'

/**
 * Site Settings is one large document with a tab per website page. When it is
 * opened from a page folder in the menu, jump straight to that page's tab so the
 * editor only sees the fields for the page they picked.
 *
 * If anything here does not apply, the form simply opens as it always did.
 */
export function SettingsGroupInput(props: ObjectInputProps) {
  const {groups, onFieldGroupSelect, renderDefault} = props
  const {routerPanesState} = usePaneRouter()

  const paneIds = (routerPanesState || [])
    .flat()
    .map((pane) => pane?.id || '')
    .filter((id) => id.startsWith(SETTINGS_PANE_PREFIX))
  const wanted = paneIds.length > 0 ? paneIds[paneIds.length - 1].slice(SETTINGS_PANE_PREFIX.length) : null

  const applied = useRef<string | null>(null)
  const groupExists = Boolean(wanted && groups?.some((group) => group.name === wanted))

  useEffect(() => {
    if (!wanted || !groupExists || applied.current === wanted) return
    applied.current = wanted
    onFieldGroupSelect(wanted)
  }, [wanted, groupExists, onFieldGroupSelect])

  return renderDefault(props)
}
