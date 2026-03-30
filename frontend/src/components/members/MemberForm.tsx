

"use client";

import { useState, useEffect } from "react";
import type { Member, MemberFormData, Department } from "@/types/member";
import styles from "./MemberForm.module.css";

const DEPARTMENTS: Department[] = [
  "Engineering", "Design", "Product", "Infrastructure",
  "Marketing", "Operations", "HR", "Finance",
];

interface MemberFormProps {
  /** If provided, form is in "edit" mode */
  member?: Member | null;
  onSubmit: (data: MemberFormData) => Promise<void>;
  onClose: () => void;
}

const EMPTY_FORM: MemberFormData = {
  name: "",
  role: "",
  department: "",
  email: "",
  status: "active",
};

export default function MemberForm({ member, onSubmit, onClose }: MemberFormProps) {
  const [form, setForm] = useState<MemberFormData>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Populate form when editing
  useEffect(() => {
    if (member) {
      setForm({
        name: member.name,
        role: member.role,
        department: member.department,
        email: member.email,
        status: member.status,
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setApiError(null);
    setFieldErrors({});
  }, [member]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    // Clear field-level error on change
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setApiError(null);
    setFieldErrors({});

    try {
      await onSubmit(form);
      onClose();
    } catch (err: any) {
      if (err.errors) {
        const map: Record<string, string> = {};
        err.errors.forEach((e: { field: string; message: string }) => {
          map[e.field] = e.message;
        });
        setFieldErrors(map);
      } else {
        setApiError(err.message || "Something went wrong. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const isEditing = !!member;

  return (
    <div className={styles.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal} role="dialog" aria-modal="true">
        <div className={styles.modalHeader}>
          <h2>{isEditing ? "Edit Member" : "Add New Member"}</h2>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form} noValidate>
          {apiError && <div className={styles.apiError}>{apiError}</div>}

          <div className={styles.row}>
            <Field label="Full Name" error={fieldErrors.name}>
              <input
                name="name"
                type="text"
                value={form.name}
                onChange={handleChange}
                placeholder="Jane Smith"
                className={fieldErrors.name ? styles.inputError : ""}
                required
              />
            </Field>

            <Field label="Role / Title" error={fieldErrors.role}>
              <input
                name="role"
                type="text"
                value={form.role}
                onChange={handleChange}
                placeholder="Senior Engineer"
                className={fieldErrors.role ? styles.inputError : ""}
                required
              />
            </Field>
          </div>

          <div className={styles.row}>
            <Field label="Department" error={fieldErrors.department}>
              <select
                name="department"
                value={form.department}
                onChange={handleChange}
                className={fieldErrors.department ? styles.inputError : ""}
                required
              >
                <option value="">Select department…</option>
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </Field>

            <Field label="Status" error={fieldErrors.status}>
              <select name="status" value={form.status} onChange={handleChange}>
                <option value="active">Active</option>
                <option value="away">Away</option>
                <option value="offline">Offline</option>
              </select>
            </Field>
          </div>

          <Field label="Email Address" error={fieldErrors.email}>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="jane@squarestech.com"
              className={fieldErrors.email ? styles.inputError : ""}
              required
            />
          </Field>

          <div className={styles.formActions}>
            <button type="button" className={styles.cancelBtn} onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className={styles.submitBtn} disabled={submitting}>
              {submitting ? "Saving…" : isEditing ? "Save Changes" : "Add Member"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Small helper sub-component for form field layout
function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={styles.field}>
      <label className={styles.label}>{label}</label>
      {children}
      {error && <span className={styles.fieldError}>{error}</span>}
    </div>
  );
}
