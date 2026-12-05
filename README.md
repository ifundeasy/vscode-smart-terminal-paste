# Smart Terminal Paste

One paste key for the VS Code integrated terminal on Linux, macOS and Windows. It pastes text, and it pastes images too.

| Clipboard holds | What the paste key does in the terminal |
|---|---|
| Text | Normal terminal paste (bracketed paste) |
| No text, e.g. a screenshot | Sends the program's image-paste key, so the program pastes the image |

## Keys per OS

| VS Code window | Paste key | Image-paste key sent when the clipboard holds no text |
|---|---|---|
| Linux, local | Ctrl+V | Ctrl+V |
| macOS, local | Cmd+V | Ctrl+V |
| Windows, local | Ctrl+V | Alt+V |
| Any OS, remote window (Remote-SSH, WSL, dev container) | Ctrl+V (Cmd+V on macOS) | Ctrl+V |

The image-paste key follows where the program runs, because [Claude Code](https://code.claude.com/docs/en/interactive-mode) pastes images with Ctrl+V on Linux and macOS and with Alt+V on Windows (WSL accepts both). A remote window is assumed to run the program on Linux. To force one key, set `smartTerminalPaste.imagePasteKey` to `ctrl+v` or `alt+v` (default `auto`).

## Why

Some terminal programs bind **image paste** to a key of their own. One is [Claude Code](https://code.claude.com): its Ctrl+V on Linux reads only an image from the clipboard, so with text in the clipboard it inserts nothing. You end up with two keys, one for text (Ctrl+Shift+V, Cmd+V) and one for images.

This extension decides on the VS Code side, where the clipboard lives. Text goes in as a paste. Otherwise the image-paste key is forwarded so the program can paste the image.

## Install

Download the `.vsix` from [Releases](https://github.com/ifundeasy/vscode-smart-terminal-paste/releases), then run:

```sh
code --install-extension smart-terminal-paste-0.3.0.vsix
```

Then reload the window: Command Palette → **Developer: Reload Window**.

On first start the extension adds `smartTerminalPaste.paste` to `terminal.integrated.commandsToSkipShell` in your user settings. Without that entry the terminal consumes Ctrl+V before any extension sees it. To manage that setting yourself, turn off `smartTerminalPaste.autoConfigure`.

## Settings

| Setting | Default | What |
|---|---|---|
| `smartTerminalPaste.imagePasteKey` | `auto` | Key sent when the clipboard holds no text: `auto` (see the table above), `ctrl+v` or `alt+v` |
| `smartTerminalPaste.autoConfigure` | `true` | Add the command to `terminal.integrated.commandsToSkipShell` on startup |

## Remote windows (Remote-SSH, containers)

The extension runs on the **UI side** (`extensionKind: ui`), so it always reads the clipboard of the machine in front of you, also in remote windows:

- **Text** is pasted into the remote terminal directly.
- **Images** reach the remote program only as the image-paste keystroke. That program then reads the clipboard of the machine it runs on, which is the remote host, not yours.

For image paste **and** selection copy across SSH, install the server-side bridge from this repo. The bridge needs a **Linux** server and a **Linux desktop** as the client; macOS and Windows clients are not supported yet. The extension itself also supports macOS and Windows (see Limitations). **[docs/remote-clipboard.md](docs/remote-clipboard.md)** is the full tutorial: how it works, requirements, client and server setup, verification, troubleshooting, security and uninstall.

```sh
# on the SSH server
sh bridge/install.sh --host <your-machine> --client-ip <your-ip-as-seen-by-the-server> --setup-client
```

## Repository layout

| Path | What |
|---|---|
| `extension.js`, `paste-key.js`, `package.json` | the VS Code extension (runs on your machine) |
| `test/` | unit tests for the key choice: `node --test` |
| `bridge/` | clipboard bridge: server shims (`xclip` / `wl-paste` / `wl-copy`, `clip-route`, `clipbridge-ssh`), client forced command (`clipbridge-serve`), `install.sh` / `install-client.sh` / `uninstall.sh`, `config.example` |
| `docs/remote-clipboard.md` | setup tutorial for the bridge |
| `scripts/package.py` | builds the `.vsix` with no dependencies |

## Limitations

- **macOS and Windows** are covered by unit tests of the key choice but have not been tested on real machines yet. Reports are welcome.
- A remote window is assumed to run the program on Linux. For a remote Windows host, set `smartTerminalPaste.imagePasteKey` to `alt+v`.
- A **local** Windows window sends Alt+V. If you run `ssh linux-host` inside that terminal and start Claude Code there, it expects Ctrl+V: set `smartTerminalPaste.imagePasteKey` to `ctrl+v`.
- When the clipboard holds both text and an image (for example an image copied from a browser together with its alt text), the text is pasted.
- In a plain shell, an image in the clipboard sends the image-paste key to the shell: Ctrl+V is "quoted insert" in zsh/bash (also after Cmd+V on macOS), and on Windows Alt+V reaches a program like vim as Esc followed by `v`.

## Build

The build needs no dependencies, only the Python standard library:

```sh
python3 scripts/package.py   # -> dist/smart-terminal-paste-<version>.vsix
```

The official tool works too: `npx @vscode/vsce package`.

## License

[MIT](LICENSE)
