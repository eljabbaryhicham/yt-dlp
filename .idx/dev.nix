{ pkgs, ... }:
{
  # Which nixpkgs channel to use.
  channel = "stable-23.11"; # Or "unstable"
  # Use https://search.nixos.org/packages to find packages.
  packages = [
    pkgs.nodejs_20
    pkgs.ffmpeg
  ];
  # Sets environment variables in the workspace.
  env = {};
  # Services to make available in the workspace.
  services = {};
  # Docker images to make available in the workspace.
  dockerImages = {};
}
