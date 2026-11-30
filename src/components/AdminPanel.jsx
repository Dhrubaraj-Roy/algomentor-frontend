import React, { useState, useEffect, useMemo, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { ShieldCheck, Plus, AlertTriangle } from "lucide-react";
import ConfirmModal from "./ConfirmModal";
import VideoUploadModal from "./VideoUploadModal";
import AdminStatsCards from "./admin/AdminStatsCards";
import AdminProblemTable from "./admin/AdminProblemTable";
import AdminProblemModal from "./admin/AdminProblemModal";
import { Alert, Button } from "./ui";
import {
  getAllProblems,
  deleteProblem,
  createProblem,
  updateProblem,
  setPage,
} from "../store/problemSlice";
import { fetchProblemById } from "../lib/api";

const INITIAL_FORM_DATA = {
  title: "",
  description: "",
  difficulty: "easy",
  tags: "",
  visibleTestCases: [{ input: "", output: "", explanation: "" }],
  hiddenTestCases: [{ input: "", output: "" }],
  refLanguage: "python",
  refCode: "",
};

export default function AdminPanel() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const { problems, pagination, isLoading } = useSelector((state) => state.problems);

  const [searchTerm, setSearchTerm] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState("all");

  const [modalMode, setModalMode] = useState("update");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProblemId, setEditingProblemId] = useState(null);

  const [videoModalProblem, setVideoModalProblem] = useState(null);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);

  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    problemId: null,
    problemTitle: "",
  });
  const [isDeleting, setIsDeleting] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [adminError, setAdminError] = useState(null);
  const [adminSuccess, setAdminSuccess] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM_DATA);
  const successTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (successTimerRef.current) {
        clearTimeout(successTimerRef.current);
      }
    };
  }, []);

  const showTransientSuccess = (message) => {
    setAdminSuccess(message);
    if (successTimerRef.current) {
      clearTimeout(successTimerRef.current);
    }
    successTimerRef.current = setTimeout(() => {
      setAdminSuccess(null);
    }, 4000);
  };

  useEffect(() => {
    const promise = dispatch(getAllProblems({ page: pagination.page, limit: pagination.limit }));
    return () => promise.abort();
  }, [dispatch, pagination.page, pagination.limit]);

  const stats = useMemo(() => {
    const total = pagination.totalProblems || problems.length;
    const easy = problems.filter((p) => p.difficulty?.toLowerCase() === "easy").length;
    const medium = problems.filter((p) => p.difficulty?.toLowerCase() === "medium").length;
    const hard = problems.filter((p) => p.difficulty?.toLowerCase() === "hard").length;
    return { total, easy, medium, hard };
  }, [problems, pagination.totalProblems]);

  const filteredProblems = useMemo(() => {
    return problems.filter((prob) => {
      if (
        difficultyFilter !== "all" &&
        prob.difficulty?.toLowerCase() !== difficultyFilter.toLowerCase()
      ) {
        return false;
      }
      if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase();
        const matchesTitle = prob.title?.toLowerCase().includes(term);
        const matchesTags = prob.tags?.some((t) => t.toLowerCase().includes(term));
        if (!matchesTitle && !matchesTags) return false;
      }
      return true;
    });
  }, [problems, searchTerm, difficultyFilter]);

  if (!isAuthenticated || user?.role !== "admin") {
    return (
      <div className="max-w-md mx-auto my-20 p-8 bg-panel rounded-xl border border-border text-center space-y-4">
        <div className="w-12 h-12 bg-hard/10 text-hard rounded-full flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-base font-bold text-heading">Access Denied</h2>
          <p className="text-xs text-secondary mt-1">
            Only users with administrative privileges can access the Admin Dashboard.
          </p>
        </div>
        <Button variant="primary" size="md" onClick={() => navigate("/")} className="rounded-full">
          Return to Problems
        </Button>
      </div>
    );
  }

  const handleOpenUpdateModal = async (prob) => {
    setModalMode("update");
    setEditingProblemId(prob._id);
    setAdminError(null);

    const initialVisCases =
      Array.isArray(prob.visibleTestCases) && prob.visibleTestCases.length > 0
        ? prob.visibleTestCases.map((tc) => ({
            input: tc.input || "",
            output: tc.output || "",
            explanation: tc.explanation || "",
          }))
        : [
            { input: "", output: "", explanation: "" },
            { input: "", output: "", explanation: "" },
          ];

    const initialHidCases =
      Array.isArray(prob.hiddenTestCases) && prob.hiddenTestCases.length > 0
        ? prob.hiddenTestCases.map((tc) => ({
            input: tc.input || "",
            output: tc.output || "",
          }))
        : [
            { input: "", output: "" },
            { input: "", output: "" },
          ];

    setFormData({
      title: prob.title || "",
      description: prob.description || "",
      difficulty: prob.difficulty?.toLowerCase() || "easy",
      tags: Array.isArray(prob.tags) ? prob.tags.join(", ") : prob.tags || "",
      visibleTestCases: initialVisCases,
      hiddenTestCases: initialHidCases,
      refLanguage:
        prob.referenceSolution?.[0]?.language || prob.startCode?.[0]?.language || "python",
      refCode: prob.referenceSolution?.[0]?.completeCode || prob.startCode?.[0]?.initialCode || "",
    });

    setIsModalOpen(true);

    try {
      const fullProblem = await fetchProblemById(prob._id);
      if (fullProblem) {
        const fullVisCases =
          Array.isArray(fullProblem.visibleTestCases) && fullProblem.visibleTestCases.length > 0
            ? fullProblem.visibleTestCases.map((tc) => ({
                input: tc.input || "",
                output: tc.output || "",
                explanation: tc.explanation || "",
              }))
            : initialVisCases;

        const fullHidCases =
          Array.isArray(fullProblem.hiddenTestCases) && fullProblem.hiddenTestCases.length > 0
            ? fullProblem.hiddenTestCases.map((tc) => ({
                input: tc.input || "",
                output: tc.output || "",
              }))
            : initialHidCases;

        setFormData((prev) => ({
          ...prev,
          title: fullProblem.title ?? prev.title,
          description: fullProblem.description ?? prev.description,
          difficulty: fullProblem.difficulty?.toLowerCase() ?? prev.difficulty,
          tags: Array.isArray(fullProblem.tags) ? fullProblem.tags.join(", ") : prev.tags,
          visibleTestCases: fullVisCases,
          hiddenTestCases: fullHidCases,
          refLanguage:
            fullProblem.referenceSolution?.[0]?.language ||
            fullProblem.startCode?.[0]?.language ||
            prev.refLanguage,
          refCode:
            fullProblem.referenceSolution?.[0]?.completeCode ||
            fullProblem.startCode?.[0]?.initialCode ||
            prev.refCode,
        }));
      }
    } catch (_) {}
  };

  const executeDeleteProblem = async () => {
    if (!deleteModal.problemId) return;

    setIsDeleting(true);
    setAdminError(null);
    setAdminSuccess(null);

    const result = await dispatch(deleteProblem(deleteModal.problemId));
    setIsDeleting(false);

    if (deleteProblem.fulfilled.match(result)) {
      const msg = `Problem "${deleteModal.problemTitle}" deleted successfully.`;
      showTransientSuccess(msg);
      toast.success(msg);
    } else {
      const errMsg = result.payload || "Failed to delete problem.";
      setAdminError(errMsg);
      toast.error(errMsg);
    }

    setDeleteModal({ isOpen: false, problemId: null, problemTitle: "" });
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setAdminError(null);
    setAdminSuccess(null);

    const tagsArray = formData.tags
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    const validVisible = formData.visibleTestCases
      .filter((tc) => tc.input?.trim() !== "" || tc.output?.trim() !== "")
      .map((tc) => ({
        input: tc.input,
        output: tc.output,
        explanation: tc.explanation || "Example test case",
      }));

    const validHidden = formData.hiddenTestCases
      .filter((tc) => tc.input?.trim() !== "" || tc.output?.trim() !== "")
      .map((tc) => ({
        input: tc.input,
        output: tc.output,
      }));

    const basePayload = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      difficulty: formData.difficulty.toLowerCase(),
      tags: tagsArray,
      visibleTestCases: validVisible,
      hiddenTestCases: validHidden,
    };

    if (modalMode === "create") {
      const payload = {
        ...basePayload,
        referenceSolution: [{ language: formData.refLanguage, completeCode: formData.refCode }],
        startCode: [{ language: formData.refLanguage, initialCode: formData.refCode }],
      };

      const result = await dispatch(createProblem(payload));
      setIsSubmitting(false);

      if (createProblem.fulfilled.match(result)) {
        showTransientSuccess("Problem created successfully!");
        setIsModalOpen(false);
      } else {
        setAdminError(
          typeof result.payload === "string"
            ? result.payload
            : "Failed to create problem. Please verify reference code and inputs."
        );
      }
      return;
    }

    const payload = {
      ...basePayload,
      referenceSolution: formData.refCode
        ? [{ language: formData.refLanguage, completeCode: formData.refCode }]
        : undefined,
      startCode: formData.refCode
        ? [{ language: formData.refLanguage, initialCode: formData.refCode }]
        : undefined,
    };

    const result = await dispatch(updateProblem({ id: editingProblemId, problemData: payload }));
    setIsSubmitting(false);

    if (updateProblem.fulfilled.match(result)) {
      showTransientSuccess("Problem updated successfully!");
      setIsModalOpen(false);
    } else {
      setAdminError(
        typeof result.payload === "string" ? result.payload : "Failed to update problem."
      );
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6">
      {/* Top Admin Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-border">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-brand/10 text-brand border border-brand/30 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              Admin
            </span>
            <span className="text-xs text-secondary">{user?.emailId || user?.email}</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-heading">Problem Management</h1>
          <p className="text-xs text-secondary mt-0.5">
            Create new challenges, edit problem definitions, or manage solution videos.
          </p>
        </div>

        <div className="flex items-center gap-2.5 text-xs">
          <Button variant="secondary" size="sm" onClick={() => navigate("/")}>
            View Public Catalog
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate("/problem/create")}
            className="rounded-full"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Problem</span>
          </Button>
        </div>
      </div>

      {adminSuccess && (
        <Alert variant="success" onDismiss={() => setAdminSuccess(null)}>
          {adminSuccess}
        </Alert>
      )}
      {adminError && (
        <Alert variant="error" onDismiss={() => setAdminError(null)}>
          {adminError}
        </Alert>
      )}

      <AdminStatsCards stats={stats} />

      <AdminProblemTable
        problems={problems}
        filteredProblems={filteredProblems}
        pagination={pagination}
        onPageChange={(nextPage) => dispatch(setPage(nextPage))}
        isLoading={isLoading}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        difficultyFilter={difficultyFilter}
        onDifficultyChange={setDifficultyFilter}
        onSelectProblem={(id) => navigate(`/problem/${id}`)}
        onEditProblem={handleOpenUpdateModal}
        onManageVideo={(prob) => {
          setVideoModalProblem(prob);
          setIsVideoModalOpen(true);
        }}
        onDeleteProblem={(problemId, problemTitle) =>
          setDeleteModal({ isOpen: true, problemId, problemTitle })
        }
      />

      <AdminProblemModal
        isOpen={isModalOpen}
        modalMode={modalMode}
        formData={formData}
        setFormData={setFormData}
        adminError={adminError}
        isSubmitting={isSubmitting}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleFormSubmit}
      />

      <VideoUploadModal
        isOpen={isVideoModalOpen}
        problem={videoModalProblem}
        onClose={() => setIsVideoModalOpen(false)}
        onVideoUpdated={() => dispatch(getAllProblems())}
      />

      <ConfirmModal
        isOpen={deleteModal.isOpen}
        title="Delete Problem"
        message={
          <>
            Are you sure you want to delete{" "}
            <span className="font-semibold text-heading">"{deleteModal.problemTitle}"</span>? This
            action is permanent and cannot be undone. All user submissions and video solutions for
            this problem will also be affected.
          </>
        }
        confirmText="Delete Problem"
        cancelText="Cancel"
        variant="danger"
        isLoading={isDeleting}
        onConfirm={executeDeleteProblem}
        onCancel={() =>
          !isDeleting && setDeleteModal({ isOpen: false, problemId: null, problemTitle: "" })
        }
      />
    </div>
  );
}
