import { createSlice } from "@reduxjs/toolkit";
import { clearUserSessionStorage } from "@/utils/storage";
import {
  registerUser,
  verifySignupOtp,
  resendSignupOtp,
  loginUser,
  checkAuth,
  logoutUser,
} from "./actions";

const initialState = {
  user: null,
  isAuthenticated: false,
  isCheckingAuth: true, // true on initial app load while verifying existing cookie session
  isLoading: false, // true only while submitting login / signup / OTP verification
  isResendingOtp: false,
  pendingVerificationEmail: null,
  error: null,
};

const clearAuthState = (state) => {
  state.isLoading = false;
  state.isResendingOtp = false;
  state.isCheckingAuth = false;
  state.user = null;
  state.isAuthenticated = false;
  state.pendingVerificationEmail = null;
  clearUserSessionStorage();
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearPendingVerification: (state) => {
      state.pendingVerificationEmail = null;
      state.error = null;
    },
    sessionExpired: (state) => {
      clearAuthState(state);
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Register Cases
      .addCase(registerUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload?.user && !action.payload?.requiresVerification) {
          state.user = action.payload.user;
          state.isAuthenticated = true;
          state.pendingVerificationEmail = null;
        } else {
          state.user = null;
          state.isAuthenticated = false;
          state.pendingVerificationEmail =
            action.payload?.emailId || action.meta.arg?.email || null;
        }
        state.error = null;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Verify Signup OTP Cases
      .addCase(verifySignupOtp.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(verifySignupOtp.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.isAuthenticated = true;
        state.pendingVerificationEmail = null;
        state.error = null;
      })
      .addCase(verifySignupOtp.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Resend Signup OTP Cases
      .addCase(resendSignupOtp.pending, (state) => {
        state.isResendingOtp = true;
        state.error = null;
      })
      .addCase(resendSignupOtp.fulfilled, (state) => {
        state.isResendingOtp = false;
        state.error = null;
      })
      .addCase(resendSignupOtp.rejected, (state, action) => {
        state.isResendingOtp = false;
        state.error = action.payload;
      })

      // Login Cases
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.user = null;
        state.isAuthenticated = false;
        state.error = action.payload;
      })

      // Check Authentication Cases
      .addCase(checkAuth.pending, (state) => {
        state.isCheckingAuth = true;
        state.error = null;
      })
      .addCase(checkAuth.fulfilled, (state, action) => {
        state.isCheckingAuth = false;
        if (action.payload?.authenticated && action.payload?.user) {
          state.user = action.payload.user;
          state.isAuthenticated = true;
        } else {
          state.user = null;
          state.isAuthenticated = false;
        }
        state.error = null;
      })
      .addCase(checkAuth.rejected, (state) => {
        state.isCheckingAuth = false;
        state.user = null;
        state.isAuthenticated = false;
        state.error = null;
      })

      // Logout Cases
      .addCase(logoutUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        clearAuthState(state);
        state.error = null;
      })
      .addCase(logoutUser.rejected, (state, action) => {
        clearAuthState(state);
        state.error = action.payload;
      });
  },
});

export const { clearError, clearPendingVerification, sessionExpired } = authSlice.actions;
export default authSlice.reducer;
