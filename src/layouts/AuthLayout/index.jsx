import React from "react";
import { AUTH_LAYOUT_CLASSES } from "./styles";

export default function AuthLayout({ children }) {
  return <div className={AUTH_LAYOUT_CLASSES}>{children}</div>;
}
