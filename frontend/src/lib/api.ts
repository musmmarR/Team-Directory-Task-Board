
import type { Member, MemberFormData, ApiResponse } from "@/types/member";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL
  ? `${process.env.NEXT_PUBLIC_API_URL}/api`
  : "/api";

/**
 * Generic fetch wrapper with error handling.
 */
async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const url = `${BASE_URL}${endpoint}`;

  const res = await fetch(url, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });

  const data: ApiResponse<T> = await res.json();

  if (!res.ok) {
    const errorMsg = data.message || `Request failed with status ${res.status}`;
    throw Object.assign(new Error(errorMsg), { errors: data.errors, status: res.status });
  }

  return data;
}

// ─── Members API ──────────────────────────────────────────────────────────────

export const membersApi = {
  /** Fetch all members, optionally filtered */
  getAll: (params?: { department?: string; status?: string; search?: string }) => {
    const qs = params ? "?" + new URLSearchParams(params as Record<string, string>).toString() : "";
    return request<Member[]>(`/members${qs}`);
  },

  /** Fetch single member by ID */
  getById: (id: string) => request<Member>(`/members/${id}`),

  /** Create a new member */
  create: (data: MemberFormData) =>
    request<Member>("/members", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  /** Update a member (full replace) */
  update: (id: string, data: Partial<MemberFormData>) =>
    request<Member>(`/members/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  /** Delete a member */
  delete: (id: string) =>
    request<null>(`/members/${id}`, { method: "DELETE" }),
};
