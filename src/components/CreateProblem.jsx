import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useForm, useFieldArray, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { ChevronLeft, AlertCircle, AlertTriangle, FileCode } from "lucide-react";
import { createProblem } from "../store/problemSlice";
import { createProblemSchema } from "../schemas/problemSchema";
import { Alert, Button } from "./ui";
import TestCaseFieldArray from "./admin/TestCaseFieldArray";
import CodeTemplatesSection from "./admin/CodeTemplatesSection";
import JsonImportModal from "./admin/JsonImportModal";

export default function CreateProblem() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(createProblemSchema),
    defaultValues: {
      title: "",
      description: "",
      difficulty: "easy",
      tags: "",
      visibleTestCases: [
        { input: "", output: "", explanation: "" },
        { input: "", output: "", explanation: "" },
      ],
      hiddenTestCases: [
        { input: "", output: "" },
        { input: "", output: "" },
      ],
      pythonRefCode: "",
      pythonStartCode: "",
      cppRefCode: "",
      cppStartCode: "",
    },
    mode: "onTouched",
  });

  const {
    fields: visibleFields,
    append: appendVisible,
    remove: removeVisible,
  } = useFieldArray({ control, name: "visibleTestCases" });

  const {
    fields: hiddenFields,
    append: appendHidden,
    remove: removeHidden,
  } = useFieldArray({ control, name: "hiddenTestCases" });

  const [activeLangTab, setActiveLangTab] = useState("python");
  const pythonRefCodeValue = useWatch({ control, name: "pythonRefCode" });
  const cppRefCodeValue = useWatch({ control, name: "cppRefCode" });

  const [isJsonModalOpen, setIsJsonModalOpen] = useState(false);
  const [jsonInput, setJsonInput] = useState("");
  const [jsonError, setJsonError] = useState(null);

  const [errorMessage, setErrorMessage] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  if (!isAuthenticated || user?.role !== "admin") {
    return (
      <div className="max-w-md mx-auto my-20 p-8 bg-panel rounded-xl border border-border text-center space-y-4">
        <div className="w-12 h-12 bg-rose-500/10 text-hard rounded-full flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-base font-bold text-white">Access Denied</h2>
          <p className="text-xs text-gray-400 mt-1">
            You must be signed in with an admin account to create problems.
          </p>
        </div>
        <Button variant="primary" size="md" onClick={() => navigate("/")} className="rounded-full">
          Return to Problems
        </Button>
      </div>
    );
  }

  const handleApplyJson = () => {
    try {
      setJsonError(null);
      const parsed = JSON.parse(jsonInput.trim());

      let tagsStr = "";
      if (Array.isArray(parsed.tags)) {
        tagsStr = parsed.tags.join(", ");
      } else if (typeof parsed.tags === "string") {
        tagsStr = parsed.tags;
      }

      const visCases =
        Array.isArray(parsed.visibleTestCases) && parsed.visibleTestCases.length > 0
          ? parsed.visibleTestCases.map((tc) => ({
              input: tc.input || "",
              output: tc.output || "",
              explanation: tc.explanation || "",
            }))
          : [
              { input: "", output: "", explanation: "" },
              { input: "", output: "", explanation: "" },
            ];

      const hidCases =
        Array.isArray(parsed.hiddenTestCases) && parsed.hiddenTestCases.length > 0
          ? parsed.hiddenTestCases.map((tc) => ({
              input: tc.input || "",
              output: tc.output || "",
            }))
          : [
              { input: "", output: "" },
              { input: "", output: "" },
            ];

      let pyRef = "";
      let pyStart = "";
      let cppRef = "";
      let cppStart = "";

      if (Array.isArray(parsed.referenceSolution)) {
        parsed.referenceSolution.forEach((sol) => {
          const lang = sol.language?.toLowerCase();
          if (lang === "python") pyRef = sol.completeCode || "";
          if (lang === "cpp" || lang === "c++") cppRef = sol.completeCode || "";
        });
      }

      if (Array.isArray(parsed.startCode)) {
        parsed.startCode.forEach((sc) => {
          const lang = sc.language?.toLowerCase();
          if (lang === "python") pyStart = sc.initialCode || "";
          if (lang === "cpp" || lang === "c++") cppStart = sc.initialCode || "";
        });
      }

      reset({
        title: parsed.title || "",
        description: parsed.description || "",
        difficulty: parsed.difficulty?.toLowerCase() || "easy",
        tags: tagsStr,
        visibleTestCases: visCases,
        hiddenTestCases: hidCases,
        pythonRefCode: pyRef,
        pythonStartCode: pyStart,
        cppRefCode: cppRef,
        cppStartCode: cppStart,
      });

      setIsJsonModalOpen(false);
      setJsonInput("");
      toast.success("Problem JSON imported successfully!");
    } catch (err) {
      setJsonError("Invalid JSON: " + err.message);
    }
  };

  const onSubmit = async (data) => {
    setErrorMessage(null);
    setSuccessMessage(null);

    const tagsArray = (data.tags || "")
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    const validVisibleCases = data.visibleTestCases.map((tc) => ({
      input: tc.input.trim(),
      output: tc.output.trim(),
      explanation: tc.explanation?.trim() || "Example test case",
    }));

    const validHiddenCases = data.hiddenTestCases.map((tc) => ({
      input: tc.input.trim(),
      output: tc.output.trim(),
    }));

    const referenceSolution = [];
    const startCode = [];

    if (data.pythonRefCode?.trim()) {
      referenceSolution.push({ language: "python", completeCode: data.pythonRefCode });
      startCode.push({
        language: "python",
        initialCode: data.pythonStartCode?.trim() || data.pythonRefCode,
      });
    }

    if (data.cppRefCode?.trim()) {
      referenceSolution.push({ language: "cpp", completeCode: data.cppRefCode });
      startCode.push({
        language: "cpp",
        initialCode: data.cppStartCode?.trim() || data.cppRefCode,
      });
    }

    const payload = {
      title: data.title.trim(),
      description: data.description.trim(),
      difficulty: data.difficulty.toLowerCase().trim(),
      tags: tagsArray,
      visibleTestCases: validVisibleCases,
      hiddenTestCases: validHiddenCases,
      referenceSolution,
      startCode,
    };

    const result = await dispatch(createProblem(payload));

    if (createProblem.fulfilled.match(result)) {
      const msg = "Problem created and verified successfully!";
      setSuccessMessage(msg);
      toast.success(msg);
      navigate("/admin");
    } else {
      const errMsg =
        typeof result.payload === "string"
          ? result.payload
          : "Failed to create problem. Verify reference solution passes all test cases.";
      setErrorMessage(errMsg);
      toast.error(errMsg);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-border">
        <button
          type="button"
          onClick={() => navigate("/admin")}
          className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Admin Panel</span>
        </button>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            setJsonError(null);
            setIsJsonModalOpen(true);
          }}
        >
          <FileCode className="w-3.5 h-3.5 text-brand" />
          <span>Import JSON</span>
        </Button>
      </div>

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Create New Problem</h1>
        <p className="text-xs text-gray-400 mt-1">
          Add problem description, 2 visible examples, 2 hidden test cases, and reference solution.
        </p>
      </div>

      {successMessage && <Alert variant="success">{successMessage}</Alert>}
      {errorMessage && <Alert variant="error">{errorMessage}</Alert>}

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="bg-panel p-6 sm:p-7 rounded-xl border border-border space-y-6 text-xs"
      >
        {/* Title and Difficulty */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2 space-y-1">
            <label htmlFor="create-problem-title" className="text-gray-300 font-medium">
              Problem Title *
            </label>
            <input
              id="create-problem-title"
              type="text"
              placeholder="e.g. Valid Parentheses"
              {...register("title")}
              className={`w-full h-8 px-3 bg-panel-subtle border rounded text-white focus:outline-none transition-colors ${
                errors.title
                  ? "border-rose-500 focus:border-rose-500"
                  : "border-border focus:border-brand"
              }`}
            />
            {errors.title && (
              <p className="text-[11px] text-hard flex items-center gap-1 mt-0.5">
                <AlertCircle className="w-3 h-3 shrink-0" />
                {errors.title.message}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <label htmlFor="create-problem-difficulty" className="text-gray-300 font-medium">
              Difficulty *
            </label>
            <select
              id="create-problem-difficulty"
              {...register("difficulty")}
              className={`w-full h-8 px-2 bg-panel-subtle border rounded text-white focus:outline-none capitalize cursor-pointer transition-colors ${
                errors.difficulty
                  ? "border-rose-500 focus:border-rose-500"
                  : "border-border focus:border-brand"
              }`}
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
            {errors.difficulty && (
              <p className="text-[11px] text-hard flex items-center gap-1 mt-0.5">
                <AlertCircle className="w-3 h-3 shrink-0" />
                {errors.difficulty.message}
              </p>
            )}
          </div>
        </div>

        {/* Description */}
        <div className="space-y-1">
          <label htmlFor="create-problem-description" className="text-gray-300 font-medium">
            Description & Constraints *
          </label>
          <textarea
            id="create-problem-description"
            rows={5}
            placeholder="Problem description, input/output specifications, constraints..."
            {...register("description")}
            className={`w-full p-3 bg-panel-subtle border rounded text-white leading-relaxed focus:outline-none transition-colors ${
              errors.description
                ? "border-rose-500 focus:border-rose-500"
                : "border-border focus:border-brand"
            }`}
          />
          {errors.description && (
            <p className="text-[11px] text-hard flex items-center gap-1 mt-0.5">
              <AlertCircle className="w-3 h-3 shrink-0" />
              {errors.description.message}
            </p>
          )}
        </div>

        {/* Tags */}
        <div className="space-y-1">
          <label htmlFor="create-problem-tags" className="text-gray-300 font-medium">
            Topic Tags (comma-separated)
          </label>
          <input
            id="create-problem-tags"
            type="text"
            placeholder="e.g. stack, string, hash-table"
            {...register("tags")}
            className="w-full h-8 px-3 bg-panel-subtle border border-border rounded text-white focus:outline-none focus:border-brand"
          />
        </div>

        <TestCaseFieldArray
          title="Visible Test Cases"
          name="visibleTestCases"
          caseLabelPrefix="Visible Case"
          addLabel="Add Visible Case"
          fields={visibleFields}
          errors={errors}
          register={register}
          onAdd={() => appendVisible({ input: "", output: "", explanation: "" })}
          onRemove={removeVisible}
          hasExplanation
        />

        <TestCaseFieldArray
          title="Hidden Test Cases"
          name="hiddenTestCases"
          caseLabelPrefix="Hidden Case"
          addLabel="Add Hidden Case"
          fields={hiddenFields}
          errors={errors}
          register={register}
          onAdd={() => appendHidden({ input: "", output: "" })}
          onRemove={removeHidden}
          inputLabel="Hidden Input *"
          outputLabel="Hidden Expected Output *"
        />

        <CodeTemplatesSection
          activeLangTab={activeLangTab}
          onTabChange={setActiveLangTab}
          pythonRefCodeValue={pythonRefCodeValue}
          cppRefCodeValue={cppRefCodeValue}
          refCodeError={errors.pythonRefCode?.message}
          register={register}
        />

        <div className="pt-4 border-t border-border flex items-center justify-end gap-3">
          <Button variant="secondary" size="md" onClick={() => navigate("/admin")}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="md" isLoading={isSubmitting}>
            <span>{isSubmitting ? "Creating..." : "Create Problem"}</span>
          </Button>
        </div>
      </form>

      <JsonImportModal
        isOpen={isJsonModalOpen}
        jsonInput={jsonInput}
        jsonError={jsonError}
        onChangeInput={setJsonInput}
        onApply={handleApplyJson}
        onClose={() => setIsJsonModalOpen(false)}
      />
    </div>
  );
}
