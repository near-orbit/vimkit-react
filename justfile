# Start the example dashboard (devenv, no database) and open it; stop with `just preview-down`.
preview:
    pnpm build
    pnpm --dir examples/vimkit-dashboard install
    cd examples/vimkit-dashboard && devenv up -d && devenv processes wait
    xdg-open "$(cat examples/vimkit-dashboard/.devenv/state/url)"

preview-down:
    cd examples/vimkit-dashboard && devenv processes down
