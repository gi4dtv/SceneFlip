# SceneFlip

A Stash UI plugin that lets you flip individual scenes horizontally without modifying the original video files.

## Features

- **Per-scene preferences:** Each scene remembers its own flip setting.
- **Persistent settings:** Preferences are stored in Stash's plugin configuration.
- **Cross-browser support:** Settings are shared across browsers accessing the same Stash server.
- **Quick toggle:** Flip a scene between its normal and mirrored orientation.
- **Auto-hiding button:** The control disappears after two seconds of inactivity and reappears when you move the mouse.
- **Non-destructive:** Original video files are never modified.

## Installation

1. Install SceneFlip through your Stash plugin repository configuration.
2. Enable the plugin in Stash.
3. Open a scene in the Stash scene player.
4. Use the **Flip: OFF / Flip: ON** button in the upper-right corner of the player.

## Usage

- Click **Flip: OFF** to mirror the current scene.
- Click **Flip: ON** to restore its normal orientation.
- Each scene's preference is saved automatically.
- Switching scenes restores the saved orientation for that scene.

## Compatibility

Developed and tested with Stash 0.32.1 in Firefox-based LibreWolf and Microsoft Edge.

## License

AGPL-3.0. See [LICENSE](LICENSE).
