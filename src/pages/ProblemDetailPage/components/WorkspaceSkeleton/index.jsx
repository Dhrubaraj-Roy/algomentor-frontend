import React from "react";
import Logo from "@/components/Logo";
import {
  WORKSPACE_HEADER_CLASSES,
  WORKSPACE_PANE_CLASSES,
  WORKSPACE_SHELL_CLASSES,
  WORKSPACE_SPLIT_CLASSES,
  WORKSPACE_TABS_BAR_CLASSES,
} from "../../styles";
import { EDITOR_CONTAINER_CLASSES, EDITOR_HEADER_CLASSES } from "../CodeEditorPane/styles";
import EditorLoadingSkeleton from "../CodeEditorPane/EditorLoadingSkeleton";
import { RUNNER_DRAWER_CLASSES, RUNNER_TABS_BAR_CLASSES } from "../TestRunnerPanel/styles";

/**
 * Split-pane IDE workspace skeleton displayed while problem data loads.
 */
export default function WorkspaceSkeleton() {
  return (
    <div className={WORKSPACE_SHELL_CLASSES} aria-busy="true">
      <header className={WORKSPACE_HEADER_CLASSES}>
        <div className="flex items-center gap-2.5">
          <Logo className="w-5 h-5 opacity-80" />
          <div className="h-3.5 w-32 sm:w-44 rounded-full bg-panel-elevated animate-pulse" />
          <div className="h-4 w-14 rounded-full bg-panel-elevated animate-pulse" />
        </div>

        <div className="flex items-center gap-2">
          <div className="h-7 w-16 rounded-md bg-panel-elevated animate-pulse" />
          <div className="h-7 w-20 rounded-md bg-panel-elevated animate-pulse" />
        </div>

        <div className="h-7 w-20 rounded-full bg-panel-elevated animate-pulse hidden sm:block" />
      </header>

      <div className={WORKSPACE_SPLIT_CLASSES}>
        <div className={WORKSPACE_PANE_CLASSES}>
          <div className={`${WORKSPACE_TABS_BAR_CLASSES} py-2`}>
            <div className="h-4 w-20 rounded bg-panel-elevated animate-pulse" />
            <div className="h-4 w-16 rounded bg-panel-elevated/70 animate-pulse" />
            <div className="h-4 w-20 rounded bg-panel-elevated/70 animate-pulse" />
            <div className="h-4 w-20 rounded bg-panel-elevated/70 animate-pulse" />
          </div>

          <div className="flex-1 p-5 space-y-5 animate-pulse">
            <div className="space-y-2.5">
              <div className="h-6 w-2/3 rounded bg-panel-elevated" />
              <div className="flex items-center gap-2">
                <div className="h-5 w-14 rounded-full bg-panel-elevated" />
                <div className="h-5 w-20 rounded-full bg-panel-elevated/70" />
                <div className="h-5 w-16 rounded-full bg-panel-elevated/70" />
              </div>
            </div>

            <div className="space-y-2">
              <div className="h-3.5 w-full rounded bg-panel-elevated/80" />
              <div className="h-3.5 w-11/12 rounded bg-panel-elevated/80" />
              <div className="h-3.5 w-4/5 rounded bg-panel-elevated/80" />
              <div className="h-3.5 w-9/12 rounded bg-panel-elevated/80" />
            </div>

            <div className="rounded-lg border border-border bg-panel-subtle p-4 space-y-2.5">
              <div className="h-3.5 w-24 rounded bg-panel-elevated" />
              <div className="h-3 w-3/4 rounded bg-panel-elevated/70" />
              <div className="h-3 w-1/2 rounded bg-panel-elevated/70" />
            </div>

            <div className="rounded-lg border border-border bg-panel-subtle p-4 space-y-2.5">
              <div className="h-3.5 w-24 rounded bg-panel-elevated" />
              <div className="h-3 w-2/3 rounded bg-panel-elevated/70" />
              <div className="h-3 w-2/5 rounded bg-panel-elevated/70" />
            </div>
          </div>
        </div>

        <div className={WORKSPACE_PANE_CLASSES}>
          <div className={EDITOR_HEADER_CLASSES}>
            <div className="h-6 w-24 rounded bg-panel-elevated animate-pulse" />
            <div className="h-6 w-16 rounded bg-panel-elevated animate-pulse" />
          </div>

          <div className={EDITOR_CONTAINER_CLASSES}>
            <EditorLoadingSkeleton label="Loading workspace..." />
          </div>

          <div className={RUNNER_DRAWER_CLASSES}>
            <div className={RUNNER_TABS_BAR_CLASSES}>
              <div className="flex items-center gap-2">
                <div className="h-4 w-20 rounded bg-panel-elevated animate-pulse" />
                <div className="h-4 w-20 rounded bg-panel-elevated/70 animate-pulse" />
              </div>
            </div>
            <div className="p-3.5 space-y-3 animate-pulse">
              <div className="flex gap-2">
                <div className="h-6 w-16 rounded bg-panel-elevated" />
                <div className="h-6 w-16 rounded bg-panel-elevated/70" />
              </div>
              <div className="h-12 w-full rounded bg-canvas border border-border" />
              <div className="h-12 w-full rounded bg-canvas border border-border" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
