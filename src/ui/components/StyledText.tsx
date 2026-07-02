import type { ReactNode } from "react";

interface StyledTextProps {
  color?: string;
  backgroundColor?: string;
  bold?: boolean;
  dimColor?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
  inverse?: boolean;
  wrap?: string;
  children: ReactNode;
}

function escapeForAnsi(s: string): string {
  return s;
}

function ansiWrap(code: string, content: string): string {
  return `\x1b[${code}m${content}\x1b[0m`;
}

function buildStyledString(children: ReactNode): string {
  if (typeof children === "string") return children;
  if (typeof children === "number") return String(children);
  if (children == null || children === false) return "";
  if (Array.isArray(children)) return children.map(buildStyledString).join("");
  if (typeof children === "object" && "props" in children) {
    const c = children as React.ReactElement;
    if (c.type === StyledText) {
      const p = c.props as StyledTextProps;
      return applyAnsiStyles(
        p.color,
        p.backgroundColor,
        p.bold,
        p.dimColor,
        p.italic,
        p.underline,
        p.strikethrough,
        p.inverse,
        buildStyledString(p.children),
      );
    }
    if (c.props && "children" in (c.props as Record<string, unknown>)) {
      return buildStyledString((c.props as { children: ReactNode }).children);
    }
    return "";
  }
  return "";
}

function colorToAnsi(color: string): string {
  if (color.startsWith("#")) {
    const hex = color.slice(1);
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    return `38;2;${r};${g};${b}`;
  }
  return `38;5;${color}`;
}

function bgColorToAnsi(color: string): string {
  if (color.startsWith("#")) {
    const hex = color.slice(1);
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    return `48;2;${r};${g};${b}`;
  }
  return `48;5;${color}`;
}

function applyAnsiStyles(
  color: string | undefined,
  bgColor: string | undefined,
  isBold: boolean | undefined,
  isDim: boolean | undefined,
  isItalic: boolean | undefined,
  isUnderline: boolean | undefined,
  isStrikethrough: boolean | undefined,
  isInverse: boolean | undefined,
  content: string,
): string {
  const codes: string[] = [];
  if (isBold) codes.push("1");
  if (isDim) codes.push("2");
  if (isItalic) codes.push("3");
  if (isUnderline) codes.push("4");
  if (isStrikethrough) codes.push("9");
  if (isInverse) codes.push("7");
  if (color) codes.push(colorToAnsi(color));
  if (bgColor) codes.push(bgColorToAnsi(bgColor));

  if (codes.length === 0) return content;
  return `\x1b[${codes.join(";")}m${content}\x1b[0m`;
}

export function StyledText({
  color,
  backgroundColor,
  bold: isBold,
  dimColor: isDim,
  italic: isItalic,
  underline: isUnderline,
  strikethrough: isStrikethrough,
  inverse: isInverse,
  children,
}: StyledTextProps) {
  const content = applyAnsiStyles(
    color,
    backgroundColor,
    isBold,
    isDim,
    isItalic,
    isUnderline,
    isStrikethrough,
    isInverse,
    buildStyledString(children),
  );

  return <text>{content}</text>;
}
