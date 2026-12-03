export const CODE_LANGUAGES = [
  { id: "python", label: "Python3" },
  { id: "cpp", label: "C++" },
];

export const DEFAULT_CODE_TEMPLATES = {
  python: `# Write your solution here\n`,
  cpp: `#include <iostream>\n#include <vector>\n#include <string>\n\nusing namespace std;\n\n// Write your solution here\n`,
};

export const getDefaultTemplate = (lang) =>
  DEFAULT_CODE_TEMPLATES[lang] || DEFAULT_CODE_TEMPLATES.python;

export const getStarterCodeForLang = (problemObj, lang) => {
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
