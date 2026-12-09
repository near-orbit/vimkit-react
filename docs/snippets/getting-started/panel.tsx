import { useVim } from '@website_psychiatrist/vimkit-react';

/** Put it anywhere inside <VimKeys>. */
export function Panel() {
  const { label, rows } = useVim();
  return (
    <aside>
      <strong>{label}</strong>
      <ul>
        {rows.map((row) => (
          <li key={row.keys}>
            {row.keys}: {row.help}
          </li>
        ))}
      </ul>
    </aside>
  );
}
