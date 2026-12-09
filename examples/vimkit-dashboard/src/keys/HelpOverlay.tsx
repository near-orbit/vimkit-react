import { helpSections, useVim } from '@website_psychiatrist/vimkit-react'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'

interface HelpOverlayProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** Every live key of this page, grouped by the keymap's sections. */
export function HelpOverlay({ open, onOpenChange }: HelpOverlayProps) {
  const { keymap, view, vim } = useVim()
  const sections = helpSections(keymap, { view, vim })
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Keys</SheetTitle>
          <SheetDescription>What each key does on this page.</SheetDescription>
        </SheetHeader>
        <div className='space-y-4 overflow-y-auto px-4 font-mono text-sm'>
          {sections.map((section) => (
            <section key={section.title}>
              <h3 className='mb-1 font-semibold'>{section.title}</h3>
              <dl className='grid grid-cols-[8rem_1fr] gap-y-1'>
                {section.rows.map((row) => (
                  <div
                    key={row.triggers.join() + row.help}
                    className='contents'
                  >
                    <dt>{row.triggers.join(' / ')}</dt>
                    <dd className='text-muted-foreground'>{row.help}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  )
}
