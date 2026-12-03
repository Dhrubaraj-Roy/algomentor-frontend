export const defineObsidianTheme = (monaco) => {
  monaco.editor.defineTheme("algomentor-obsidian", {
    base: "vs-dark",
    inherit: true,
    rules: [],
    colors: {
      "editor.background": "#0d0d0f",
      "editorGutter.background": "#0d0d0f",
      "editor.lineHighlightBackground": "#16161a",
      "editor.selectionBackground": "#3fb9502e",
      "editorCursor.foreground": "#3fb950",
      "editorLineNumber.foreground": "#52525b",
      "editorLineNumber.activeForeground": "#d4d4d8",
      "editorIndentGuide.background1": "#202026",
      "editorIndentGuide.activeBackground1": "#32323c",
    },
  });
};
