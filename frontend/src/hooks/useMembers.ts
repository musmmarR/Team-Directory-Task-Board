/**
 * hooks/useMembers.ts — Custom hook for all member CRUD operations.
 * Encapsulates loading/error state and optimistic UI updates,
 * keeping page components lean and free of data-fetching logic.
 */

"use client";

import { useState, useEffect, useCallback } from "react";
import { membersApi } from "@/lib/api";
import type { Member, MemberFormData } from "@/types/member";

interface UseMembersReturn {
  members: Member[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  createMember: (data: MemberFormData) => Promise<void>;
  updateMember: (id: string, data: Partial<MemberFormData>) => Promise<void>;
  deleteMember: (id: string) => Promise<void>;
}

export function useMembers(): UseMembersReturn {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMembers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await membersApi.getAll();
      setMembers(res.data ?? []);
    } catch (err: any) {
      setError(err.message || "Failed to load team members");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  const createMember = useCallback(async (data: MemberFormData) => {
    const res = await membersApi.create(data);
    if (res.data) {
      // Append to local state immediately (no need to re-fetch)
      setMembers((prev) => [...prev, res.data!]);
    }
  }, []);

  const updateMember = useCallback(async (id: string, data: Partial<MemberFormData>) => {
    const res = await membersApi.update(id, data);
    if (res.data) {
      setMembers((prev) => prev.map((m) => (m.id === id ? res.data! : m)));
    }
  }, []);

  const deleteMember = useCallback(async (id: string) => {
    await membersApi.delete(id);
    // Optimistic removal from local state
    setMembers((prev) => prev.filter((m) => m.id !== id));
  }, []);

  return {
    members,
    loading,
    error,
    refetch: fetchMembers,
    createMember,
    updateMember,
    deleteMember,
  };
}
