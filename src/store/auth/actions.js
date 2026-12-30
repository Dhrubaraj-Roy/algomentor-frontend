import { createAsyncThunk } from "@reduxjs/toolkit";
import {
  registerUserApi,
  verifySignupOtpApi,
  resendSignupOtpApi,
  loginUserApi,
  checkAuthApi,
  logoutUserApi,
} from "@/services/auth";
import { getApiErrorMessage } from "@/helpers/errorHandlers";

/**
 * 1. Register User Thunk (POST /register)
 * Either authenticates immediately or initiates email OTP verification.
 */
export const registerUser = createAsyncThunk(
  "auth/registerUser",
  async (userData, { rejectWithValue }) => {
    try {
      return await registerUserApi(userData);
    } catch (err) {
      return rejectWithValue(getApiErrorMessage(err, "Registration failed"));
    }
  }
);

/**
 * 2. Verify Signup OTP Thunk (POST /verify-otp)
 */
export const verifySignupOtp = createAsyncThunk(
  "auth/verifySignupOtp",
  async ({ email, otp }, { rejectWithValue }) => {
    try {
      return await verifySignupOtpApi({ email, otp });
    } catch (err) {
      return rejectWithValue(
        getApiErrorMessage(err, "Verification failed. Please check the code.")
      );
    }
  }
);

/**
 * 3. Resend Signup OTP Thunk (POST /resend-otp)
 */
export const resendSignupOtp = createAsyncThunk(
  "auth/resendSignupOtp",
  async ({ email }, { rejectWithValue }) => {
    try {
      return await resendSignupOtpApi({ email });
    } catch (err) {
      return rejectWithValue(getApiErrorMessage(err, "Failed to resend verification code."));
    }
  }
);

/**
 * 2. Login User Thunk (POST /login)
 */
export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async (credentials, { rejectWithValue }) => {
    try {
      return await loginUserApi(credentials);
    } catch (err) {
      return rejectWithValue(getApiErrorMessage(err, "Invalid credentials"));
    }
  }
);

/**
 * 3. Check Authentication Thunk (GET /check)
 */
export const checkAuth = createAsyncThunk("auth/checkAuth", async (_, { rejectWithValue }) => {
  try {
    return await checkAuthApi();
  } catch (err) {
    return rejectWithValue(getApiErrorMessage(err, "Not authenticated"));
  }
});

/**
 * 4. Logout User Thunk (POST /logout)
 */
export const logoutUser = createAsyncThunk("auth/logoutUser", async (_, { rejectWithValue }) => {
  try {
    return await logoutUserApi();
  } catch (err) {
    return rejectWithValue(getApiErrorMessage(err, "Logout failed"));
  }
});
