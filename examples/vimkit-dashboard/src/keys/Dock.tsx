import { useVim } from '@website_psychiatrist/vimkit-react'

/** The which-key panel: the keys live in the current mode. It never takes a click. */
export function Dock() {
  const { rows } = useVim()
  return (
    <div className='pointer-events-none fixed start-3 bottom-10 z-40 rounded-md border bg-background/80 p-2 font-mono text-xs backdrop-blur md:start-[17rem]'>
      <dl className='grid grid-cols-[auto_1fr] gap-x-3'>
        {rows.map((row) => (
          <div key={row.triggers.join()} className='contents'>
            <dt className='font-semibold'>{row.triggers.join(' / ')}</dt>
            <dd className='text-muted-foreground'>{row.help}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
