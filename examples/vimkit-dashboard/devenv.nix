# The example's dev stack: `devenv up -d` here (or `just preview` at the repo root),
# stop with `devenv processes down`. There is no backend and no database: the data is fake
# and lives in the frontend.
{ pkgs, config, ... }:

let
  port = toString config.processes.web.ports.http.value;
in
{
  packages = with pkgs; [ nodejs_24 pnpm ];

  processes.web = {
    # The URL goes in a file so `just preview` opens whatever port was free.
    exec = ''
      echo "http://localhost:${port}" > "$DEVENV_STATE/url"
      exec pnpm exec vite --port ${port} --strictPort
    '';
    ports.http.allocate = 18779;
    ready = {
      http.get = {
        port = config.processes.web.ports.http.value;
        path = "/";
      };
      period = 1;
      failure_threshold = 120;
    };
  };
}
