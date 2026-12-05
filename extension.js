// Smart Terminal Paste
//
// Runs on the UI side (extensionKind "ui"), so it reads the clipboard of the machine
// the VS Code window is on, also in Remote-SSH / container windows.
//
// Bound to Ctrl+V on Linux and Windows, Cmd+V on macOS:
//   clipboard has text    -> normal terminal paste (bracketed paste)
//   clipboard has no text -> send the program's image-paste key (Ctrl+V, or Alt+V for a
//                            local window on Windows; see paste-key.js), so a program
//                            that binds it to image paste (e.g. Claude Code) handles it
const vscode = require('vscode');
const { imagePasteSequence } = require('./paste-key');

const COMMAND = 'smartTerminalPaste.paste';

async function paste() {
  const text = await vscode.env.clipboard.readText();
  if (text && text.length > 0) {
    await vscode.commands.executeCommand('workbench.action.terminal.paste');
    return;
  }
  const sequence = imagePasteSequence({
    platform: process.platform,
    remoteName: vscode.env.remoteName,
    override: vscode.workspace.getConfiguration('smartTerminalPaste').get('imagePasteKey', 'auto'),
  });
  await vscode.commands.executeCommand('workbench.action.terminal.sendSequence', { text: sequence });
}

// A keybinding only reaches an extension command while the terminal has focus if that
// command is listed in terminal.integrated.commandsToSkipShell; otherwise the terminal
// consumes the key. Add it to the user settings once, unless the user opted out.
async function ensureSkipShell() {
  if (!vscode.workspace.getConfiguration('smartTerminalPaste').get('autoConfigure', true)) {
    return;
  }
  const terminal = vscode.workspace.getConfiguration('terminal.integrated');
  const current = terminal.inspect('commandsToSkipShell')?.globalValue ?? [];
  if (current.includes(COMMAND)) {
    return;
  }
  await terminal.update('commandsToSkipShell', [...current, COMMAND], vscode.ConfigurationTarget.Global);
}

exports.activate = (context) => {
  context.subscriptions.push(vscode.commands.registerCommand(COMMAND, paste));
  ensureSkipShell().catch((err) => {
    console.error('smart-terminal-paste: could not update terminal.integrated.commandsToSkipShell', err);
  });
};

exports.deactivate = () => {};
