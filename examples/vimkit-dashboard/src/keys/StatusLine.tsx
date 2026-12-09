import { useVim } from '@website_psychiatrist/vimkit-react'

/** The mode chip, a pending count and the confirm prompt, along the bottom edge. */
export function StatusLine() {
  const { label, state } = useVim()
  return (
    <div
      role='status'
      aria-label='Keys'
      className='fixed inset-x-0 bottom-0 z-40 flex h-7 items-center gap-3 border-t bg-background px-3 font-mono text-xs'
    >
      <span className='rounded bg-primary px-1.5 py-0.5 font-semibold text-primary-foreground'>
        {label}
      </span>
      {state.count > 0 && <span>{state.count}</span>}
      {state.pending && (
        <span className='text-destructive'>
          {state.pending.prompt} Enter to confirm, Esc to cancel
        </span>
      )}
    </div>
  )
}
