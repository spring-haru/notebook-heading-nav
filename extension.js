const vscode = require('vscode');

const HEADING_RE = /^\s{0,3}(#{1,6})\s+\S/;
const foldedCells = new Map();

function cellKey(cell) {
  return cell.document.uri.toString();
}

function headingLevel(cell) {
  if (cell.kind !== vscode.NotebookCellKind.Markup) {
    return 0;
  }
  for (const line of cell.document.getText().split(/\r?\n/)) {
    if (line.trim() === '') {
      continue;
    }
    const m = HEADING_RE.exec(line);
    return m ? m[1].length : 0;
  }
  return 0;
}

function conf(key, fallback) {
  return vscode.workspace.getConfiguration('notebookHeadingNav').get(key, fallback);
}

function revealType() {
  switch (conf('revealType', 'atTop')) {
    case 'atTop':
      return vscode.NotebookEditorRevealType.AtTop;
    case 'inCenterIfOutsideViewport':
      return vscode.NotebookEditorRevealType.InCenterIfOutsideViewport;
    default:
      return vscode.NotebookEditorRevealType.Default;
  }
}

function currentIndex(editor) {
  const sel = editor.selections && editor.selections.length > 0 ? editor.selections[0] : undefined;
  return sel ? sel.start : 0;
}

function select(editor, index) {
  const range = new vscode.NotebookRange(index, index + 1);
  editor.selections = [range];
  editor.revealRange(range, revealType());
}

function isFolded(editor, index) {
  const cells = editor.notebook.getCells();
  if (index + 1 >= cells.length) {
    return false;
  }
  const key = cellKey(cells[index]);
  const ranges = editor.visibleRanges || [];
  const here = ranges.find(r => index >= r.start && index < r.end);
  if (here) {
    if (here.end > index + 1) {
      foldedCells.delete(key);
      return false;
    }
    if (ranges.some(r => r.start > index + 1)) {
      foldedCells.set(key, true);
      return true;
    }
  }
  return foldedCells.get(key) === true;
}

async function foldHeading(editor, index) {
  await vscode.commands.executeCommand('notebook.fold', { index: index, levels: 1, direction: 'down' });
  foldedCells.set(cellKey(editor.notebook.getCells()[index]), true);
  select(editor, index);
}

async function unfoldHeading(editor, index) {
  await vscode.commands.executeCommand('notebook.unfold', { index: index, levels: 1, direction: 'down' });
  foldedCells.delete(cellKey(editor.notebook.getCells()[index]));
  select(editor, index);
}

function jump(editor, step) {
  const maxLevel = conf('maxLevel', 6);
  const cells = editor.notebook.getCells();
  const start = currentIndex(editor);
  for (let i = start + step; i >= 0 && i < cells.length; i += step) {
    const level = headingLevel(cells[i]);
    if (level > 0 && level <= maxLevel) {
      select(editor, i);
      return;
    }
  }
}

async function onLeftArrow() {
  const editor = vscode.window.activeNotebookEditor;
  if (!editor) {
    return;
  }
  const index = currentIndex(editor);
  const cells = editor.notebook.getCells();
  if (index >= cells.length || headingLevel(cells[index]) === 0) {
    jump(editor, -1);
    return;
  }
  if (isFolded(editor, index)) {
    jump(editor, -1);
  } else {
    await foldHeading(editor, index);
  }
}

async function onRightArrow() {
  const editor = vscode.window.activeNotebookEditor;
  if (!editor) {
    return;
  }
  const index = currentIndex(editor);
  const cells = editor.notebook.getCells();
  if (index >= cells.length || headingLevel(cells[index]) === 0) {
    jump(editor, 1);
    return;
  }
  if (isFolded(editor, index)) {
    await unfoldHeading(editor, index);
  } else {
    jump(editor, 1);
  }
}

function activate(context) {
  vscode.window.setStatusBarMessage('notebook-heading-nav: activated', 3000);
  context.subscriptions.push(
    vscode.commands.registerCommand('notebookHeadingNav.onLeftArrow', onLeftArrow),
    vscode.commands.registerCommand('notebookHeadingNav.onRightArrow', onRightArrow),
    vscode.commands.registerCommand('notebookHeadingNav.gotoNextHeading', () => {
      const e = vscode.window.activeNotebookEditor;
      if (e) { jump(e, 1); }
    }),
    vscode.commands.registerCommand('notebookHeadingNav.gotoPreviousHeading', () => {
      const e = vscode.window.activeNotebookEditor;
      if (e) { jump(e, -1); }
    }),
    vscode.workspace.onDidCloseNotebookDocument(nb => {
      for (const cell of nb.getCells()) {
        foldedCells.delete(cellKey(cell));
      }
    })
  );
}

function deactivate() {
  foldedCells.clear();
}

module.exports = { activate, deactivate };
