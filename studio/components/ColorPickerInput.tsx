import {useCallback} from 'react'
import {set, unset, type StringInputProps} from 'sanity'
import {Button, Flex, Text, TextInput} from '@sanity/ui'

const HEX = /^#[0-9a-f]{6}$/i

/**
 * A colour field: the browser's own colour picker (full palette, plus the
 * eyedropper for picking a colour from anywhere on screen) next to the hex code.
 * Empty means "automatic", so the website keeps choosing the colour itself.
 */
export function ColorPickerInput(props: StringInputProps) {
  const {value, onChange, readOnly} = props
  const isValid = typeof value === 'string' && HEX.test(value)

  const update = useCallback(
    (next: string) => onChange(next ? set(next.toLowerCase()) : unset()),
    [onChange],
  )

  return (
    <Flex align="center" gap={3} wrap="wrap">
      <input
        type="color"
        aria-label="Pick a colour"
        value={isValid ? (value as string) : '#000000'}
        disabled={readOnly}
        onChange={(event) => update(event.currentTarget.value)}
        style={{
          width: 64,
          height: 38,
          padding: 2,
          border: '1px solid rgba(128,128,128,0.5)',
          borderRadius: 4,
          background: 'transparent',
          cursor: readOnly ? 'default' : 'pointer',
        }}
      />
      <div style={{width: 140}}>
        <TextInput
          value={value || ''}
          placeholder="#4c1f63"
          readOnly={readOnly}
          onChange={(event) => update(event.currentTarget.value.trim())}
        />
      </div>
      {value ? (
        <Button mode="ghost" text="Back to automatic" disabled={readOnly} onClick={() => onChange(unset())} />
      ) : (
        <Text size={1} muted>
          Automatic. Click the colour box to choose one.
        </Text>
      )}
    </Flex>
  )
}
