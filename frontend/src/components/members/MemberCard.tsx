

"use client";

import { useState } from "react";
import type { Member } from "@/types/member";
import styles from "./MemberCard.module.css";

interface MemberCardProps {
  member: Member;
  onEdit: (member: Member) => void;
  onDelete: (id: string) => void;
}

const STATUS_LABELS: Record<string, string> = {
  active: "Active",
  away: "Away",
  offline: "Offline",
};

const PRIORITY_COLORS: Record<string, string> = {
  high: "#ef4444",
  medium: "#f59e0b",
  low: "#10b981",
};

export default function MemberCard({ member, onEdit, onDelete }: MemberCardProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setDeleting(true);
    try {
      await onDelete(member.id);
    } catch {
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  const doneTasks = member.tasks.filter((t) => t.status === "done").length;
  const totalTasks = member.tasks.length;

  return (
    <div className={styles.card}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.avatarWrap}>
          <div className={styles.avatar} data-status={member.status}>
            {member.avatar}
          </div>
          <span className={styles.statusDot} data-status={member.status} />
        </div>
        <div className={styles.info}>
          <h3 className={styles.name}>{member.name}</h3>
          <p className={styles.role}>{member.role}</p>
          <span className={styles.dept}>{member.department}</span>
        </div>
      </div>

      {/* Email */}
      <a href={`mailto:${member.email}`} className={styles.email}>
        {member.email}
      </a>

      {/* Task Progress */}
      {totalTasks > 0 && (
        <div className={styles.taskSection}>
          <div className={styles.taskHeader}>
            <span>Tasks</span>
            <span>{doneTasks}/{totalTasks} done</span>
          </div>
          <div className={styles.progressBar}>
            <div
              className={styles.progressFill}
              style={{ width: `${totalTasks > 0 ? (doneTasks / totalTasks) * 100 : 0}%` }}
            />
          </div>
          <div className={styles.taskList}>
            {member.tasks.slice(0, 3).map((task) => (
              <div key={task.id} className={styles.task} data-status={task.status}>
                <span
                  className={styles.taskDot}
                  style={{ background: PRIORITY_COLORS[task.priority] }}
                />
                <span className={styles.taskTitle}>{task.title}</span>
                <span className={styles.taskStatus}>{task.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className={styles.actions}>
        <button className={styles.editBtn} onClick={() => onEdit(member)}>
          Edit
        </button>

        {confirmDelete ? (
          <div className={styles.confirmRow}>
            <span className={styles.confirmText}>Sure?</span>
            <button
              className={styles.confirmYes}
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? "…" : "Yes, delete"}
            </button>
            <button className={styles.confirmNo} onClick={() => setConfirmDelete(false)}>
              Cancel
            </button>
          </div>
        ) : (
          <button className={styles.deleteBtn} onClick={handleDelete}>
            Delete
          </button>
        )}
      </div>
    </div>
  );
}
