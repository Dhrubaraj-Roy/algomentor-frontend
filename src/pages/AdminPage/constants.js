export const INITIAL_ADMIN_FORM_DATA = {
  title: "",
  description: "",
  difficulty: "easy",
  tags: "",
  visibleTestCases: [{ input: "", output: "", explanation: "" }],
  hiddenTestCases: [{ input: "", output: "" }],
  refLanguage: "python",
  refCode: "",
};

export const ADMIN_STAT_ITEMS = [
  {
    key: "total",
    label: "Total Problems",
    labelClass: "text-secondary",
    valueClass: "text-heading",
  },
  { key: "easy", label: "Easy", labelClass: "text-easy", valueClass: "text-easy" },
  { key: "medium", label: "Medium", labelClass: "text-medium", valueClass: "text-medium" },
  { key: "hard", label: "Hard", labelClass: "text-hard", valueClass: "text-hard" },
];
