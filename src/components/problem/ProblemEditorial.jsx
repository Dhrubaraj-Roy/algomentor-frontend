import React from "react";
import { BookOpen, Clock, ExternalLink, Video } from "lucide-react";
import { Spinner } from "../ui";

const formatDuration = (seconds) => {
  if (!seconds || Number.isNaN(seconds)) return null;
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
};

/**
 * Displays editorial notes, reference solution, and video walkthrough when available.
 */
export default function ProblemEditorial({ problem, solutionVideo, isLoadingVideo }) {
  return (
    <div className="space-y-5">
      <div className="border-b border-border pb-3">
        <h2 className="text-base font-bold text-heading flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-brand" />
          Editorial & Solution
        </h2>
        <p className="text-xs text-secondary mt-0.5">Algorithmic breakdown for {problem.title}.</p>
      </div>

      {/* Solution Video Walkthrough Card */}
      <div className="bg-panel-subtle p-4 rounded-xl border border-border space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-brand/10 text-brand flex items-center justify-center">
              <Video className="w-3.5 h-3.5" />
            </div>
            <div>
              <h3 className="font-bold text-xs text-heading">Video Walkthrough</h3>
              <p className="text-caption text-secondary">Official in-depth solution walkthrough</p>
            </div>
          </div>

          {solutionVideo && solutionVideo.duration > 0 && (
            <div className="flex items-center gap-2 text-xs text-secondary">
              <span className="flex items-center gap-1 font-mono text-caption">
                <Clock className="w-3 h-3" />
                {formatDuration(solutionVideo.duration)}
              </span>
            </div>
          )}
        </div>

        {isLoadingVideo ? (
          <div className="py-8 flex flex-col items-center justify-center gap-2 text-xs text-secondary">
            <Spinner size="md" />
            <p>Loading video walkthrough...</p>
          </div>
        ) : solutionVideo?.videoUrl ? (
          <div className="space-y-2">
            <div className="rounded-lg overflow-hidden bg-black aspect-video border border-border">
              <video
                key={solutionVideo.videoUrl}
                controls
                controlsList="nodownload"
                poster={solutionVideo.thumbnailUrl}
                src={solutionVideo.videoUrl}
                className="w-full h-full object-contain"
                preload="metadata"
              >
                <track kind="captions" />
                Your browser does not support HTML5 video streaming.
              </video>
            </div>
            <div className="flex items-center justify-between text-caption text-secondary pt-0.5">
              <span>
                {solutionVideo.format?.toUpperCase() || "MP4"}{" "}
                {solutionVideo.bytes > 0 &&
                  `• ${(solutionVideo.bytes / (1024 * 1024)).toFixed(1)} MB`}
              </span>
              <a
                href={solutionVideo.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand hover:underline flex items-center gap-1"
              >
                Open in Tab <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        ) : (
          <div className="py-6 px-4 rounded-lg border border-dashed border-border text-center text-xs text-muted">
            No video solution available for this problem yet.
          </div>
        )}
      </div>

      <div className="bg-panel-subtle p-4 rounded-lg border border-border space-y-1.5 text-xs">
        <div className="font-semibold text-heading">Intuition</div>
        <p className="text-primary leading-relaxed">
          Identify the optimal data structures and time complexity based on problem constraints (
          {problem.tags?.join(", ") || "algorithm"}).
        </p>
      </div>

      <div className="bg-panel-subtle p-4 rounded-lg border border-border space-y-1 text-xs">
        <div className="font-semibold text-heading">Complexity Analysis</div>
        <p className="text-primary">
          <strong>Time Complexity:</strong> Optimal time based on problem inputs.
        </p>
        <p className="text-primary">
          <strong>Space Complexity:</strong> Auxiliary space for tracking state.
        </p>
      </div>

      {Array.isArray(problem.referenceSolution) && problem.referenceSolution.length > 0 && (
        <div className="bg-panel-subtle p-4 rounded-lg border border-border space-y-2 text-xs">
          <div className="font-semibold text-heading">
            Reference Solution ({problem.referenceSolution[0].language})
          </div>
          <pre className="bg-canvas-subtle p-3 rounded border border-border-muted font-mono text-caption overflow-x-auto text-primary leading-relaxed">
            <code>{problem.referenceSolution[0].completeCode}</code>
          </pre>
        </div>
      )}
    </div>
  );
}
