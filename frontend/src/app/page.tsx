"use client";

import { useState, useMemo } from "react";
import { useMembers } from "@/hooks/useMembers";
import MemberCard from "@/components/members/MemberCard";
import MemberForm from "@/components/members/MemberForm";
import type { Member, MemberFormData } from "@/types/member";
import styles from "./page.module.css";

export default function HomePage() {
  const { members, loading, error, refetch, createMember, updateMember, deleteMember } = useMembers();

  const [showForm, setShowForm] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [search, setSearch] = useState("");
  const [filterDept, setFilterDept] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  // Client-side filtering
  const filtered = useMemo(() => {
    return members.filter((m) => {
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q);
      const matchDept = !filterDept || m.department === filterDept;
      const matchStatus = !filterStatus || m.status === filterStatus;
      return matchSearch && matchDept && matchStatus;
    });
  }, [members, search, filterDept, filterStatus]);

  const departments = useMemo(
    () => Array.from(new Set(members.map((m) => m.department))).sort(),
    [members]
  );

  // Stats
  const stats = useMemo(() => ({
    total: members.length,
    active: members.filter((m) => m.status === "active").length,
    tasks: members.reduce((acc, m) => acc + m.tasks.length, 0),
    done: members.reduce((acc, m) => acc + m.tasks.filter((t) => t.status === "done").length, 0),
  }), [members]);

  const handleEdit = (member: Member) => {
    setEditingMember(member);
    setShowForm(true);
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingMember(null);
  };

  const handleSubmit = async (data: MemberFormData) => {
    if (editingMember) {
      await updateMember(editingMember.id, data);
    } else {
      await createMember(data);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteMember(id);
  };

  return (
    <div className={styles.page}>
      {/* Sidebar */}
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <div className={styles.brandIcon}>ST</div>
          <div>
            <div className={styles.brandName}>SquaresTech</div>
            <div className={styles.brandSub}>Team Directory</div>
          </div>
        </div>

        <nav className={styles.nav}>
          <a className={`${styles.navItem} ${styles.navActive}`}>
            <span className={styles.navIcon}>👥</span> Members
          </a>
        </nav>

        <div className={styles.statCards}>
          <div className={styles.statCard}>
            <span className={styles.statNum}>{stats.total}</span>
            <span className={styles.statLabel}>Total Members</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statNum} style={{ color: "#10b981" }}>{stats.active}</span>
            <span className={styles.statLabel}>Active Now</span>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className={styles.main}>
        {/* Top bar */}
        <header className={styles.topbar}>
          <div>
            <h1 className={styles.pageTitle}>Team Directory</h1>
            <p className={styles.pageSubtitle}>
              {filtered.length} of {members.length} members
            </p>
          </div>
          <button className={styles.addBtn} onClick={() => setShowForm(true)}>
            + Add Member
          </button>
        </header>

        {/* Filters */}
        <div className={styles.filters}>
          <input
            className={styles.searchInput}
            type="search"
            placeholder="Search by name, role or email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className={styles.select}
            value={filterDept}
            onChange={(e) => setFilterDept(e.target.value)}
          >
            <option value="">All Departments</option>
            {departments.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
          <select
            className={styles.select}
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="away">Away</option>
            <option value="offline">Offline</option>
          </select>
          {(search || filterDept || filterStatus) && (
            <button
              className={styles.clearBtn}
              onClick={() => { setSearch(""); setFilterDept(""); setFilterStatus(""); }}
            >
              Clear
            </button>
          )}
        </div>

        {/* States */}
        {loading && (
          <div className={styles.stateBox}>
            <div className={styles.spinner} />
            <p>Loading team members…</p>
          </div>
        )}

        {error && !loading && (
          <div className={styles.errorBox}>
            <p className={styles.errorTitle}>Failed to load members</p>
            <p className={styles.errorMsg}>{error}</p>
            <button className={styles.retryBtn} onClick={refetch}>Retry</button>
          </div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <div className={styles.stateBox}>
            <p className={styles.emptyTitle}>
              {members.length === 0 ? "No team members yet" : "No members match your filters"}
            </p>
            {members.length === 0 && (
              <button className={styles.addBtn} onClick={() => setShowForm(true)}>
                + Add your first member
              </button>
            )}
          </div>
        )}

        {/* Grid */}
        {!loading && !error && filtered.length > 0 && (
          <div className={styles.grid}>
            {filtered.map((member) => (
              <MemberCard
                key={member.id}
                member={member}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </main>

      {/* Form modal */}
      {showForm && (
        <MemberForm
          member={editingMember}
          onSubmit={handleSubmit}
          onClose={handleFormClose}
        />
      )}
    </div>
  );
}
