const HEX_COLOR_PATTERN = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

const MONACO_FALLBACK_HEX = Object.freeze({
  "--color-canvas": "#0d0d0f",
  "--color-brand": "#3fb950",
  "--editor-line-highlight": "#16161a",
  "--editor-selection": "#3fb9502e",
  "--editor-line-number": "#52525b",
  "--editor-line-number-active": "#d4d4d8",
  "--editor-indent-guide": "#202026",
  "--editor-indent-guide-active": "#32323c",
});

function rgbToHex(value) {
  const match =
    /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(?:\s*,\s*([\d.]+))?\s*\)$/i.exec(value);
  if (!match) return null;

  const toHex = (n) =>
    Math.max(0, Math.min(255, Number(n)))
      .toString(16)
      .padStart(2, "0");
  const r = toHex(match[1]);
  const g = toHex(match[2]);
  const b = toHex(match[3]);
  if (match[4] !== undefined) {
    const a = toHex(Math.round(Math.max(0, Math.min(1, Number(match[4]))) * 255));
    return `#${r}${g}${b}${a}`;
  }
  return `#${r}${g}${b}`;
}

const readHexToken = (styles, name) => {
  const value = styles?.getPropertyValue(name)?.trim() || "";
  if (HEX_COLOR_PATTERN.test(value)) {
    return value;
  }
  const converted = rgbToHex(value);
  return converted || MONACO_FALLBACK_HEX[name];
};

const FALLBACK_MONO_FONT =
  '"Fira Code", Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace';

/**
 * Resolves the monospace font stack from the `--font-mono` design token.
 */
export const getMonacoFontFamily = () => {
  if (typeof document === "undefined") return FALLBACK_MONO_FONT;
  const tokenFont = getComputedStyle(document.documentElement)
    .getPropertyValue("--font-mono")
    ?.trim();
  return tokenFont || FALLBACK_MONO_FONT;
};

/**
 * Registers the AlgoMentor Obsidian Monaco theme from CSS design tokens on :root
 * with deterministic hex fallbacks if CSS variables are unavailable or non-hex.
 */
export const defineObsidianTheme = (monaco) => {
  if (!monaco?.editor?.defineTheme) return;

  const styles =
    typeof document !== "undefined" ? getComputedStyle(document.documentElement) : null;

  const canvas = readHexToken(styles, "--color-canvas");
  const brand = readHexToken(styles, "--color-brand");

  monaco.editor.defineTheme("algomentor-obsidian", {
    base: "vs-dark",
    inherit: true,
    rules: [],
    colors: {
      "editor.background": canvas,
      "editorGutter.background": canvas,
      "editor.lineHighlightBackground": readHexToken(styles, "--editor-line-highlight"),
      "editor.selectionBackground": readHexToken(styles, "--editor-selection"),
      "editorCursor.foreground": brand,
      "editorLineNumber.foreground": readHexToken(styles, "--editor-line-number"),
      "editorLineNumber.activeForeground": readHexToken(styles, "--editor-line-number-active"),
      "editorIndentGuide.background1": readHexToken(styles, "--editor-indent-guide"),
      "editorIndentGuide.activeBackground1": readHexToken(styles, "--editor-indent-guide-active"),
    },
  });
};
