import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { MemoryRouter } from "react-router-dom";
import HomePage from "@/pages/HomePage";
import authReducer from "@/store/auth";
import problemReducer from "@/store/problems";
import { api } from "@/services/client";

const mockNavigate = vi.fn();

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock("@/services/client", () => ({
  api: {
    get: vi.fn(),
  },
}));

const SAMPLE_PROBLEMS = [
  { _id: "p1", title: "Two Sum", difficulty: "easy", tags: ["array", "hash-table"] },
  { _id: "p2", title: "LRU Cache", difficulty: "medium", tags: ["design", "hash-table"] },
  { _id: "p3", title: "Word Ladder", difficulty: "hard", tags: ["graph", "bfs"] },
];

const renderHome = ({ isAuthenticated = false, solvedProblems = [] } = {}) => {
  api.get.mockImplementation((url) => {
    if (url === "/problem/all") {
      return Promise.resolve({ data: { problems: SAMPLE_PROBLEMS } });
    }
    if (url === "/problem/solved") {
      return Promise.resolve({ data: { solvedProblems } });
    }
    return Promise.resolve({ data: {} });
  });

  const store = configureStore({
    reducer: {
      auth: authReducer,
      problems: problemReducer,
    },
    preloadedState: {
      auth: {
        user: isAuthenticated ? { _id: "u1", firstName: "Alice" } : null,
        isAuthenticated,
        isCheckingAuth: false,
        isLoading: false,
        error: null,
      },
    },
  });

  render(
    <Provider store={store}>
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    </Provider>
  );

  return { store };
};

describe("HomePage problem filters", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders fetched problems, filters by search/difficulty/tag, and navigates on click", async () => {
    const user = userEvent.setup();
    renderHome();

    expect(await screen.findByText("Two Sum")).toBeInTheDocument();
    expect(screen.getByText("LRU Cache")).toBeInTheDocument();
    expect(screen.getByText("Word Ladder")).toBeInTheDocument();

    // Filter by difficulty
    await user.selectOptions(screen.getByLabelText("Filter by difficulty"), "medium");
    expect(screen.getByText("LRU Cache")).toBeInTheDocument();
    expect(screen.queryByText("Two Sum")).not.toBeInTheDocument();
    expect(screen.queryByText("Word Ladder")).not.toBeInTheDocument();

    // Reset filters
    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByText("Two Sum")).toBeInTheDocument();
    expect(screen.getByText("Word Ladder")).toBeInTheDocument();

    // Filter by tag dropdown
    await user.selectOptions(screen.getByLabelText("Filter by tag"), "design");
    expect(screen.getByText("LRU Cache")).toBeInTheDocument();
    expect(screen.queryByText("Two Sum")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Reset" }));

    // Filter by search query matching tag
    await user.type(screen.getByPlaceholderText("Filter by title or tag..."), "bfs");
    expect(screen.getByText("Word Ladder")).toBeInTheDocument();
    expect(screen.queryByText("Two Sum")).not.toBeInTheDocument();

    // No matching results shows empty state + Reset Filters action
    await user.type(screen.getByPlaceholderText("Filter by title or tag..."), "-nonexistent");
    expect(screen.getByText("No problems found")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Reset Filters" }));
    expect(screen.getByText("Two Sum")).toBeInTheDocument();

    // Clicking problem navigates via React Router
    await user.click(screen.getByText("Two Sum"));
    expect(mockNavigate).toHaveBeenCalledWith("/problem/p1");
  });

  it("disables Solved filter when user is not authenticated", async () => {
    renderHome({ isAuthenticated: false });
    await screen.findByText("Two Sum");

    expect(screen.getByRole("button", { name: /Solved \(0\)/ })).toBeDisabled();
  });

  it("filters to solved problems when user is authenticated", async () => {
    const user = userEvent.setup();
    renderHome({
      isAuthenticated: true,
      solvedProblems: [{ _id: "p1", title: "Two Sum" }],
    });

    const solvedButton = await screen.findByRole("button", { name: "Solved (1)" });
    await user.click(solvedButton);

    expect(screen.getByText("Two Sum")).toBeInTheDocument();
    expect(screen.queryByText("LRU Cache")).not.toBeInTheDocument();
    expect(screen.queryByText("Word Ladder")).not.toBeInTheDocument();
  });

  it("renders pagination controls when totalPages > 1 and requests the next page", async () => {
    const user = userEvent.setup();
    api.get.mockImplementation((url, config) => {
      if (url === "/problem/all") {
        const page = config?.params?.page || 1;
        return Promise.resolve({
          data: {
            problems: page === 1 ? SAMPLE_PROBLEMS.slice(0, 2) : [SAMPLE_PROBLEMS[2]],
            page,
            totalPages: 2,
            totalProblems: 3,
          },
        });
      }
      return Promise.resolve({ data: {} });
    });

    const store = configureStore({
      reducer: { auth: authReducer, problems: problemReducer },
      preloadedState: {
        auth: {
          user: null,
          isAuthenticated: false,
          isCheckingAuth: false,
          isLoading: false,
          error: null,
        },
      },
    });

    render(
      <Provider store={store}>
        <MemoryRouter>
          <HomePage />
        </MemoryRouter>
      </Provider>
    );

    expect(await screen.findByText("Two Sum")).toBeInTheDocument();
    expect(screen.getByText("3 challenges")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Next" }));

    expect(await screen.findByText("Word Ladder")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
  });
});
