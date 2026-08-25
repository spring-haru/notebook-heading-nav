# Notebook Heading Navigation

VS Code のノートブックで、ブラウザ版 Jupyter (collapsible_headings) と同じ左右矢印キー操作を再現する拡張。

## 挙動（コマンドモード）

| 状態 | ← | → |
|---|---|---|
| 見出しセル・展開中 | fold する | 下の見出しへジャンプ |
| 見出しセル・折畳中 | 上の見出しへジャンプ | unfold する |
| 見出し以外のセル | 上の見出しへジャンプ | 下の見出しへジャンプ |

## ビルドとインストール
```
./build-vsix.sh
"/Applications/Visual Studio Code.app/Contents/Resources/app/bin/code"
--install-extension notebook-heading-nav-0.2.0.vsix --force
```


## キーバインド

`keybindings.json` に追加:

```json
[
  { "key": "left",  "command": "notebookHeadingNav.onLeftArrow",
    "when": "notebookEditorFocused && !inputFocus && notebookType == 'jupyter-notebook'" },
  { "key": "right", "command": "notebookHeadingNav.onRightArrow",
    "when": "notebookEditorFocused && !inputFocus && notebookType == 'jupyter-notebook'" }
]
```

## 設定

- `notebookHeadingNav.maxLevel` — ジャンプ対象の見出しレベル上限（既定 6）
- `notebookHeadingNav.revealType` — ジャンプ先のスクロール位置（既定 atTop）

## 既知の制限

VS Code の拡張 API は折りたたみ状態を公開していないため、自前で記録し `visibleRanges` の隙間から補正している。画面外でマウス操作により開閉した直後は 1 回空振りする場合がある。

## License

MIT
