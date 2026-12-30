const readCssToken = (styles, name) => styles?.getPropertyValue(name).trim() || undefined;

/**
 * Registers the AlgoMentor Obsidian Monaco theme from CSS design tokens on :root.
 */
export const defineObsidianTheme = (monaco) => {
  const styles =
    typeof document !== "undefined" ? getComputedStyle(document.documentElement) : null;

  const canvas = readCssToken(styles, "--color-canvas");
  const brand = readCssToken(styles, "--color-brand");

  const colors = Object.fromEntries(
    Object.entries({
      "editor.background": canvas,
      "editorGutter.background": canvas,
      "editor.lineHighlightBackground": readCssToken(styles, "--editor-line-highlight"),
      "editor.selectionBackground": readCssToken(styles, "--editor-selection"),
      "editorCursor.foreground": brand,
      "editorLineNumber.foreground": readCssToken(styles, "--editor-line-number"),
      "editorLineNumber.activeForeground": readCssToken(styles, "--editor-line-number-active"),
      "editorIndentGuide.background1": readCssToken(styles, "--editor-indent-guide"),
      "editorIndentGuide.activeBackground1": readCssToken(styles, "--editor-indent-guide-active"),
    }).filter(([, value]) => Boolean(value))
  );

  monaco.editor.defineTheme("algomentor-obsidian", {
    base: "vs-dark",
    inherit: true,
    rules: [],
    colors,
  });
};
