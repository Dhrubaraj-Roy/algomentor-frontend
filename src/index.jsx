import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import store from "@/store";
import ErrorBoundary from "@/components/ErrorBoundary";
import App from "@/App";
import "@/themes/global.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ErrorBoundary
      title="Application Error"
      message="An unexpected error occurred in the AlgoMentor frontend. You can retry or reload the page."
    >
      <Provider store={store}>
        <App />
      </Provider>
    </ErrorBoundary>
  </StrictMode>
);
