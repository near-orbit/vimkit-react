# The example's dev stack: `devenv up -d` here (or `just preview` at the repo root),
# stop with `devenv processes down`. There is no backend and no database: the data is fake
# and lives in the frontend.
{ pkgs, config, ... }:

{
  packages = with pkgs; [ nodejs_24 pnpm ];

  processes.web = {
    exec = "exec pnpm exec vite --port ${toString config.processes.web.ports.http.value} --strictPort";
    ports.http.allocate = 18740;
    ready = {
      http.get = {
        port = config.processes.web.ports.http.value;
        path = "/";
      };
      period = 1;
      failure_threshold = 120;
    };
  };

  env.VIMKIT_DASHBOARD_PORT = toString config.processes.web.ports.http.value;
  enterShell = ''
    echo "vimkit-dashboard: http://localhost:$VIMKIT_DASHBOARD_PORT"
  '';
}
