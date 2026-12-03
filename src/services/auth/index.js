import { api } from "@/services/client";

export const registerUserApi = async ({ firstName, email, password }, options = {}) => {
  const response = await api.post(
    "/register",
    {
      firstName,
      emailId: email,
      password,
    },
    options
  );
  return response.data;
};

export const verifySignupOtpApi = async ({ email, otp }, options = {}) => {
  const response = await api.post(
    "/verify-otp",
    {
      emailId: email,
      otp,
    },
    options
  );
  return response.data;
};

export const resendSignupOtpApi = async ({ email }, options = {}) => {
  const response = await api.post(
    "/resend-otp",
    {
      emailId: email,
    },
    options
  );
  return response.data;
};

export const loginUserApi = async ({ email, password }, options = {}) => {
  const response = await api.post(
    "/login",
    {
      emailId: email,
      password,
    },
    options
  );
  return response.data;
};

export const checkAuthApi = async (options = {}) => {
  const response = await api.get("/check", options);
  return response.data;
};

export const logoutUserApi = async (options = {}) => {
  const response = await api.post("/logout", undefined, options);
  return response.data;
};
