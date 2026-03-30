// types/member.ts — Shared TypeScript interfaces

export type TaskStatus = "todo" | "in-progress" | "done";
export type TaskPriority = "low" | "medium" | "high";
export type MemberStatus = "active" | "away" | "offline";
export type Department =
  | "Engineering"
  | "Design"
  | "Product"
  | "Infrastructure"
  | "Marketing"
  | "Operations"
  | "HR"
  | "Finance";

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
}

export interface Member {
  id: string;
  name: string;
  role: string;
  department: Department;
  email: string;
  avatar: string;
  status: MemberStatus;
  joinedAt: string;
  tasks: Task[];
}

export interface MemberFormData {
  name: string;
  role: string;
  department: Department | "";
  email: string;
  status: MemberStatus;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  count?: number;
  errors?: { field: string; message: string }[];
}
