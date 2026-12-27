import { apiPost } from "@/lib/api-client";
import type { Credentials } from "./schemas";

export const login = (credentials: Credentials) =>
  apiPost("/api/v1/auth/login", { form: credentials });

export const register = (credentials: Credentials) =>
  apiPost("/api/v1/auth/register", { json: credentials });

export const logout = () => apiPost("/api/v1/auth/logout");
