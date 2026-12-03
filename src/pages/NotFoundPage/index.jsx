import React from "react";
import { Link } from "react-router-dom";
import { AlertCircle, ArrowLeft } from "lucide-react";
import {
  NOT_FOUND_CARD_CLASSES,
  NOT_FOUND_CTA_CLASSES,
  NOT_FOUND_ICON_CLASSES,
  NOT_FOUND_WRAPPER_CLASSES,
} from "./styles";

export default function NotFoundPage() {
  return (
    <div className={NOT_FOUND_WRAPPER_CLASSES}>
      <div className={NOT_FOUND_CARD_CLASSES}>
        <div className={NOT_FOUND_ICON_CLASSES}>
          <AlertCircle className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-brand">
            Error 404
          </span>
          <h1 className="text-xl font-bold tracking-tight text-heading">Page Not Found</h1>
          <p className="text-xs text-secondary leading-relaxed">
            The page you are looking for doesn't exist, has been removed, or the link may be broken.
          </p>
        </div>

        <div className="pt-2">
          <Link to="/" className={NOT_FOUND_CTA_CLASSES}>
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Problems</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
