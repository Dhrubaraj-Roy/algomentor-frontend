import React, { useState, useEffect, useRef, Suspense, lazy } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  ChevronLeft,
  Play,
  CloudUpload,
  FileText,
  BookOpen,
  History,
  AlertCircle,
  Bot,
} from "lucide-react";
import ConfirmModal from "./ConfirmModal";
import Logo from "./Logo";
import DifficultyBadge from "./DifficultyBadge";
import { Button, Spinner } from "./ui";
import ProblemDescription from "./problem/ProblemDescription";
import ProblemEditorial from "./problem/ProblemEditorial";
import SubmissionHistory from "./problem/SubmissionHistory";
import CodeEditorPane from "./problem/CodeEditorPane";
import TestRunnerPanel from "./problem/TestRunnerPanel";

const ChatInterface = lazy(() => import("./ChatInterface"));
import {
  fetchProblemById,
  runCodeApi,
  submitCodeApi,
  waitForSubmissionResultApi,
  fetchProblemSubmissionsApi,
  fetchVideoByProblemId,
} from "../lib/api";
import { getSolvedProblems } from "../store/problemSlice";

const getDefaultTemplate = (lang) => {
  if (lang === "cpp") {
    return `#include <iostream>\n#include <vector>\n#include <string>\n\nusing namespace std;\n\n// Write your solution here\n`;
  }
  return `# Write your solution here\n`;
};

const getStarterCodeForLang = (problemObj, lang) => {
  if (problemObj && Array.isArray(problemObj.startCode)) {
    const targetLang = lang === "cpp" ? ["cpp", "c++"] : [lang];
    const match = problemObj.startCode.find((sc) =>
      targetLang.includes(sc.language?.toLowerCase())
    );
    if (match && match.initialCode) {
      return match.initialCode;
    }
  }
  return getDefaultTemplate(lang);
};

export default function ProblemDetail({ problemId: propProblemId }) {
  const { id: paramId } = useParams();
  const navigate = useNavigate();
  const problemId = propProblemId || paramId;

  const dispatch = useDispatch();
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const [problem, setProblem] = useState(null);
  const [isLoadingProblem, setIsLoadingProblem] = useState(true);
  const [problemError, setProblemError] = useState(null);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);

  const [solutionVideo, setSolutionVideo] = useState(null);
  const [isLoadingVideo, setIsLoadingVideo] = useState(false);

  const [leftTab, setLeftTab] = useState("description");
  const [hasOpenedChat, setHasOpenedChat] = useState(false);

  const [selectedLanguage, setSelectedLanguage] = useState("python");
  const [code, setCode] = useState("");
  const [codeByLanguage, setCodeByLanguage] = useState({});

  const [consoleTab, setConsoleTab] = useState("testcase");
  const [activeTestCaseIndex, setActiveTestCaseIndex] = useState(0);

  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [runResult, setRunResult] = useState(null);
  const [submissionResult, setSubmissionResult] = useState(null);
  const [actionError, setActionError] = useState(null);

  const [submissionsList, setSubmissionsList] = useState([]);
  const [isLoadingSubmissions, setIsLoadingSubmissions] = useState(false);
  const [submissionsRefreshKey, setSubmissionsRefreshKey] = useState(0);
  const submitAbortRef = useRef(null);

  useEffect(() => {
    return () => {
      if (submitAbortRef.current) {
        submitAbortRef.current.abort();
      }
    };
  }, [problemId]);

  // Fetch problem details on mount or problemId change
  useEffect(() => {
    if (!problemId) return;

    const controller = new AbortController();
    const signal = controller.signal;

    const loadProblem = async () => {
      try {
        setIsLoadingProblem(true);
        setProblemError(null);
        const data = await fetchProblemById(problemId, { signal });

        if (signal.aborted) return;

        if (data) {
          setProblem(data);

          const initialMap = {};
          const supportedLangs = ["python", "cpp"];

          supportedLangs.forEach((lang) => {
            try {
              const saved = localStorage.getItem(`code_${problemId}_${lang}`);
              if (saved !== null && saved !== "") {
                initialMap[lang] = saved;
                return;
              }
            } catch (_) {}
            initialMap[lang] = getStarterCodeForLang(data, lang);
          });

          if (Array.isArray(data.startCode)) {
            data.startCode.forEach((sc) => {
              const langKey =
                sc.language?.toLowerCase() === "c++" ? "cpp" : sc.language?.toLowerCase();
              if (langKey && !initialMap[langKey]) {
                try {
                  const saved = localStorage.getItem(`code_${problemId}_${langKey}`);
                  if (saved !== null && saved !== "") {
                    initialMap[langKey] = saved;
                    return;
                  }
                } catch (_) {}
                initialMap[langKey] = sc.initialCode || getDefaultTemplate(langKey);
              }
            });
          }

          const defaultLang = "python";
          setSelectedLanguage(defaultLang);
          setCode(initialMap[defaultLang] || getDefaultTemplate(defaultLang));
          setCodeByLanguage(initialMap);

          setIsLoadingVideo(true);
          try {
            const vData = await fetchVideoByProblemId(problemId, { signal });
            if (!signal.aborted) setSolutionVideo(vData?.video || null);
          } catch (_) {
            if (!signal.aborted) setSolutionVideo(null);
          } finally {
            if (!signal.aborted) setIsLoadingVideo(false);
          }
        } else if (!signal.aborted) {
          setProblemError("Problem not found.");
        }
      } catch (err) {
        if (signal.aborted || err.name === "CanceledError" || err.code === "ERR_CANCELED") {
          return;
        }
        setProblemError(
          err.userMessage || err.response?.data?.message || err.message || "Failed to load problem."
        );
      } finally {
        if (!signal.aborted) setIsLoadingProblem(false);
      }
    };

    loadProblem();

    return () => {
      controller.abort();
    };
  }, [problemId]);

  // Fetch submissions history when switching to submissions tab
  useEffect(() => {
    if (leftTab === "submissions" && isAuthenticated && problemId) {
      const controller = new AbortController();
      const signal = controller.signal;

      const loadSubmissions = async () => {
        try {
          setIsLoadingSubmissions(true);
          const data = await fetchProblemSubmissionsApi(problemId, { signal });
          if (!signal.aborted) {
            setSubmissionsList(data.submissions || []);
          }
        } catch (err) {
          if (signal.aborted || err.name === "CanceledError" || err.code === "ERR_CANCELED") {
            return;
          }
          setSubmissionsList([]);
        } finally {
          if (!signal.aborted) {
            setIsLoadingSubmissions(false);
          }
        }
      };

      loadSubmissions();

      return () => {
        controller.abort();
      };
    }
  }, [leftTab, isAuthenticated, problemId, submissionsRefreshKey]);

  const handleCodeChange = (newVal) => {
    const val = newVal ?? "";
    setCode(val);
    setCodeByLanguage((prev) => ({
      ...prev,
      [selectedLanguage]: val,
    }));
    try {
      localStorage.setItem(`code_${problemId}_${selectedLanguage}`, val);
    } catch (_) {}
  };

  const handleLanguageChange = (newLang) => {
    if (newLang === selectedLanguage) return;

    const currentEdited = code;
    const updatedMap = {
      ...codeByLanguage,
      [selectedLanguage]: currentEdited,
    };
    try {
      localStorage.setItem(`code_${problemId}_${selectedLanguage}`, currentEdited);
    } catch (_) {}

    let targetCode = updatedMap[newLang];
    if (targetCode === undefined) {
      try {
        const saved = localStorage.getItem(`code_${problemId}_${newLang}`);
        if (saved !== null && saved !== "") {
          targetCode = saved;
        }
      } catch (_) {}
    }

    if (targetCode === undefined) {
      targetCode = getStarterCodeForLang(problem, newLang);
    }

    updatedMap[newLang] = targetCode;
    setCodeByLanguage(updatedMap);
    setSelectedLanguage(newLang);
    setCode(targetCode);
  };

  const executeResetCode = () => {
    if (!problem) return;
    const starter = getStarterCodeForLang(problem, selectedLanguage);
    setCode(starter);
    setCodeByLanguage((prev) => ({
      ...prev,
      [selectedLanguage]: starter,
    }));
    try {
      localStorage.removeItem(`code_${problemId}_${selectedLanguage}`);
    } catch (_) {}
    setIsResetModalOpen(false);
    toast.info(`Reset ${selectedLanguage.toUpperCase()} code to starter template.`);
  };

  const handleRunCode = async () => {
    if (!isAuthenticated) {
      toast.error("Please sign in to run code.");
      return;
    }
    if (!code.trim()) {
      toast.warning("Please write some code before running.");
      return;
    }

    setIsRunning(true);
    setActionError(null);
    setRunResult(null);
    setSubmissionResult(null);
    setConsoleTab("result");

    try {
      const data = await runCodeApi({
        problemId,
        language: selectedLanguage,
        code,
      });
      setRunResult(data);
    } catch (err) {
      setActionError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          err.message ||
          "Failed to run code."
      );
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmitCode = async () => {
    if (!isAuthenticated) {
      toast.error("Please sign in to submit your solution.");
      return;
    }
    if (!code.trim()) {
      toast.warning("Please write some code before submitting.");
      return;
    }

    if (submitAbortRef.current) {
      submitAbortRef.current.abort();
    }
    const controller = new AbortController();
    submitAbortRef.current = controller;

    setIsSubmitting(true);
    setActionError(null);
    setSubmissionResult(null);
    setRunResult(null);
    setConsoleTab("result");

    try {
      const data = await submitCodeApi(
        {
          problemId,
          language: selectedLanguage,
          code,
        },
        { signal: controller.signal }
      );

      let finalResult = data.submission || data;
      const initialStatus = finalResult?.status || data.status;
      const submissionId = data.submissionId || finalResult?.id || finalResult?._id;

      if (submissionId && (initialStatus === "Pending" || initialStatus === "Queued")) {
        finalResult = await waitForSubmissionResultApi(submissionId, {
          signal: controller.signal,
        });
      }

      if (controller.signal.aborted) return;

      setSubmissionResult(finalResult);
      setSubmissionsRefreshKey((prev) => prev + 1);

      if (finalResult?.status === "Accepted") {
        dispatch(getSolvedProblems());
      }
    } catch (err) {
      if (
        controller.signal.aborted ||
        err.name === "AbortError" ||
        err.name === "CanceledError" ||
        err.code === "ERR_CANCELED"
      ) {
        return;
      }
      setActionError(
        err.userMessage ||
          err.response?.data?.message ||
          err.response?.data?.error ||
          err.message ||
          "Failed to submit code."
      );
    } finally {
      if (submitAbortRef.current === controller) {
        submitAbortRef.current = null;
      }
      if (!controller.signal.aborted) {
        setIsSubmitting(false);
      }
    }
  };

  if (isLoadingProblem) {
    return (
      <div className="h-screen bg-canvas flex flex-col items-center justify-center space-y-3">
        <Spinner size="xl" />
        <p className="text-xs text-secondary">Loading problem...</p>
      </div>
    );
  }

  if (problemError || !problem) {
    return (
      <div className="h-screen bg-canvas flex items-center justify-center p-4">
        <div className="max-w-md w-full p-6 bg-panel rounded-xl border border-border text-center space-y-4">
          <div className="w-10 h-10 bg-hard/10 text-hard rounded-full flex items-center justify-center mx-auto">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-heading">Problem not found</h2>
            <p className="text-xs text-secondary mt-1">
              {problemError || "The requested problem could not be located."}
            </p>
          </div>
          <Button
            variant="primary"
            size="md"
            onClick={() => navigate("/")}
            className="rounded-full"
          >
            Back to Problems
          </Button>
        </div>
      </div>
    );
  }

  const leftTabs = [
    { id: "description", label: "Description", icon: FileText },
    { id: "editorial", label: "Editorial", icon: BookOpen, badge: solutionVideo ? "VIDEO" : null },
    { id: "submissions", label: "Submissions", icon: History },
    { id: "teacher", label: "DSA Tutor", icon: Bot, accent: true },
  ];

  return (
    <div className="flex flex-col h-screen bg-canvas text-primary overflow-hidden">
      {/* Top IDE Command Bar */}
      <header className="h-[46px] bg-canvas border-b border-border px-3 sm:px-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="flex items-center gap-2 text-xs text-secondary hover:text-heading transition-colors cursor-pointer shrink-0"
            title="Return to Problem List"
          >
            <Logo className="w-5 h-5" />
            <ChevronLeft className="w-3.5 h-3.5 -ml-0.5" />
            <span className="hidden sm:inline font-medium">Problems</span>
          </button>

          <span className="text-border-subtle">/</span>

          <div className="flex items-center gap-2 truncate">
            <span className="text-xs font-semibold text-heading truncate max-w-[200px] sm:max-w-md">
              {problem.title}
            </span>
            <DifficultyBadge difficulty={problem.difficulty} />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="elevated"
            size="xs"
            isLoading={isRunning}
            disabled={isSubmitting}
            spinnerVariant="primary"
            onClick={handleRunCode}
            title="Run against visible test cases"
          >
            {!isRunning && <Play className="w-3.5 h-3.5 text-secondary fill-current" />}
            <span>Run</span>
          </Button>

          <Button
            variant="success"
            size="xs"
            isLoading={isSubmitting}
            disabled={isRunning}
            onClick={handleSubmitCode}
            title="Submit solution for complete evaluation"
          >
            {!isSubmitting && <CloudUpload className="w-3.5 h-3.5" />}
            <span>Submit</span>
          </Button>
        </div>

        <div className="flex items-center gap-2">
          {isAuthenticated && user ? (
            <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-full bg-panel border border-border text-xs text-secondary">
              <div className="w-4 h-4 rounded-full bg-accent-ink text-on-accent text-2xs font-bold flex items-center justify-center">
                {(user.firstName || user.email || "U")[0].toUpperCase()}
              </div>
              <span className="truncate max-w-[100px] text-primary font-medium">
                {user.firstName || user.email}
              </span>
            </div>
          ) : (
            <Button
              variant="primary"
              size="xs"
              onClick={() => navigate("/login")}
              className="rounded-full px-3"
            >
              Sign In
            </Button>
          )}
        </div>
      </header>

      {/* Main Split Layout */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden p-2 gap-2">
        {/* Left Workbench Panel */}
        <div className="w-full md:w-1/2 flex flex-col bg-panel rounded-lg border border-border overflow-hidden shadow-xs">
          <div className="flex items-center bg-panel-subtle border-b border-border px-2 pt-1 gap-1 shrink-0 text-xs">
            {leftTabs.map((tab) => {
              const { id, label, icon: TabIcon, badge, accent } = tab;
              const isActive = leftTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setLeftTab(id);
                    if (id === "teacher") {
                      setHasOpenedChat(true);
                    }
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-t text-xs font-medium transition-colors border-b-2 cursor-pointer ${
                    isActive
                      ? `bg-panel ${accent ? "text-brand" : "text-heading"} border-brand font-semibold`
                      : `text-secondary ${accent ? "hover:text-brand" : "hover:text-heading"} border-transparent`
                  }`}
                >
                  <TabIcon className="w-3.5 h-3.5" />
                  {label}
                  {badge && (
                    <span className="text-2xs font-bold px-1 rounded bg-brand/20 text-brand">
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* DSA Tutor Chat (lazy-loaded on first tab open, then kept mounted) */}
          {hasOpenedChat && (
            <div
              className={`flex-1 h-full overflow-hidden ${
                leftTab === "teacher" ? "flex flex-col" : "hidden"
              }`}
            >
              <Suspense
                fallback={
                  <div className="flex-1 flex flex-col items-center justify-center gap-2 text-xs text-secondary">
                    <Spinner size="md" />
                    <span>Loading DSA Tutor...</span>
                  </div>
                }
              >
                <ChatInterface
                  problem={problem}
                  currentCode={code}
                  language={selectedLanguage}
                  onNavigateToLogin={() => navigate("/login")}
                />
              </Suspense>
            </div>
          )}

          <div
            className={`flex-1 overflow-y-auto p-5 space-y-5 ${
              leftTab !== "teacher" ? "block" : "hidden"
            }`}
          >
            {leftTab === "description" && <ProblemDescription problem={problem} />}
            {leftTab === "editorial" && (
              <ProblemEditorial
                problem={problem}
                solutionVideo={solutionVideo}
                isLoadingVideo={isLoadingVideo}
              />
            )}
            {leftTab === "submissions" && (
              <SubmissionHistory
                isAuthenticated={isAuthenticated}
                isLoadingSubmissions={isLoadingSubmissions}
                submissionsList={submissionsList}
              />
            )}
          </div>
        </div>

        {/* Right Workbench: Monaco Editor & Test Runner */}
        <div className="w-full md:w-1/2 flex flex-col bg-panel rounded-lg border border-border overflow-hidden shadow-xs">
          <CodeEditorPane
            selectedLanguage={selectedLanguage}
            code={code}
            onLanguageChange={handleLanguageChange}
            onCodeChange={handleCodeChange}
            onResetClick={() => problem && setIsResetModalOpen(true)}
          />

          <TestRunnerPanel
            visibleTestCases={problem.visibleTestCases}
            consoleTab={consoleTab}
            onTabChange={setConsoleTab}
            activeTestCaseIndex={activeTestCaseIndex}
            onSelectTestCase={setActiveTestCaseIndex}
            isRunning={isRunning}
            isSubmitting={isSubmitting}
            actionError={actionError}
            submissionResult={submissionResult}
            runResult={runResult}
          />
        </div>
      </div>

      <ConfirmModal
        isOpen={isResetModalOpen}
        title="Reset Code Template"
        message={`Are you sure you want to reset your ${selectedLanguage.toUpperCase()} code to the starter template? All of your unsaved edits in ${selectedLanguage.toUpperCase()} will be permanently lost.`}
        confirmText="Reset to Starter"
        cancelText="Cancel"
        variant="warning"
        onConfirm={executeResetCode}
        onCancel={() => setIsResetModalOpen(false)}
      />
    </div>
  );
}
