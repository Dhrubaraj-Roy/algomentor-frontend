import React, { useState, Suspense, lazy } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { Bot } from "lucide-react";
import Spinner from "@/components/Spinner";
import Navbar from "./components/Navbar";
import {
  FLOATING_CHAT_PANEL_CLASSES,
  FLOATING_CHAT_TRIGGER_CLASSES,
  FLOATING_CHAT_WIDGET_WRAPPER,
  MAIN_LAYOUT_SHELL_CLASSES,
} from "./styles";

const ChatInterface = lazy(() => import("@/components/ChatInterface"));

export default function MainLayout() {
  const navigate = useNavigate();
  const [isChatOpen, setIsChatOpen] = useState(false);

  return (
    <div className={MAIN_LAYOUT_SHELL_CLASSES}>
      <Navbar />

      <main className="flex-1 w-full">
        <Outlet />
      </main>

      <div className={FLOATING_CHAT_WIDGET_WRAPPER}>
        {isChatOpen ? (
          <div className={FLOATING_CHAT_PANEL_CLASSES}>
            <Suspense
              fallback={
                <div className="flex-1 flex flex-col items-center justify-center gap-2 bg-panel text-xs text-secondary">
                  <Spinner size="md" />
                  <span>Loading tutor...</span>
                </div>
              }
            >
              <ChatInterface
                onClose={() => setIsChatOpen(false)}
                onNavigateToLogin={() => {
                  setIsChatOpen(false);
                  navigate("/login");
                }}
              />
            </Suspense>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setIsChatOpen(true)}
            className={FLOATING_CHAT_TRIGGER_CLASSES}
            title="Chat with DSA Tutor"
          >
            <span className="w-2 h-2 rounded-full bg-brand shrink-0" />
            <Bot className="w-4 h-4 text-primary group-hover:text-brand transition-colors" />
            <span className="text-xs font-medium tracking-tight">DSA Tutor</span>
          </button>
        )}
      </div>
    </div>
  );
}
