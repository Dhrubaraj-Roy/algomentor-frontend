# AlgoMentor - Frontend

[![AlgoMentor](https://img.shields.io/badge/AlgoMentor-3FB950?style=for-the-badge&logoColor=black)](https://github.com/Dhrubaraj-Roy/algomentor-frontend)
[![Live Demo](https://img.shields.io/badge/Live_Demo-F38020?style=for-the-badge&logo=cloudflarepages&logoColor=white)](http://algomentor-frontend.pages.dev/)
[![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Redux Toolkit](https://img.shields.io/badge/Redux_Toolkit-764ABC?style=for-the-badge&logo=redux&logoColor=white)](https://redux-toolkit.js.org/)
[![Vite](https://img.shields.io/badge/Vite_8-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![React Router](https://img.shields.io/badge/React_Router_7-CA4245?style=for-the-badge&logo=reactrouter&logoColor=white)](https://reactrouter.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![React Hook Form](https://img.shields.io/badge/React_Hook_Form-EC5990?style=for-the-badge&logo=reacthookform&logoColor=white)](https://react-hook-form.com/)
[![Zod](https://img.shields.io/badge/Zod-3E67B1?style=for-the-badge&logo=zod&logoColor=white)](https://zod.dev/)
[![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)
[![ESLint](https://img.shields.io/badge/ESLint-4B32C3?style=for-the-badge&logo=eslint&logoColor=white)](https://eslint.org/)
[![Prettier](https://img.shields.io/badge/Prettier-F7B93E?style=for-the-badge&logo=prettier&logoColor=black)](https://prettier.io/)
[![Axios](https://img.shields.io/badge/Axios-5A29E4?style=for-the-badge&logo=axios&logoColor=white)](https://axios-http.com/)
[![Monaco Editor](https://img.shields.io/badge/Monaco_Editor-1E1E1E?style=for-the-badge&logo=visualstudiocode&logoColor=007ACC)](https://microsoft.github.io/monaco-editor/)
[![Cloudinary](https://img.shields.io/badge/Cloudinary-3448C5?style=for-the-badge&logo=cloudinary&logoColor=white)](https://cloudinary.com/)
[![JavaScript](https://img.shields.io/badge/JavaScript-ESM-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

This is the frontend for the full-stack AlgoMentor platform, built step by step using **React 19**, **Vite**, **React Router 7**, **Tailwind CSS 4**, **Redux Toolkit**, and **React Hook Form with Zod**. It connects seamlessly with the AlgoMentor backend for authentication, coding problem solving, and real-time code evaluation.


Live Demo:
http://algomentor-frontend.pages.dev/

Backend Repository:
GitHub - https://github.com/Dhrubaraj-Roy/algomentor-backend

---

## Project Timeline and Progress Log

I am documenting my progress with dates as I build each part of the frontend step by step.

### Milestone 1: Frontend Initialization, Vite Setup & daisyUI Styling
- Date: November 2, 2026
- What I completed:
  1. Initialized the frontend repository with Vite and React 19 in ESM (`"type": "module"`).
  2. Integrated Tailwind CSS 4 with `@tailwindcss/vite` and daisyUI 5, eliminating obsolete PostCSS and `tailwind.config.js` configuration files.
  3. Configured the default dark theme in `index.html` (`data-theme="dark"`) with responsive full-height layout containers.
  4. Configured development proxy in `vite.config.js` to route `/api/*` requests directly to the backend Express server at `http://localhost:3000`, resolving CORS obstacles and ensuring smooth HTTP-only cookie exchange during local testing.
  5. Configured `.gitignore` and `.env.example` following production best practices.

### Milestone 2: Schema Validation & Signup Page Implementation
- Date: November 2, 2026
- What I completed:
  1. Created a centralized validation module `src/schemas/authSchema.js` using **Zod**.
  2. Implemented `signupSchema` with strict input validation aligned with the backend's `validateSignUpData` rules:
     - `firstName`: Required, trimmed non-empty string.
     - `email`: Required, validated against standard email syntax.
     - `password`: Enforces minimum 8 characters, at least one lowercase letter, one uppercase letter, one digit, and one special character (matching `validator.isStrongPassword` on the backend).
  3. Installed and connected `@hookform/resolvers` and `react-hook-form` for minimal, zero-lag form state management.
  4. Designed and created the Signup component (`src/components/Signup.jsx`) containing only three inputs: **First Name**, **Email**, and **Password**.
  5. Implemented interactive features including show/hide password visibility toggle, clear inline error messages, a daisyUI loading spinner during submission, and responsive error/success alerts.
  6. Built `src/lib/api.js` using Axios with `withCredentials: true` to call `POST /register` with payload mapping (`firstName`, `emailId`, `password`).

### Milestone 3: Login Page Implementation & Auth State Management
- Date: November 2, 2026
- What I completed:
  1. Added `loginSchema` to `src/schemas/authSchema.js` requiring a valid email address and password.
  2. Created the Login component (`src/components/Login.jsx`) utilizing daisyUI cards, form-control inputs, and icons.
  3. Added `loginUser`, `logoutUser`, and `getProfile` API functions to `src/lib/api.js` for `POST /login`, `POST /logout`, and `GET /profile`.
  4. Updated `src/App.jsx` with a modern top navigation bar and an authentication view switcher allowing one-click toggling between **Sign In** and **Sign Up**.
  5. Built an authenticated dashboard preview displaying the logged-in user's name, email, role badge, and a functional logout trigger that calls the backend logout endpoint.
  6. Verified complete production build with `npm run build` with 0 warnings or errors.

### Milestone 4: Redux Toolkit State Management, Axios Thunks & Auto-Redirect on Signup
- Date: November 4, 2026
- What I completed:
  1. Integrated `@reduxjs/toolkit` and `react-redux` for centralized, predictable authentication state management.
  2. Configured the global Redux store in `src/store/index.js` and wrapped the application tree with `<Provider store={store}>` in `src/main.jsx`.
  3. Created `src/store/authSlice.js` with 4 asynchronous Axios thunks configured with `{ withCredentials: true }`:
     - `registerUser`: Sends registration payload to `POST /register`, automatically storing user info and setting `isAuthenticated = true` on success.
     - `loginUser`: Authenticates credentials against `POST /login` and handles rejection with backend error message forwarding.
     - `checkAuth`: Hits `GET /check` on startup to detect active sessions cleanly without throwing client-side console errors.
     - `logoutUser`: Hits `POST /logout` to trigger server-side Redis token blacklisting and resets client auth state.
  4. Dispatched `checkAuth()` in `src/App.jsx` on mount to maintain persistent user sessions across browser refreshes.
  5. Enhanced signup workflow: newly registered users now automatically redirect to the home page upon account creation with zero manual login required.
  6. Resolved component unmounting on submission by separating `isCheckingAuth` from action `isLoading`, keeping forms mounted and displaying inline "Invalid credentials" error alerts seamlessly.
  7. Configured auto-clearing for error alerts when the user edits email or password inputs.
  8. Embedded SVG favicon in `index.html` to eliminate 404 console errors.

### Milestone 5: Problem Browsing Homepage, Dynamic Multi-Filtering & Solved Tracking
- Date: November 5, 2026
- What I completed:
  1. Built the `problems` Redux slice (`src/store/problemSlice.js`) with two asynchronous Axios thunks:
     - `getAllProblems`: Calls `GET /problem/all` to fetch the complete coding problem collection with limit support.
     - `getSolvedProblems`: Calls `GET /problem/solved` with `{ withCredentials: true }` to retrieve unique problems solved by the logged-in user.
  2. Configured dynamic filtering state: status (`"all"` / `"solved"`), difficulty (`"all"` / `"easy"` / `"medium"` / `"hard"`), tag (`"all"` / dynamic string), and search query.
  3. Created the comprehensive Homepage component (`src/components/Home.jsx`):
     - **Filter 1 (Status)**: Toggle between "All Problems" and "Solved Problems", leveraging an $O(1)$ `useMemo` hash Set of solved problem IDs to instantly detect solved status.
     - **Filter 2 (Difficulty)**: Dropdown filter for All Difficulties, Easy, Medium, and Hard with color-coded daisyUI badges.
     - **Filter 3 (Tags)**: Dynamically extracts all unique tags from the problem database (e.g. `#array`, `#string`, `#hash-table`) and populates both the filter dropdown and interactive clickable tag pills in the problem table.
     - **Real-Time Search Bar**: Live filtering across problem titles and tags.
     - **Stats Progress Widget**: Displays total solved count and an animated radial progress bar (`solvedCount / totalCount`).
     - **Problem Table**: Responsive zebra table showing status checkmarks (green `CheckCircle2` for solved vs gray `Circle` for unsolved), difficulty badges, tag pills, and "Solve" action buttons.
  4. Integrated the Homepage into `src/App.jsx` as the primary dashboard view while keeping problem exploration accessible to public visitors.
  5. Added `fetchAllProblems` and `fetchSolvedProblems` helper functions to `src/lib/api.js`.

### Milestone 6: Role-Based Admin Panel Routing, Problem Management & Security Safeguards
- Date: November 7, 2026
- What I completed:
  1. Enforced strict role-based routing rules in `src/App.jsx`:
     - **Admin Routing**: If the user is authenticated (`isAuthenticated === true`) and their role is admin (`user?.role === "admin"`), they automatically land on the **Admin Panel** (`currentView = "admin"`).
     - **Fallback / Home Routing**: If unauthenticated or authenticated as a standard user (`user?.role !== "admin"`), any attempt to access the Admin Panel redirects to the **Home page** (`currentView = "home"`).
     - **Post-Logout Routing**: Logging out resets the view safely back to the Home page.
  2. Created the Admin Panel component (`src/components/AdminPanel.jsx`):
     - **Security Guard**: Client-side privilege verification that immediately prevents unauthorized access and offers a return-to-home trigger.
     - **Live Platform Metrics**: Metric cards showing real-time counts for Total Challenges, Easy, Medium, and Hard problems.
     - **Problem Management Table**: Responsive table with live searching, difficulty filtering, problem descriptions, tags, and administrative Update / Delete triggers.
     - **Three Core Admin Actions**: "Create Problem" (navigates to `/problem/create`), "Update Problem" (opens modal with pre-filled fields), and "Delete Problem" (deletes challenge with confirmation).
  3. Extended Redux `problemSlice` (`src/store/problemSlice.js`) with admin actions:
     - `deleteProblem`: Dispatches `DELETE /problem/delete/:id` with `{ withCredentials: true }` and optimistic removal from state.
     - `createProblem`: Dispatches `POST /problem/create` with verified test cases and solution code.
     - `updateProblem`: Dispatches `PUT /problem/update/:id` with modified problem fields.
  4. Updated the top navigation bar to render an **ADMIN** badge, an Admin Panel / Problems switcher for administrators, and instant logout handling.

### Milestone 7: Dedicated Problem Creation Route, Multi-Test-Case Architecture & JSON Importer
- Date: November 8, 2026
- What I completed:
  1. Implemented dedicated route at `/problem/create` in `src/App.jsx` with browser History API URL synchronization (`pushState` and `popstate`) and admin-only access guards.
  2. Built the Problem Creation page (`src/components/CreateProblem.jsx`):
     - **Clean Inputs with Placeholders**: Form fields start completely blank so admins can type a new problem without deleting dummy values, while comprehensive formatting examples are placed strictly in input placeholders.
     - **Two Test Cases Requirement & Dynamic Controls**: Both visual (visible) and written (hidden) test case sections explicitly instruct: *"You have to upload two test cases."* By default, each section displays only one input with an option to add another one (`+ Add Visible Test Case` / `+ Add Hidden Test Case`).
     - **Form Validation**: Enforces that at least two visible test cases and two hidden test cases are filled before submission.
     - **Dual-Language Code (Python & C++)**: Configured tabbed interface allowing admins to provide complete reference solution code and starter templates for both Python and C++.
     - **Import / Paste JSON**: Built a modal enabling admins to paste raw challenge JSON to instantly auto-populate all form fields, test cases, and code solutions in one click.
     - **Alert Notification on Success**: Dispatches `POST /problem/create`, triggers `alert("Problem was created successfully!")`, renders an in-app DaisyUI alert banner, and redirects back to the Admin Panel.
  3. Verified complete production build with `npm run build` (0 warnings or errors).

### Milestone 8: Monaco Code Editor Integration, Problem Route & Split Workspace UI
- Date: November 8, 2026
- What I completed:
  1. Integrated `@monaco-editor/react` (v4.7.0) with dark theme (`vs-dark`), syntax highlighting, automatic responsive layout, custom tab sizing, and line numbering.
  2. Implemented dedicated problem route at `/problem/:id` in `src/App.jsx` with History API URL synchronization (`pushState` / `popstate`) so clicking any problem from the problem list routes straight to the code editor.
  3. Built the Problem Detail and Code Workspace component (`src/components/ProblemDetail.jsx`):
     - **Top Action Header**: Unified sleek bar with AlgoMentor logo, `< Problem List` back link, `Run` button, and green `Submit` button (strictly no extraneous settings or notification buttons).
     - **Split Workspace Layout**: Full-height responsive layout with independent scrolling for description and code execution.
     - **Left Panel (Problem Information)**:
       - **Description Tab**: Renders challenge title, difficulty badge, tags, problem description, and formatted example test cases with Input, Output, and Explanation.
       - **Editorial Tab**: Algorithmic intuition, step-by-step logic, time/space complexity analysis, and complete reference solution walkthrough.
       - **Submissions Tab**: Real-time table fetching the user's historical submissions from `GET /submit/:problemId` (status badge, language, runtime, memory, and date).
     - **Right Panel (Monaco Code Editor & Console Drawer)**:
       - **Language Switcher**: Toggle between Python 3 and C++ with automatic starter code population from backend `startCode` templates.
       - **Reset Code**: Restores initial starter template for the active language with confirmation guard.
       - **Bottom Drawer - Testcase Tab**: Case pill selectors (`Case 1`, `Case 2`, etc.) showing input and expected output.
       - **Bottom Drawer - Test Result Tab**: Live evaluation results from Judge0 displaying verdict (`Accepted`, `Wrong Answer`, `Runtime Error`), execution time, memory usage, and per-case output vs. expected output comparisons.
  4. Added API execution functions in `src/lib/api.js`:
     - `runCodeApi`: Calls `POST /problem/run/:problemId` to test against visible example test cases without database writes.
     - `submitCodeApi`: Calls `POST /problem/solve/:problemId` to evaluate against all test cases (visible + hidden) via Judge0 and record submission.
     - `fetchProblemSubmissionsApi`: Calls `GET /submit/:problemId` to retrieve submission history.
  5. Verified complete production build with `npm run build` (0 errors or warnings).

### Milestone 9: Universal Problem Selection, Admin Panel Solve Action & Route Guard Refinements
- Date: November 10, 2026
- What I completed:
  1. Resolved problem selection routing issue:
     - Connected `onSelectProblem` handler to problem titles in `src/components/AdminPanel.jsx` with hover styling and accessible pointer controls.
     - Added a dedicated "Solve" button with a play icon in the Admin Panel problem table actions column, allowing administrators to open problem details and the code editor directly from `/admin`.
     - Forwarded `onSelectProblem={(id) => navigate("problem", id)}` to `<AdminPanel />` in `src/App.jsx`.
  2. Refined role-based routing in `src/App.jsx`:
     - Introduced `hasHandledInitialAuthRef` to ensure administrators are routed to `/admin` upon initial login/boot without being locked out of the public problem catalog or problem details view.
     - Admins can now freely toggle between the Admin Panel, the Home problem list, and the code editor at `/problem/:id`.
  3. Identifier normalization & resilience:
     - Standardized problem identifier passing (`prob._id || prob.id`) in `src/components/Home.jsx` and `src/components/AdminPanel.jsx` to prevent silent navigation failures.
     - Updated `fetchProblemById` in `src/lib/api.js` to return `response.data?.problem || response.data` for seamless backend compatibility.
     - Added a custom dark-themed loading spinner fallback (`<Editor loading={...} />`) inside `src/components/ProblemDetail.jsx` while the Monaco Editor environment initializes.
  4. Verified full production build with `npm run build` with 0 errors.

### Milestone 10: DSA Teacher Chat Interface (daisyUI & useRef Hook)
- Date: November 12, 2026
- What I completed:
  1. Built the dedicated **DSA Teacher** (Data Structures and Algorithms) chat interface (`src/components/ChatInterface.jsx`):
     - **daisyUI Chat Component Architecture**: Utilizes official daisyUI `chat`, `chat-start`, `chat-end`, `chat-image avatar`, `chat-header`, `chat-footer`, and responsive `chat-bubble` (`chat-bubble-primary` for the DSA Teacher and `chat-bubble-neutral` for the student).
     - **useRef Hook for Latest Chat**: Implemented the React `useRef` hook (`latestChatRef`) attached to a scroll anchor that automatically scrolls the chat down to the newest message whenever new replies arrive or when the typing indicator renders.
     - **Interactive UI Elements**: Quick prompt chips for common DSA topics (time complexity, binary search, stacks & queues, dynamic programming), a real-time typing indicator (`loading loading-dots`), and a clear chat trigger.
     - **Backend-Ready Architecture**: Omitted system instructions on the frontend per architectural specifications (the backend will inject system instructions directly). Calls `sendChatMessageApi({ message, history, problemId })` in `src/lib/api.js`.
  2. Integrated the chat interface in two accessible locations:
     - **In Problem Workspace (`ProblemDetail.jsx`)**: Available as a dedicated "DSA Teacher" tab alongside Description, Editorial, and Submissions for side-by-side IDE assistance.
     - **Global Floating Widget (`App.jsx`)**: Toggleable floating button in the bottom right corner with smooth popover card.
  3. Verified complete production build with `npm run build` (0 errors or warnings).

### Milestone 11: Rude DSA Teacher AI Chatbot Context Injection & Strict Authentication
- Date: November 12, 2026
- What I completed:
  1. **Strict User Authentication on Backend (`/chat`)**:
     - Protected `POST /chat` with `userAuth` middleware in `algomentor-backend/routes/chat.js`.
     - Rejects unauthenticated requests with `401 Unauthorized` (`Authentication required. Please login.`).
     - Only authenticated users with active database accounts and valid JWT sessions can communicate with the AI.
  2. **Dynamic Context-Aware System Prompt**:
     - Implemented `buildSystemPrompt` in `algomentor-backend/controllers/chat.controller.js`.
     - Injects active problem context: `problemTitle`, `problemDescription`, and student's current code (`currentCode`) directly from the Monaco Editor.
     - Enforces the **Rude DSA Teacher** persona: sarcastic, demanding, uncompromising, calling out lazy thinking or unoptimized $O(N^2)$ approaches, while delivering 100% technically accurate Big-O analysis and algorithmic instruction.
     - Addresses student by name (`user.firstName`) from database records.
  3. **Frontend Context & Auth Enhancements**:
     - Updated `sendChatMessageApi` in `src/lib/api.js` to transmit `{ message, history, problemId, problemTitle, problemDescription, currentCode, language }`.
     - Updated `ChatInterface.jsx` with real-time auth status awareness, showing a locked state and clear sign-in warnings when unauthenticated.
     - Passed `currentCode={code}` and `language={selectedLanguage}` from Monaco editor into `ChatInterface` within `ProblemDetail.jsx`.
  4. Verified full production build with `npm run build` with 0 errors.

### Milestone 12: One-Click Code/Quote Copy, Global AI Chat State & Language Code Persistence
- Date: November 12, 2026
- What I completed:
  1. **One-Click Code & Quote Copy Formatting (`FormattedMessage.jsx`)**:
     - Built `FormattedMessage` parser component that extracts triple-backtick code blocks and blockquotes.
     - **Code Blocks**: Formatted with IDE-style dark theme (`bg-[#18181b]`), language badge (`PYTHON`, `C++`, etc.), and a dedicated one-click "Copy code" button that toggles to a green checkmark and "Copied!" for 2 seconds.
     - **Quotes**: Formatted with a left accent bar (`border-l-4 border-warning`) and a one-click "Copy quote" button.
     - Added one-click copy button in the message header to copy full message text.
     - Created bulletproof `copyToClipboard` utility with `navigator.clipboard` and `execCommand` fallback.
  2. **Global Redux Chat State (`src/store/chatSlice.js`)**:
     - Created `chatSlice` storing conversation history per channel ID (problem-specific or global).
     - Persists conversations to `localStorage` (`dsa_chat_conversations`) so discussions with the DSA Teacher survive tab switches, page reloads, and route transitions.
     - Updated `ProblemDetail.jsx` left panel tabs to toggle via CSS visibility (`hidden` vs visible) rather than conditionally unmounting, ensuring DOM state, scroll position, and active inputs never reset.
  3. **Multi-Language Code Persistence Across Switches**:
     - Upgraded `ProblemDetail.jsx` with a per-language code mapping (`codeByLanguage`) and `localStorage` caching (`code_${problemId}_${language}`).
     - When switching from Python to C++, the user's edited Python code is preserved.
     - Switching back to Python restores the exact edited code rather than resetting to default starter templates.
     - Reset Code only resets the starter template for the active language.
  4. Verified production build with `npm run build` with 0 errors.

### Milestone 13: Solution Video Upload & Management System (Cloudinary Direct Upload, 100MB Max Limit)
- Date: November 18, 2026
- What I completed:
  1. **API Integration (`src/lib/api.js`)**:
     - `getVideoUploadSignature({ problemId })`: Requests cryptographic digital signature from backend (`POST /video/create`).
     - `saveVideoMetadataApi`: Persists video metadata and triggers on-the-fly thumbnail generation (`POST /video/save`).
     - `deleteVideoApi(id)`: Purges Cloudinary video assets via `destroy` command and deletes database record (`DELETE /video/delete/:id`).
     - `fetchVideoByProblemId(problemId)`: Fetches single solution video per problem (`GET /video/problem/:problemId`).
  2. **Video Upload Modal Component (`src/components/VideoUploadModal.jsx`)**:
     - Built a comprehensive modal for administrators to manage problem solution videos.
     - **100 MB Max File Size**: Enforces client-side size validation with immediate warning alerts if exceeded.
     - **4-Step Direct Cloudinary Upload Workflow**:
       - **Step 1**: Obtains cryptographic digital signature from backend.
       - **Step 2**: Prepares `FormData` with API key, timestamp, signature, folder, and file.
       - **Step 3**: Streams video directly to Cloudinary (`uploadUrl`) with real-time percentage progress bar.
       - **Step 4**: Calls backend to save metadata and generate dynamic thumbnail.
     - **Active Video Player & Metadata**: Displays embedded HTML5 video player, duration, format, file size, and direct link.
     - **Safe Deletion**: Offers double-confirmation video deletion using Cloudinary `destroy`.
  3. **Admin Panel Integration (`src/components/AdminPanel.jsx`)**:
     - Added a dedicated "Video" action button on each problem in the management table.
     - Opens `VideoUploadModal` with problem context, refreshing catalog on video changes.
  4. **Problem Detail Editorial Video Walkthrough (`src/components/ProblemDetail.jsx`)**:
     - Integrated `fetchVideoByProblemId` into `ProblemDetail.jsx` with automatic data loading on problem mount.
     - Added conditional `VIDEO` pill badge on the Editorial tab header button whenever a solution video exists for the problem.
     - Built embedded video player card featuring HTML5 streaming, dynamic Cloudinary poster thumbnail, `HD Video` badge, formatted runtime (`MM:SS`), file size in MB, format tag, and author attribution (`Explained by {firstName}`).
     - Added loading state with DaisyUI spinner and an empty fallback card when no video has been uploaded yet, guiding users to the written editorial.
     - Added direct "Open in New Tab" external link for full-screen viewing.
  5. Verified production build with `npm run build` with 0 errors.

### Milestone 14: Production Routing, Code Splitting, Theme Tokens, Markdown/KaTeX & Zod Forms
- Date: November 23, 2026
- What I completed:
  1. **Custom Semantic Theme Tokens (`src/index.css`)**: Replaced daisyUI with Tailwind CSS 4 `@theme` design tokens (`canvas`, `panel`, `brand`, `easy`/`medium`/`hard`, `border`, and light-mode variables) and consistent dark scrollbars.
  2. **React Router 7, Guards & Error Boundary (`src/App.jsx`, `src/main.jsx`, `src/components/ErrorBoundary.jsx`, `src/components/NotFound.jsx`)**: Replaced hand-rolled History API navigation with `BrowserRouter`, `Routes`, `AdminRoute`, `GuestRoute`, `ErrorBoundary`, and a catch-all `NotFound` (`*`) route.
  3. **Code Splitting (`src/App.jsx`, `vite.config.js`)**: Lazy-loaded heavy routes and components (`ProblemDetail`, `AdminPanel`, `CreateProblem`, `Login`, `Signup`, `ChatInterface`) via `React.lazy` + `Suspense`, paired with a `vendor-react` manual chunk in `vite.config.js` so Monaco Editor only downloads on demand.
  4. **Non-Blocking Toasts & Modals (`src/components/ConfirmModal.jsx`, `sonner`)**: Replaced native browser `alert()` / `confirm()` calls with `sonner` toast notifications and a reusable `ConfirmModal`.
  5. **Network Race Protection & Request Cancellation (`src/lib/api.js`, `src/store/problemSlice.js`, `src/components/Home.jsx`, `src/components/ProblemDetail.jsx`)**: Unified Axios configuration (`10s` timeout, normalized `userMessage`, silent cancel passthrough) and added `AbortController` signal support to prevent stale responses from overwriting active views.
  6. **Rich Problem Descriptions (`src/components/ProblemDetail.jsx`)**: Added `react-markdown`, `remark-gfm`, `remark-math`, `rehype-katex`, and `katex` for formatted Markdown and mathematical formulas.
  7. **Structured Problem Creation Form (`src/components/CreateProblem.jsx`, `src/schemas/problemSchema.js`)**: Migrated problem creation to `react-hook-form` (`useFieldArray`) validated by `createProblemSchema` in Zod.

### Milestone 15: Real-Time Async Submission Evaluation (SSE + Polling Fallback)
- Date: November 27, 2026
- What I completed:
  1. **SSE & Status Polling Helpers (`src/lib/api.js`)**:
     - Added `fetchSubmissionStatusApi(submissionId)` (`GET /problem/solve/status/:submissionId`).
     - Added `waitForSubmissionResultApi(submissionId, { signal, timeoutMs, pollIntervalMs })` to listen on `EventSource` (`GET /problem/solve/events/:submissionId` with `withCredentials: true`) and automatically fall back to 1-second status polling if the stream drops or fails, with `AbortSignal` cleanup and a 45-second timeout cap.
  2. **Async `202 Accepted` Submission Flow (`src/components/ProblemDetail.jsx`)**:
     - Updated `handleSubmitCode` so `202 Accepted` (`Pending`/`Queued`) responses keep `isSubmitting` active while awaiting `waitForSubmissionResultApi(...)` instead of prematurely displaying `Pending` as a failed result.
     - Automatically refreshes `submissionsList` (`submissionsRefreshKey`) and dispatches `getSolvedProblems()` once the final verdict is `"Accepted"`.
     - Added `submitAbortRef` cleanup on unmount, problem change, or re-submission.
     - Updated the Test Result panel to show a spinner for `"Pending"`/`"Queued"` states and display `compileOutput` alongside `errorMessage`.

### Milestone 16: Obsidian Design System, Cold-Start Resilience & Edge Proxy Hardening
- Date: November 30, 2026
- What I completed:
  1. **Obsidian Theme & Semantic Design tokens (`src/index.css`, `index.html`)**:
     - Standardized Tailwind CSS 4 `@theme` tokens with `--font-sans` (`Inter`), `--font-mono` (`Fira Code`), sub-`xs` typography scale (`--text-2xs`, `--text-caption`), obsidian surface hierarchy (`#0d0d0f` canvas, `#151518` panel), emerald brand (`#3fb950`), amber-gold Medium (`#e3b341`), and crimson Hard (`#f85149`), plus `algomentor-obsidian` Monaco Editor theme.
     - Removed unused light-mode overrides and replaced hardcoded palette/raw hex classes across components.
  2. **Shared Brand & Badge Components (`src/components/Logo.jsx`, `src/components/DifficultyBadge.jsx`, `src/components/TopicTag.jsx`)**:
     - Built a custom geometric `Logo`, semantic `DifficultyBadge`, and deterministic `TopicTag` pills with consistent colors across `Home`, `ProblemDetail`, and `AdminPanel`.
  3. **Backend Cold-Start Warm-Up & Edge Proxy Hardening (`src/lib/api.js`, `src/App.jsx`, `functions/api/[[path]].js`)**:
     - Added single-flight `/health` warm-up polling (`65s` timeout) with a Sonner loading toast and automatic retry for `502`/`503`/`504` cold-start responses, plus a slow-boot hint in `App.jsx`.
     - Hardened the Cloudflare Pages `/api/*` proxy (`functions/api/[[path]].js`) to strip edge/hop headers, normalize raw `502`–`504` HTML gateway errors into structured `BACKEND_UNAVAILABLE` JSON, and log upstream errors server-side while returning generic `UPSTREAM_PROXY_ERROR` `502` responses to clients.

### Milestone 17: Testing, Linting, CI Gates, Modular Architecture & Reliability Fixes
- Date: November 30, 2026
- What I completed:
  1. **Testing, Linting & CI Quality Gates (`eslint.config.js`, `.prettierrc`, `.github/workflows/ci.yml`)**:
     - Configured ESLint v9 flat config (React Hooks, React Refresh, JSX Accessibility, Prettier compat) and Prettier formatting scripts (`lint`, `format`, `format:check`).
     - Configured Vitest + React Testing Library (`jsdom`) with `7` test suites (`28` tests) covering Zod schemas, Redux slices (`authSlice`, `problemSlice`), `api` 401/proxy behavior, `Login`, and `Home` filtering/pagination.
     - Upgraded `.github/workflows/ci.yml` to run `npm ci`, `npm run lint`, `npm test`, and `npm run build` on `push` and `pull_request` to `dev` and `main`.
  2. **Modular Component Refactor & Shared UI Primitives (`src/components/ui/`, `src/components/problem/`, `src/components/admin/`)**:
     - Extracted `Alert`, `Button`, `Input`, `Pagination`, and `Spinner` primitives under `src/components/ui/`.
     - Split `ProblemDetail.jsx` into `ProblemDescription`, `ProblemEditorial`, `SubmissionHistory`, `CodeEditorPane`, and `TestRunnerPanel`, and lazy-loaded `ChatInterface` on tab activation.
     - Split `AdminPanel.jsx` and `CreateProblem.jsx` into `AdminStatsCards`, `AdminProblemTable`, `AdminProblemModal`, `TestCaseFieldArray`, `CodeTemplatesSection`, and `JsonImportModal`, and removed legacy dual-mode navigation callback props in favor of React Router's `useNavigate()`.
  3. **Auth, Pagination, Security & Bundle Optimization (`src/lib/storage.js`, `vite.config.js`)**:
     - Added global `401` session-expiry handling in `api.js` + `App.jsx` and full `localStorage`/Redux cleanup on logout or expiry (`dsa_chat_conversations`, `code_*` drafts, `solvedProblems`).
     - Added `key={location.pathname}` on `<ErrorBoundary>`, server-driven pagination (`limit: 20` + `<Pagination />`), unmount `clearTimeout` cleanups, `rel="noopener noreferrer"` on external links, stable list keys, and `manualChunks` vendor splitting (`vendor-react`, `vendor-monaco`, `vendor-markdown`, `vendor-katex`), cutting the `ProblemDetail` chunk to `29.4 KB`.

### Milestone 18: Production Folder Architecture, Path Aliases, Modular Services/Store & Colocated Styles
- Date: December 2, 2026
- What I completed:
  1. **Path Aliases & Entry Point (`vite.config.js`, `jsconfig.json`, `index.html`, `src/index.jsx`)**:
     - Configured `@` → `src` path alias in `vite.config.js` and `jsconfig.json` to replace brittle relative imports across the codebase.
     - Updated `index.html` to mount `src/index.jsx` and streamlined `src/App.jsx` to bootstrap authentication and render `<Router />`.
  2. **Design Tokens & Theme Layer (`src/themes/`)**:
     - Split styling into `src/themes/tokens.css` (`@theme` tokens and `:root` CSS variables), `src/themes/global.css` (Tailwind v4 import and `@layer base` rules), and `src/themes/monacoTheme.js` (`algomentor-obsidian` editor theme).
  3. **Routing & Shell Layouts (`src/router/`, `src/layouts/`)**:
     - Migrated route definitions to `createBrowserRouter` + `RouterProvider` in `src/router/index.jsx` with `AdminRoute` and `GuestRoute` guards, route-keyed `ErrorBoundary`, `Suspense` fallbacks, and global `401` handling.
     - Extracted `MainLayout` (with `Navbar` and lazy floating `ChatInterface`) and `AuthLayout` into `src/layouts/`.
  4. **Page Modules & Colocated Styles (`src/pages/`, `src/components/`)**:
     - Moved route-level views into `src/pages/{HomePage,AuthPage,ProblemDetailPage,AdminPage,CreateProblemPage,NotFoundPage}/` with colocated `styles.js`, `constants.js`, and page-scoped `components/`.
     - Refactored shared UI and auth components (`Alert`, `Button`, `ChatInterface`, `ConfirmModal`, `DifficultyBadge`, `ErrorBoundary`, `FormattedMessage`, `Input`, `Logo`, `Pagination`, `Spinner`, `TopicTag`, `auth/LoginForm`, `auth/SignUpForm`) into folder-per-component modules with colocated `styles.js`.
  5. **Domain-Driven Services, Store, Constants, Helpers, Hooks & Utils**:
     - Split `src/lib/api.js` into `src/services/client.js` and domain API modules under `src/services/{auth,chat,problems,submissions,videos}/index.js`.
     - Restructured Redux into `src/store/{auth,problems,chat}/{index.js,actions.js}` and schemas into `src/schemas/{auth,problem}/index.js`.
     - Extracted `src/constants/` (`languages.js`, `storageKeys.js`), `src/helpers/errorHandlers.js`, `src/hooks/useCopyFeedback.js`, and `src/utils/` (`clipboard`, `storage`).
  6. **Verification**: Verified formatting (`npm run format:check`), linting (`npm run lint`), all `7` test suites (`31` tests via `npm test`), and production bundle (`npm run build`).

---

## What I Built So Far

### 1. Zod Validation Schemas (`src/schemas/auth/index.js` & `src/schemas/problem/index.js`)
Created reusable Zod schemas that validate user and admin inputs on the client before triggering API network requests:
- **`signupSchema`**:
  - `firstName`: `z.string().trim().min(1, "First name is required")`
  - `email`: `z.string().trim().min(1, "Email is required").email("Please enter a valid email address")`
  - `password`: `z.string().min(8, "Password must be at least 8 characters long")` with regex checks for lowercase, uppercase, digits, and special characters matching backend validation.
- **`loginSchema`**:
  - `email`: `z.string().trim().min(1, "Email is required").email("Please enter a valid email address")`
  - `password`: `z.string().min(1, "Password is required")`
- **`createProblemSchema`**:
  - Enforces title length (`3–200`), description (`>= 10` chars), difficulty enum (`easy` | `medium` | `hard`), at least `2` visible and `2` hidden test cases, and at least one reference solution (Python or C++).

### 2. Redux Toolkit Auth Store (`src/store/auth/{index.js, actions.js}` & `src/store/index.js`)
Global state management handling all user authentication operations:
- **State Properties**:
  - `user`: Holds the authenticated user object (`id`, `firstName`, `lastName`, `emailId`, `role`) or `null`.
  - `isAuthenticated`: Boolean flag indicating whether the user is logged in.
  - `isCheckingAuth`: Boolean flag active only during the initial session check on app boot.
  - `isLoading`: Boolean flag active during active login or registration form submissions.
  - `error`: Stores backend or network error messages (e.g., `"Invalid credentials"`).
- **Async Thunks (`src/store/auth/actions.js`)**:
  - `registerUser`: Calls `registerUserApi` (`POST /register`), registers user, and auto-authenticates.
  - `loginUser`: Calls `loginUserApi` (`POST /login`), receives session cookie, and updates state.
  - `checkAuth`: Calls `checkAuthApi` (`GET /check`), checks cookie validity, and restores session without console errors.
  - `logoutUser`: Calls `logoutUserApi` (`POST /logout`), invalidates JWT, and clears auth + session storage.
- **Reducers (`src/store/auth/index.js`)**:
  - `clearError`: Resets error state when user modifies input fields.
  - `sessionExpired`: Clears auth state and wipes cached user session storage on mid-session `401`.

### 3. API Client & Domain Services (`src/services/`)
Centralized Axios client and domain-isolated API modules:
- **`src/services/client.js`**:
  - **`withCredentials: true`**: Automatically sends and receives HTTP-only cookies (`token`) issued by the backend JWT authentication system.
  - **`baseURL`**: Points to `/api` (proxied by Vite in development and Cloudflare Pages Functions in production) or `VITE_API_URL`.
  - **Resilience & Security**: `65s` cold-start timeout with single-flight `/health` warm-up and automatic retry for `502`/`503`/`504` responses, global `401` session-expiry callback (`setUnauthorizedHandler`), `AbortSignal` cancellation support, and normalized `userMessage` formatting.
- **Domain Service Modules**:
  - `src/services/auth/index.js`: `registerUserApi`, `loginUserApi`, `checkAuthApi`, `logoutUserApi`.
  - `src/services/problems/index.js`: `fetchAllProblemsApi`, `fetchSolvedProblemsApi`, `fetchProblemById`, `createProblemApi`, `updateProblemApi`, `deleteProblemApi`.
  - `src/services/submissions/index.js`: `runCodeApi`, `submitCodeApi`, `fetchSubmissionStatusApi`, `waitForSubmissionResultApi` (SSE stream with automatic polling fallback), `fetchProblemSubmissionsApi`.
  - `src/services/chat/index.js`: `sendChatMessageApi`.
  - `src/services/videos/index.js`: `getVideoUploadSignature`, `saveVideoMetadataApi`, `deleteVideoApi`, `fetchVideoByProblemId`.

### 4. Signup Component (`src/components/auth/SignUpForm/index.jsx`)
A clean, minimal, production-grade signup card built with shared UI primitives (`Input`, `Button`, `Alert`), shared auth styles (`src/components/auth/styles.js`), React Hook Form, and Redux:
- Strictly contains three inputs:
  1. **First Name**: `Input` with `User` icon.
  2. **Email Address**: `Input` with `Mail` icon.
  3. **Password**: `Input` with `Lock` icon and Show/Hide toggle.
- Uses `zodResolver(signupSchema)` for instantaneous client-side validation.
- Dispatches `registerUser` via Redux Toolkit and auto-redirects to home upon completion.
- Handles backend errors gracefully with reusable `Alert` banners.
- Displays a loading `Spinner` inside `Button` while the request is in flight.
- Provides a switch link to navigate to the Login page via React Router (`AuthPage` + `AuthLayout`).

### 5. Login Component (`src/components/auth/LoginForm/index.jsx`)
A companion authentication component sharing `src/components/auth/styles.js` with `SignUpForm`:
- Form fields: Email Address and Password (`Input` primitives).
- Show/Hide password toggle button.
- Built-in validation via `zodResolver(loginSchema)`.
- Dispatches `loginUser` via Redux Toolkit.
- Displays real-time error feedback (e.g. `"Invalid credentials"`) in an `Alert` banner.
- Auto-clears error alerts on input change.
- Provides a switch link to navigate to the Signup page via React Router.

### 6. Problems Store (`src/store/problems/{index.js, actions.js}` & `src/store/index.js`)
Dedicated state management module for coding problems:
- **State Properties**:
  - `problems`: Paginated array of coding problem objects for the active page.
  - `solvedProblems`: Array of problems solved by the authenticated user (cleared on logout/session expiry).
  - `availableTags`: Sorted unique tag list accumulated across fetched pages.
  - `pagination`: `{ page, limit, totalPages, totalProblems }` (`DEFAULT_PROBLEMS_LIMIT = 20`).
  - `filters`: Object tracking active filters (`status`, `difficulty`, `tag`, and `search`).
  - `isLoading`: Boolean loading flag during API data fetches.
  - `error`: Error message string if requests fail.
- **Async Thunks (`src/store/problems/actions.js`)**:
  - `getAllProblems`: Calls `fetchAllProblemsApi` (`GET /problem/all`) with `{ page, limit, difficulty, tag }` and `AbortSignal` support.
  - `getSolvedProblems`: Calls `fetchSolvedProblemsApi` (`GET /problem/solved`) to fetch solved problem records.
  - `deleteProblem`: Calls `deleteProblemApi` (`DELETE /problem/delete/:id`, Admin only).
  - `createProblem`: Calls `createProblemApi` (`POST /problem/create`, Admin only).
  - `updateProblem`: Calls `updateProblemApi` (`PUT /problem/update/:id`, Admin only).
- **Filter & Pagination Actions (`src/store/problems/index.js`)**:
  - `setStatusFilter`, `setDifficultyFilter`, `setTagFilter`, `setSearchQuery`, `setPage`, and `resetFilters`.

### 7. Admin Page (`src/pages/AdminPage/index.jsx`)
Administrative management console restricted to users with `role: "admin"`, composed of colocated `components/` (`AdminStatsCards`, `AdminProblemTable`, `AdminProblemModal`, `VideoUploadModal`) plus `constants.js` and `styles.js`:
- **1. Create Problem**: Navigates to `/problem/create` via React Router.
- **2. Update Problem**: Opens `AdminProblemModal` pre-filled with the selected problem's fields, test cases, and reference solution.
- **3. Delete Problem**: Prompts via accessible `ConfirmModal` and deletes the challenge with Sonner toast feedback.
- **4. Direct Solve / View Access**: Clicking any problem title or the "Solve" button opens `/problem/:id`.
- **Access Guard**: Protected by `AdminRoute` plus an in-page verification fallback.
- **Platform Analytics**: `AdminStatsCards` displaying Total, Easy, Medium, and Hard counts.
- **Problem Directory**: Searchable, difficulty-filterable, and paginated `AdminProblemTable`.

### 8. Problem Creation Page (`src/pages/CreateProblemPage/index.jsx`)
Dedicated creation interface mounted at route `/problem/create`, composed of colocated `components/` (`TestCaseFieldArray`, `CodeTemplatesSection`, `JsonImportModal`), `constants.js`, and `styles.js`:
- **Clean Inputs with Helpful Placeholders**: Form fields start blank with formatting examples in placeholders, validated via `react-hook-form` + `createProblemSchema` (Zod).
- **Dynamic Test Case Controls**: Uses `TestCaseFieldArray` for both visible and hidden test cases (2 required per section).
- **Dual-Language Code (Python & C++)**: `CodeTemplatesSection` provides tabbed reference solutions and starter templates for Python and C++.
- **Import / Paste JSON**: `JsonImportModal` lets admins paste raw challenge JSON to populate all form fields in one click.
- **Toast & Alert Feedback**: Dispatches `createProblem`, displays a Sonner toast and inline `Alert` banner, and navigates back to `/admin`.

### 9. Home Page (`src/pages/HomePage/index.jsx`)
The main problem exploration dashboard featuring:
- **3 Dynamic Filters**:
  1. **Status Filter**: Tab toggle for "All Problems" vs "Solved Problems" using an $O(1)$ `useMemo` `Set` of solved IDs.
  2. **Difficulty Filter**: Dropdown filter for Easy, Medium, and Hard paired with semantic `DifficultyBadge` pills.
  3. **Tag Filter**: Dropdown and interactive colored `TopicTag` pills in table rows.
- **Live Search Bar & Pagination**: Real-time search across titles/tags plus server-driven `Pagination` controls (`Previous` / `Next` / page counts).
- **Solved Stats Card**: Progress bar and `Easy` / `Med` / `Hard` breakdown counts.
- **Problems Table**: Responsive table showing status icons, problem numbers, `DifficultyBadge`, `TopicTag` pills, and "Solve" action buttons.

### 10. Application Shell, Layouts, Router & Error Boundary (`src/App.jsx`, `src/layouts/`, `src/router/`, `src/components/ErrorBoundary/`)
The main application shell and navigation architecture:
- **React Router 7 (`src/router/index.jsx`) & Role-Based Guards**:
  - Uses `createBrowserRouter` + `RouterProvider` with `RootShell` registering `setUnauthorizedHandler` and wrapping routes in a `location.pathname`-keyed `ErrorBoundary` + `Suspense`.
  - `AdminRoute` protects `/admin` and `/problem/create` (redirecting unauthenticated users to `/login` and non-admin users to `/`).
  - `GuestRoute` redirects logged-in users away from `/login` and `/signup` to `/admin` (for admins) or `/` (for regular users).
  - Catch-all `*` route renders `NotFoundPage`.
- **Shell Layouts (`src/layouts/`)**:
  - `MainLayout` renders the sticky `Navbar`, routed `<Outlet />`, and the lazy-loaded floating `ChatInterface` widget (omitted on `/problem/:id`).
  - `AuthLayout` centers `LoginForm` and `SignUpForm` inside `AuthPage`.
- **Lazy Code Splitting**: Heavy routes and widgets (`ProblemDetailPage`, `AdminPage`, `CreateProblemPage`, `AuthPage`, `ChatInterface`) load on demand via `React.lazy` and `Suspense`.
- **Global 401 Session Handling & Boot Check (`src/App.jsx`)**: Dispatches `checkAuth()` on mount (with a cold-start hint after `4s`) while `RootShell` redirects mid-session `401` errors to `/login` after dispatching `sessionExpired()`.

### 11. Problem Detail & Monaco Code Workspace (`src/pages/ProblemDetailPage/index.jsx`)
Full-screen split workspace composed of colocated subcomponents under `src/pages/ProblemDetailPage/components/`:
- **Top Header Bar**: `Logo`, back link to `/`, `Run` and `Submit` `Button` controls with loading spinners, and user auth badge.
- **Left Panel (Problem Information & Lazy Chat)**:
  - **Description Tab (`ProblemDescription`)**: Title, `DifficultyBadge`, colored `TopicTag` pills, Markdown + KaTeX description, and formatted example test cases.
  - **Editorial Tab (`ProblemEditorial`)**: `VIDEO` header badge when present, embedded HTML5 video player with Cloudinary poster, duration/size metadata, intuition, complexity analysis, and reference solution.
  - **Submissions Tab (`SubmissionHistory`)**: Real-time table fetching historical submissions from `GET /submit/:problemId`.
  - **DSA Tutor Tab**: Lazy-loaded `ChatInterface` (loaded on first tab open and kept mounted afterward) synced with problem context and active editor code.
- **Right Panel (`CodeEditorPane` & `TestRunnerPanel`)**:
  - Monaco Editor configured with the custom `algomentor-obsidian` theme (`src/themes/monacoTheme.js`), `Fira Code` font, and loading fallback.
  - **Multi-Language Code Persistence**: Per-language `codeByLanguage` and `localStorage` caching via `src/utils/storage/index.js` (`code_${problemId}_${language}`), cleared on logout/session expiry.
  - **Reset Code**: Confirmation via `ConfirmModal` reverting only the active language's starter template (`src/constants/languages.js`).
  - **Testcase & Test Result Drawer (`TestRunnerPanel`)**: Case pill toggles plus live `Run` and async SSE/polling `Submit` verdict breakdowns.

### 12. DSA Tutor Chat Interface & Global Redux State (`src/components/ChatInterface/` & `src/store/chat/`)
Dedicated interactive chat interface for algorithmic guidance and code critique:
- **Global Redux State (`src/store/chat/{index.js, actions.js}`)**: Conversations are stored per channel ID in Redux and synchronized with `localStorage` (`dsa_chat_conversations`), then cleared automatically on `logoutUser` and `sessionExpired`.
- **Tailwind Card & Bubble Chat Layout**: Responsive message bubbles with role metadata, quick-prompt chips, typing indicator, and rounded pill composer.
- **One-Click Code & Quote Copy (`src/components/FormattedMessage/`)**:
  - Parses markdown triple-backtick code blocks and blockquotes (`> ...`) with one-click copy buttons and unmount-safe `useCopyFeedback` hook (`src/hooks/useCopyFeedback.js`).
  - Cross-browser clipboard utility with `navigator.clipboard` and `execCommand` fallback (`src/utils/clipboard/index.js`).
- **useRef Hook Auto-Scroll**: Automatically scrolls smoothly to the newest message via `latestChatRef`.
- **Context Injection & Auth Guard**: Sends problem title, description, and active Monaco code to `POST /chat`, and shows a sign-in prompt when unauthenticated.

### 13. Styling & Theme Configuration (`src/themes/` & `index.html`)
- `src/themes/tokens.css`: Tailwind CSS 4 `@theme` font tokens (`--font-sans` Inter, `--font-mono` Fira Code), sub-`xs` typography scale (`--text-2xs`, `--text-caption`), semantic obsidian color tokens (`canvas`, `panel`, `brand`, `easy`, `medium`, `hard`, `tag-*`, `heading`, `primary`, `secondary`, `muted`, `border`), and mirrored `:root` CSS variables.
- `src/themes/global.css`: Tailwind CSS 4 import (`@import "tailwindcss";`), token import, `@layer base` defaults, focus-visible ring, and custom dark scrollbars.
- `src/themes/monacoTheme.js`: Custom `algomentor-obsidian` theme definition for Monaco Editor.
- Embedded custom geometric `AlgoMentor` SVG favicon in `index.html`.

### 14. Solution Video Upload Modal (`src/pages/AdminPage/components/VideoUploadModal/`)
Full-featured solution video management system for administrators:
- **Direct-to-Cloud Upload**: Uploads video files directly from browser to Cloudinary via signed multipart/form-data, eliminating backend memory overhead.
- **100 MB Limit**: Rejects files larger than 100 MB prior to network transfer with user alerts.
- **Real-Time Progress Bar**: Tracks upload completion percentage during large video transfers.
- **Embedded Player**: Allows reviewing uploaded solutions with native video controls and Cloudinary thumbnail posters.
- **Lifecycle Management**: Supports deletion via Cloudinary's `destroy` API.

### 15. Problem Editorial Video Walkthrough Player (`src/pages/ProblemDetailPage/components/ProblemEditorial/`)
In-depth video explanation embedded seamlessly within the problem interface:
- **Editorial Tab Header Badge**: Displays a `VIDEO` indicator badge on the Editorial tab button when a solution walkthrough is present.
- **Interactive HTML5 Player**: Streams the uploaded Cloudinary video (`videoUrl`) with `poster` thumbnail preview, `aspect-video` responsive scaling, and full playback controls (`controlsList="nodownload"`).
- **Video Metadata & Fallbacks**: Displays video format, file size in MB, formatted duration (`MM:SS`), loading spinner while resolving metadata, an empty fallback card when no video has been uploaded yet, and an "Open in Tab" link.

---

## Folder Structure

```
Algo Mentor frontend/
├── .github/workflows/
│   └── ci.yml                               # GitHub Actions CI gate (lint, test, build on push & PR)
├── functions/api/
│   └── [[path]].js                          # Cloudflare Pages same-origin proxy & 502 error sanitizer
├── src/
│   ├── components/                          # Shared cross-page UI & auth components
│   │   ├── Alert/
│   │   │   ├── index.jsx                    # Inline error & success alert banner
│   │   │   └── styles.js
│   │   ├── Button/
│   │   │   ├── index.jsx                    # Button primitive with loading spinner support
│   │   │   └── styles.js
│   │   ├── ChatInterface/
│   │   │   ├── index.jsx                    # DSA Tutor chat interface with auto-scroll & context sync
│   │   │   └── styles.js
│   │   ├── ConfirmModal/
│   │   │   ├── index.jsx                    # Accessible confirmation dialog replacing native confirm()
│   │   │   └── styles.js
│   │   ├── DifficultyBadge/
│   │   │   ├── index.jsx                    # Semantic difficulty pill badge
│   │   │   └── styles.js
│   │   ├── ErrorBoundary/
│   │   │   ├── index.jsx                    # Route-resetting React error boundary
│   │   │   └── styles.js
│   │   ├── FormattedMessage/
│   │   │   ├── index.jsx                    # Markdown parser with one-click code/quote copy buttons
│   │   │   └── styles.js
│   │   ├── Input/
│   │   │   ├── index.jsx                    # Labeled form input with icon & validation error
│   │   │   └── styles.js
│   │   ├── Logo/
│   │   │   └── index.jsx                    # Custom geometric AlgoMentor SVG emblem
│   │   ├── Pagination/
│   │   │   ├── index.jsx                    # Shared pagination controls
│   │   │   └── styles.js
│   │   ├── Spinner/
│   │   │   ├── index.jsx                    # Configurable loading spinner primitive
│   │   │   └── styles.js
│   │   ├── TopicTag/
│   │   │   ├── index.jsx                    # Deterministic colored topic tag pill
│   │   │   └── styles.js
│   │   └── auth/
│   │       ├── LoginForm/
│   │       │   ├── __tests__/LoginForm.test.jsx
│   │       │   └── index.jsx                # Login form component with Zod validation
│   │       ├── SignUpForm/
│   │       │   └── index.jsx                # 3-input signup form component with auto-redirect
│   │       └── styles.js                    # Shared auth card, form & typography styles
│   ├── constants/
│   │   ├── languages.js                     # Supported languages & default starter code templates
│   │   └── storageKeys.js                   # localStorage keys & prefixes
│   ├── helpers/
│   │   └── errorHandlers.js                 # Normalized API error message extractor
│   ├── hooks/
│   │   └── useCopyFeedback.js               # Unmount-safe clipboard copy feedback hook
│   ├── layouts/
│   │   ├── AuthLayout/
│   │   │   ├── index.jsx                    # Centered authentication card container
│   │   │   └── styles.js
│   │   └── MainLayout/
│   │       ├── components/Navbar/
│   │       │   ├── index.jsx                # Sticky top navigation bar & profile controls
│   │       │   └── styles.js
│   │       ├── index.jsx                    # App shell with Navbar, <Outlet />, and floating chat
│   │       └── styles.js
│   ├── pages/
│   │   ├── AdminPage/
│   │   │   ├── components/
│   │   │   │   ├── AdminProblemModal/       # Edit/create problem modal
│   │   │   │   ├── AdminProblemTable/       # Searchable, paginated admin problems table
│   │   │   │   ├── AdminStatsCards/         # Summary breakdown cards (Total, Easy, Medium, Hard)
│   │   │   │   └── VideoUploadModal/        # 4-step direct Cloudinary video upload modal (100MB limit)
│   │   │   ├── constants.js
│   │   │   ├── index.jsx                    # Admin dashboard orchestrator
│   │   │   └── styles.js
│   │   ├── AuthPage/
│   │   │   └── index.jsx                    # /login and /signup route view
│   │   ├── CreateProblemPage/
│   │   │   ├── components/
│   │   │   │   ├── CodeTemplatesSection/    # Tabbed Python/C++ reference & starter code editor
│   │   │   │   ├── JsonImportModal/         # JSON import dialog for problem creation
│   │   │   │   └── TestCaseFieldArray/      # Reusable visible/hidden test case field array
│   │   │   ├── constants.js
│   │   │   ├── index.jsx                    # /problem/create form (react-hook-form + Zod)
│   │   │   └── styles.js
│   │   ├── HomePage/
│   │   │   ├── __tests__/HomePage.test.jsx
│   │   │   ├── index.jsx                    # Homepage with filters, stats, pagination & problem table
│   │   │   └── styles.js
│   │   ├── NotFoundPage/
│   │   │   ├── index.jsx                    # 404 fallback page for unmatched routes
│   │   │   └── styles.js
│   │   └── ProblemDetailPage/
│   │       ├── components/
│   │       │   ├── CodeEditorPane/          # Monaco Editor pane with obsidian theme & language switcher
│   │       │   ├── ProblemDescription/      # Markdown/KaTeX problem statement & examples
│   │       │   ├── ProblemEditorial/        # Video walkthrough player & algorithmic notes
│   │       │   ├── SubmissionHistory/       # Authenticated problem submission history table
│   │       │   └── TestRunnerPanel/         # Bottom Testcase & Test Result drawer
│   │       ├── index.jsx                    # Split IDE workspace with lazy ChatInterface & SSE runner
│   │       └── styles.js
│   ├── router/
│   │   ├── AdminRoute.jsx                   # Authenticated admin route guard
│   │   ├── GuestRoute.jsx                   # Guest-only route guard (/login, /signup)
│   │   └── index.jsx                        # createBrowserRouter config, Suspense & 401 handler
│   ├── schemas/
│   │   ├── __tests__/schemas.test.js        # Zod validation schema tests
│   │   ├── auth/index.js                    # Zod validation schemas for signup & login
│   │   └── problem/index.js                 # Zod validation schema for problem creation & test cases
│   ├── services/
│   │   ├── __tests__/
│   │   │   ├── client.test.js               # Axios 401 interceptor tests
│   │   │   └── proxy.test.js                # Cloudflare Pages API proxy tests
│   │   ├── auth/index.js                    # Auth endpoints (/register, /login, /check, /logout)
│   │   ├── chat/index.js                    # DSA Tutor endpoint (/chat)
│   │   ├── client.js                        # Shared Axios client, cold-start warm-up & 401 handler
│   │   ├── problems/index.js                # Problem CRUD & catalog endpoints
│   │   ├── submissions/index.js             # Run, submit, SSE event stream & polling helpers
│   │   └── videos/index.js                  # Video signature, metadata, fetch & delete endpoints
│   ├── store/
│   │   ├── auth/
│   │   │   ├── __tests__/auth.test.js
│   │   │   ├── actions.js                   # Auth async thunks
│   │   │   └── index.js                     # Auth slice & sessionExpired reducer
│   │   ├── chat/
│   │   │   ├── actions.js
│   │   │   └── index.js                     # Persistent AI chat slice (cleared on logout)
│   │   ├── problems/
│   │   │   ├── __tests__/problems.test.js
│   │   │   ├── actions.js                   # Problem catalog & CRUD thunks
│   │   │   └── index.js                     # Problem slice, pagination & filters
│   │   └── index.js                         # Redux store combining all domain reducers
│   ├── test/
│   │   └── setup.js                         # Vitest & @testing-library/jest-dom setup
│   ├── themes/
│   │   ├── global.css                       # Tailwind CSS 4 entry, @layer base & scrollbars
│   │   ├── monacoTheme.js                   # Custom algomentor-obsidian Monaco Editor theme
│   │   └── tokens.css                       # @theme design tokens & mirrored :root CSS variables
│   ├── utils/
│   │   ├── clipboard/index.js               # Cross-browser clipboard copy utility with fallback
│   │   └── storage/index.js                 # Code draft & logout/session-expiry storage helpers
│   ├── App.jsx                              # Auth boot check, Toaster & Router mount
│   └── index.jsx                            # React DOM mounting entrypoint with Redux & ErrorBoundary
├── .env.example                             # Example environment variable file
├── .gitignore                               # Production git ignore configuration
├── .prettierignore                          # Prettier ignore rules
├── .prettierrc                              # Prettier formatting configuration
├── eslint.config.js                         # ESLint v9 flat config (React Hooks, a11y, Prettier)
├── index.html                               # HTML entrypoint with Inter/Fira Code fonts & SVG favicon
├── jsconfig.json                            # IDE path alias mapping (@/* -> src/*)
├── package.json                             # Dependencies, lint, test, format & build scripts
├── readme.md                                # Project documentation and progress log
└── vite.config.js                           # Vite + Vitest config, @ alias, /api proxy & manualChunks
```

---

## Environment Variables

Create a `.env` file in the root directory if you need to override the backend API URL (defaults to `/api` proxy in development):

```env
# Backend API base URL
VITE_API_URL=/api
```

---

## How It Connects to the Backend

The frontend is specifically tailored to interact with the [AlgoMentor Backend](https://github.com/Dhrubaraj-Roy/algomentor-backend):

| Action | Frontend Trigger | Backend Endpoint | Request Body | Headers / Cookies | Result |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Register** | `dispatch(registerUser())` | `POST /register` | `{ firstName, emailId, password }` | Sets `token` HTTP-only cookie | Creates user, authenticates session, auto-redirects to home |
| **Login** | `dispatch(loginUser())` | `POST /login` | `{ emailId, password }` | Sets `token` HTTP-only cookie | Validates credentials, sets user in Redux |
| **Check Auth** | `dispatch(checkAuth())` | `GET /check` | None | `Cookie: token=...` | Verifies active session on reload (no 401 console error) |
| **Get All Problems** | `dispatch(getAllProblems())` | `GET /problem/all` | None | Optional `Cookie: token=...` | Fetches coding problems with allowlisted public fields |
| **Get Solved Problems** | `dispatch(getSolvedProblems())` | `GET /problem/solved` | None | `Cookie: token=...` | Fetches unique solved problems for logged-in user |
| **Create Problem** | `dispatch(createProblem())` | `POST /problem/create` | `{ title, description, difficulty, tags, ... }` | `Cookie: token=...` (Admin) | Verifies solution via Judge0 & creates new challenge |
| **Update Problem** | `dispatch(updateProblem({ id, problemData }))` | `PUT /problem/update/:id` | `{ title, description, difficulty, tags, ... }` | `Cookie: token=...` (Admin) | Updates fields of existing challenge in database |
| **Delete Problem** | `dispatch(deleteProblem(id))` | `DELETE /problem/delete/:id` | None | `Cookie: token=...` | Deletes problem from database (Admin only) |
| **Get Problem by ID** | `fetchProblemById(id)` | `GET /problem/get/:id` | None | Optional `Cookie: token=...` | Fetches full challenge details, starter code, and test cases |
| **Run Code** | `runCodeApi({ problemId, language, code })` | `POST /problem/run/:problemId` | `{ language, code }` | `Cookie: token=...` | Runs code against visible example test cases via Judge0 |
| **Submit Code** | `submitCodeApi()` + `waitForSubmissionResultApi()` | `POST /problem/solve/:problemId`, `GET /problem/solve/events/:submissionId`, `GET /problem/solve/status/:submissionId` | `{ language, code }` | `Cookie: token=...` | Queues BullMQ job (`202`), streams verdict via SSE with polling fallback |
| **Get Submissions** | `fetchProblemSubmissionsApi(problemId)` | `GET /submit/:problemId` | None | `Cookie: token=...` | Fetches user's past submission history for problem |
| **DSA Tutor Chat** | `sendChatMessageApi({ message, history, problemId, problemTitle, problemDescription, currentCode, language })` | `POST /chat` | `{ message, history, problemId, problemTitle, problemDescription, currentCode, language }` | `Cookie: token=...` (Authenticated) | Evaluates query with dynamic system prompt containing problem context & Monaco editor code |
| **Video Upload Signature** | `getVideoUploadSignature({ problemId })` | `POST /video/create` | `{ problemId }` | `Cookie: token=...` (Admin) | Acquires signed Cloudinary upload parameters |
| **Save Video Metadata** | `saveVideoMetadataApi(...)` | `POST /video/save` | `{ problemId, videoUrl, publicId, ... }` | `Cookie: token=...` (Admin) | Saves uploaded solution video metadata |
| **Get Problem Video** | `fetchVideoByProblemId(problemId)` | `GET /video/problem/:problemId` | None | Optional `Cookie: token=...` | Fetches solution walkthrough video for a problem |
| **Delete Video** | `deleteVideoApi(id)` | `DELETE /video/delete/:id` | None | `Cookie: token=...` (Admin) | Deletes solution video from Cloudinary & database |
| **Logout** | `dispatch(logoutUser())` | `POST /logout` | None | `Cookie: token=...` | Clears cookie & blacklists JWT in Redis, routes to home |


---

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Vite Development Server
```bash
npm run dev
```
The application will be running at `http://localhost:5173`. Ensure your backend server is also running on `http://localhost:3000`.

### 3. Run Quality Checks (Lint, Format & Tests)
```bash
npm run lint
npm test
npm run format:check
```

### 4. Build for Production
```bash
npm run build
```

### 5. Preview Production Build
```bash
npm run preview
```
