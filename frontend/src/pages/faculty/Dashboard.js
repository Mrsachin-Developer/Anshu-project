import React, { useState } from "react";
import { Routes, Route } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Layout from "../../components/shared/Layout";
import StatCard from "../../components/shared/StatCard";
import DataTable from "../../components/shared/DataTable";
import { classesAPI, schedulesAPI, attendanceAPI } from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";
import toast from "react-hot-toast";

const STATUS_COLORS = {
  present: { bg: "#dcfce7", color: "#166534" },
  absent: { bg: "#fee2e2", color: "#991b1b" },
  late: { bg: "#fef3c7", color: "#92400e" },
  excused: { bg: "#ede9fe", color: "#5b21b6" },
};
const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

// ── Overview ──────────────────────────────────────────────────────────────────
function Overview() {
  const { user } = useAuth();
  const { data } = useQuery({
    queryKey: ["my-classes"],
    queryFn: () => classesAPI.getAll({ faculty: user._id }),
  });
  const { data: analyticsData } = useQuery({
    queryKey: ["analytics"],
    queryFn: () => attendanceAPI.getAnalytics(),
  });

  const classes = data?.data?.classes || [];
  const analytics = analyticsData?.data || [];
  const totalStudents = classes.reduce(
    (s, c) => s + (c.students?.length || 0),
    0,
  );
  const last = analytics[analytics.length - 1];
  const todayPct = last?.total
    ? ((last.present / last.total) * 100).toFixed(1)
    : "—";

  return (
    <div className="animate-in">
      <div style={{ marginBottom: 32 }}>
        <h1
          style={{
            fontSize: 28,
            fontWeight: 800,
            color: "#0f172a",
            marginBottom: 4,
          }}
        >
          Faculty Dashboard
        </h1>
        <p style={{ color: "#64748b", fontSize: 15 }}>
          Manage your classes and track attendance
        </p>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: 16,
          marginBottom: 36,
        }}
      >
        <StatCard
          title="My Classes"
          value={classes.length}
          icon="📚"
          color="#0891b2"
        />
        <StatCard
          title="Total Students"
          value={totalStudents}
          icon="👨‍🎓"
          color="#7c3aed"
        />
        <StatCard
          title="Today's Attendance"
          value={todayPct + (todayPct !== "—" ? "%" : "")}
          icon="✅"
          color="#059669"
        />
        <StatCard
          title="Sessions (30d)"
          value={analytics.length}
          icon="🗓"
          color="#d97706"
        />
      </div>
      <DataTable
        title="My Classes"
        columns={[
          { key: "name", label: "Class" },
          {
            key: "code",
            label: "Code",
            render: (v) => (
              <code
                style={{
                  background: "#f1f5f9",
                  padding: "2px 8px",
                  borderRadius: 4,
                  fontSize: 12,
                }}
              >
                {v}
              </code>
            ),
          },
          {
            key: "department",
            label: "Department",
            render: (v) => v?.name || "—",
          },
          {
            key: "students",
            label: "Enrolled",
            render: (v) => <strong>{v?.length || 0}</strong>,
          },
          {
            key: "semester",
            label: "Semester",
            render: (v) => (v ? `Sem ${v}` : "—"),
          },
        ]}
        data={classes}
      />
    </div>
  );
}

// ── Schedules ─────────────────────────────────────────────────────────────────
function SchedulesPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    class: "",
    dayOfWeek: "Monday",
    startTime: "09:00",
    endTime: "10:00",
    room: "",
  });

  const { data: classesData } = useQuery({
    queryKey: ["my-classes"],
    queryFn: () => classesAPI.getAll({ faculty: user._id }),
  });
  const { data: schData, isLoading } = useQuery({
    queryKey: ["schedules"],
    queryFn: () => schedulesAPI.getAll(),
  });

  const classes = classesData?.data?.classes || [];
  const schedules = schData?.data || [];

  const create = useMutation({
    mutationFn: () => schedulesAPI.create({ ...form, faculty: user._id }),
    onSuccess: () => {
      qc.invalidateQueries(["schedules"]);
      toast.success("Schedule created!");
      resetForm();
    },
    onError: (err) => toast.error(err.message || "Conflict detected"),
  });

  const update = useMutation({
    mutationFn: (id) => schedulesAPI.update(id, form),
    onSuccess: () => {
      qc.invalidateQueries(["schedules"]);
      toast.success("Schedule updated!");
      resetForm();
    },
    onError: (err) => toast.error(err.message || "Update failed"),
  });

  const remove = useMutation({
    mutationFn: schedulesAPI.delete,
    onSuccess: () => {
      qc.invalidateQueries(["schedules"]);
      toast.success("Deleted");
    },
  });

  const resetForm = () => {
    setForm({
      class: "",
      dayOfWeek: "Monday",
      startTime: "09:00",
      endTime: "10:00",
      room: "",
    });
    setEditingId(null);
    setOpen(false);
  };

  const handleEdit = (schedule) => {
    setForm({
      class: schedule.class._id,
      dayOfWeek: schedule.dayOfWeek,
      startTime: schedule.startTime,
      endTime: schedule.endTime,
      room: schedule.room || "",
    });
    setEditingId(schedule._id);
    setOpen(true);
  };

  const handleSubmit = () => {
    if (editingId) {
      update.mutate(editingId);
    } else {
      create.mutate();
    }
  };

  const cols = [
    { key: "class", label: "Class", render: (v) => v?.name || "—" },
    { key: "dayOfWeek", label: "Day" },
    { key: "startTime", label: "Start" },
    { key: "endTime", label: "End" },
    { key: "room", label: "Room", render: (v) => v || "TBD" },
    {
      key: "_id",
      label: "Actions",
      render: (_, row) => (
        <div style={{ display: "flex", gap: 8 }}>
          <button
            onClick={() => handleEdit(row)}
            style={{
              background: "#eff6ff",
              color: "#2563eb",
              border: "none",
              padding: "4px 12px",
              borderRadius: 6,
              cursor: "pointer",
              fontSize: 12,
              fontWeight: 600,
              fontFamily: "'Plus Jakarta Sans', sans-serif",
            }}
          >
            Edit
          </button>
          <button
            onClick={() => remove.mutate(row._id)}
            style={{
              background: "#fef2f2",
              color: "#dc2626",
              border: "none",
              padding: "4px 12px",
              borderRadius: 6,
              cursor: "pointer",
              fontSize: 12,
              fontWeight: 600,
              fontFamily: "'Plus Jakarta Sans', sans-serif",
            }}
          >
            Delete
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="animate-in">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 24,
        }}
      >
        <h1 style={{ fontSize: 26, fontWeight: 800, color: "#0f172a" }}>
          Class Schedules
        </h1>
        <button
          onClick={() => setOpen((o) => !o)}
          style={{
            background: "#0891b2",
            color: "white",
            border: "none",
            padding: "9px 18px",
            borderRadius: 9,
            fontWeight: 700,
            fontSize: 13,
            cursor: "pointer",
            fontFamily: "'Plus Jakarta Sans', sans-serif",
          }}
        >
          {editingId ? "Edit Schedule" : "+ Add Schedule"}
        </button>
      </div>
      {open && (
        <div
          style={{
            background: "#f0f9ff",
            border: "1px solid #bae6fd",
            borderRadius: 12,
            padding: 20,
            marginBottom: 16,
            display: "grid",
            gridTemplateColumns: "repeat(5, 1fr) auto",
            gap: 12,
            alignItems: "flex-end",
          }}
        >
          <div>
            <label
              style={{
                display: "block",
                fontSize: 12,
                fontWeight: 700,
                color: "#374151",
                marginBottom: 5,
              }}
            >
              Class
            </label>
            <select
              value={form.class}
              onChange={(e) =>
                setForm((f) => ({ ...f, class: e.target.value }))
              }
              style={{
                padding: "9px 10px",
                border: "1.5px solid #e5e7eb",
                borderRadius: 8,
                fontSize: 12,
                width: "100%",
                background: "white",
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                outline: "none",
              }}
            >
              <option value="">Select...</option>
              {classes.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              style={{
                display: "block",
                fontSize: 12,
                fontWeight: 700,
                color: "#374151",
                marginBottom: 5,
              }}
            >
              Day
            </label>
            <select
              value={form.dayOfWeek}
              onChange={(e) =>
                setForm((f) => ({ ...f, dayOfWeek: e.target.value }))
              }
              style={{
                padding: "9px 10px",
                border: "1.5px solid #e5e7eb",
                borderRadius: 8,
                fontSize: 12,
                width: "100%",
                background: "white",
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                outline: "none",
              }}
            >
              {DAYS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          {[
            ["startTime", "Start Time"],
            ["endTime", "End Time"],
            ["room", "Room"],
          ].map(([key, label]) => (
            <div key={key}>
              <label
                style={{
                  display: "block",
                  fontSize: 12,
                  fontWeight: 700,
                  color: "#374151",
                  marginBottom: 5,
                }}
              >
                {label}
              </label>
              <input
                type={key.includes("Time") ? "time" : "text"}
                value={form[key]}
                onChange={(e) =>
                  setForm((f) => ({ ...f, [key]: e.target.value }))
                }
                placeholder={key === "room" ? "e.g. B204" : ""}
                style={{
                  padding: "9px 10px",
                  border: "1.5px solid #e5e7eb",
                  borderRadius: 8,
                  fontSize: 12,
                  width: "100%",
                  boxSizing: "border-box",
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                  outline: "none",
                }}
              />
            </div>
          ))}
          <div style={{ display: "flex", gap: 8 }}>
            <button
              onClick={handleSubmit}
              disabled={!form.class || create.isPending || update.isPending}
              style={{
                background: "#059669",
                color: "white",
                border: "none",
                padding: "10px 16px",
                borderRadius: 8,
                fontWeight: 700,
                fontSize: 13,
                cursor: "pointer",
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                height: 40,
              }}
            >
              {editingId ? "Update" : "Save"}
            </button>
            {editingId && (
              <button
                onClick={resetForm}
                style={{
                  background: "#6b7280",
                  color: "white",
                  border: "none",
                  padding: "10px 16px",
                  borderRadius: 8,
                  fontWeight: 700,
                  fontSize: 13,
                  cursor: "pointer",
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                  height: 40,
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </div>
      )}
      <DataTable
        columns={cols}
        data={schedules}
        loading={isLoading}
        emptyText="No schedules created yet"
      />
    </div>
  );
}

// ── Mark Attendance ────────────────────────────────────────────────────────────
function AttendancePage() {
  const { user } = useAuth();
  const [classId, setClassId] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [statusMap, setStatusMap] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const { data: classesData } = useQuery({
    queryKey: ["my-classes"],
    queryFn: () => classesAPI.getAll({ faculty: user._id }),
  });
  const { data: classDetail } = useQuery({
    queryKey: ["class", classId],
    queryFn: () => classesAPI.getById(classId),
    enabled: !!classId,
  });

  const classes = classesData?.data?.classes || [];
  const students = classDetail?.data?.students || [];

  const markAll = (status) => {
    const map = {};
    students.forEach((s) => {
      map[s._id] = status;
    });
    setStatusMap(map);
  };

  const submit = async () => {
    if (!classId || !date) {
      toast.error("Select class and date");
      return;
    }
    setSubmitting(true);
    try {
      await attendanceAPI.mark({
        classId,
        date,
        attendanceData: students.map((s) => ({
          student: s._id,
          status: statusMap[s._id] || "absent",
        })),
      });
      toast.success("Attendance saved!");
      setStatusMap({});
    } catch {
      toast.error("Failed to save attendance");
    } finally {
      setSubmitting(false);
    }
  };

  const marked = Object.keys(statusMap).length;
  const total = students.length;

  return (
    <div className="animate-in">
      <h1
        style={{
          fontSize: 26,
          fontWeight: 800,
          color: "#0f172a",
          marginBottom: 24,
        }}
      >
        Mark Attendance
      </h1>
      <div
        style={{
          background: "white",
          borderRadius: 14,
          padding: 28,
          border: "1px solid #f1f5f9",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 16,
            marginBottom: 24,
          }}
        >
          <div>
            <label
              style={{
                display: "block",
                fontSize: 13,
                fontWeight: 600,
                color: "#374151",
                marginBottom: 6,
              }}
            >
              Class
            </label>
            <select
              value={classId}
              onChange={(e) => {
                setClassId(e.target.value);
                setStatusMap({});
              }}
              style={{
                width: "100%",
                padding: "11px 14px",
                border: "1.5px solid #e5e7eb",
                borderRadius: 9,
                fontSize: 13,
                background: "white",
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                outline: "none",
              }}
            >
              <option value="">Choose a class...</option>
              {classes.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name} ({c.code})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              style={{
                display: "block",
                fontSize: 13,
                fontWeight: 600,
                color: "#374151",
                marginBottom: 6,
              }}
            >
              Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              style={{
                width: "100%",
                padding: "11px 14px",
                border: "1.5px solid #e5e7eb",
                borderRadius: 9,
                fontSize: 13,
                boxSizing: "border-box",
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                outline: "none",
              }}
            />
          </div>
        </div>

        {students.length > 0 ? (
          <>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 16,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span
                  style={{ fontSize: 13, color: "#64748b", fontWeight: 500 }}
                >
                  Mark all:
                </span>
                {Object.keys(STATUS_COLORS).map((s) => (
                  <button
                    key={s}
                    onClick={() => markAll(s)}
                    style={{
                      padding: "5px 14px",
                      borderRadius: 6,
                      border: "none",
                      background: STATUS_COLORS[s].bg,
                      color: STATUS_COLORS[s].color,
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: "pointer",
                      textTransform: "capitalize",
                      fontFamily: "'Plus Jakarta Sans', sans-serif",
                    }}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <span style={{ fontSize: 12, color: "#94a3b8" }}>
                {marked}/{total} marked
              </span>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 8,
                marginBottom: 24,
                maxHeight: 420,
                overflowY: "auto",
              }}
            >
              {students.map((s, i) => {
                const status = statusMap[s._id];
                return (
                  <div
                    key={s._id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "14px 18px",
                      background: "#f8fafc",
                      borderRadius: 10,
                      border: `1.5px solid ${status ? STATUS_COLORS[status].bg : "#f1f5f9"}`,
                      transition: "border-color 0.15s",
                    }}
                  >
                    <div
                      style={{ display: "flex", alignItems: "center", gap: 12 }}
                    >
                      <div
                        style={{
                          width: 34,
                          height: 34,
                          borderRadius: "50%",
                          background: "#e2e8f0",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: 13,
                          fontWeight: 700,
                          color: "#475569",
                          flexShrink: 0,
                        }}
                      >
                        {s.name?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div
                          style={{
                            fontSize: 14,
                            fontWeight: 600,
                            color: "#0f172a",
                          }}
                        >
                          {s.name}
                        </div>
                        <div style={{ fontSize: 12, color: "#94a3b8" }}>
                          {s.rollNumber || s.email}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 6 }}>
                      {Object.keys(STATUS_COLORS).map((st) => (
                        <button
                          key={st}
                          onClick={() =>
                            setStatusMap((m) => ({ ...m, [s._id]: st }))
                          }
                          style={{
                            padding: "6px 13px",
                            borderRadius: 7,
                            fontFamily: "'Plus Jakarta Sans', sans-serif",
                            border: `2px solid ${status === st ? STATUS_COLORS[st].color : "#e5e7eb"}`,
                            background:
                              status === st ? STATUS_COLORS[st].bg : "white",
                            color:
                              status === st
                                ? STATUS_COLORS[st].color
                                : "#94a3b8",
                            fontSize: 12,
                            fontWeight: 700,
                            cursor: "pointer",
                            textTransform: "capitalize",
                            transition: "all 0.12s",
                          }}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              onClick={submit}
              disabled={submitting}
              style={{
                background: submitting ? "#93c5fd" : "#0891b2",
                color: "white",
                border: "none",
                padding: "13px 28px",
                borderRadius: 10,
                fontWeight: 700,
                fontSize: 15,
                cursor: submitting ? "not-allowed" : "pointer",
                fontFamily: "'Plus Jakarta Sans', sans-serif",
              }}
            >
              {submitting
                ? "Saving..."
                : `Submit Attendance (${students.length} students)`}
            </button>
          </>
        ) : classId ? (
          <div style={{ textAlign: "center", padding: 48, color: "#94a3b8" }}>
            No students enrolled in this class
          </div>
        ) : (
          <div style={{ textAlign: "center", padding: 48, color: "#94a3b8" }}>
            Select a class to get started
          </div>
        )}
      </div>
    </div>
  );
}

// ── Reports ────────────────────────────────────────────────────────────────────
function ReportsPage() {
  const { user } = useAuth();
  const { data: classesData } = useQuery({
    queryKey: ["my-classes"],
    queryFn: () => classesAPI.getAll({ faculty: user._id }),
  });
  const [classId, setClassId] = useState("");
  const [date, setDate] = useState("");
  const classes = classesData?.data?.classes || [];

  const { data, isLoading } = useQuery({
    queryKey: ["attendance-records", classId, date],
    queryFn: () => attendanceAPI.getByClass(classId, date ? { date } : {}),
    enabled: !!classId,
  });
  const records = data?.data?.records || [];

  const download = async (type) => {
    try {
      const params = new URLSearchParams({
        classId,
        ...(date && { startDate: date, endDate: date }),
      });
      const res = await fetch(
        `${process.env.REACT_APP_API_URL}/reports/${type}?${params}`,
        {
          headers: { Authorization: "Bearer " + localStorage.getItem("token") },
        },
      );
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `attendance.${type}`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Downloaded!");
    } catch {
      toast.error("Download failed");
    }
  };

  const cols = [
    { key: "student", label: "Student", render: (v) => v?.name || "—" },
    { key: "student", label: "Roll No", render: (v) => v?.rollNumber || "—" },
    {
      key: "date",
      label: "Date",
      render: (v) => new Date(v).toLocaleDateString(),
    },
    {
      key: "status",
      label: "Status",
      render: (v) => (
        <span
          style={{
            ...STATUS_COLORS[v],
            padding: "3px 10px",
            borderRadius: 100,
            fontSize: 12,
            fontWeight: 700,
            textTransform: "capitalize",
          }}
        >
          {v}
        </span>
      ),
    },
    { key: "remarks", label: "Remarks", render: (v) => v || "—" },
  ];

  return (
    <div className="animate-in">
      <h1
        style={{
          fontSize: 26,
          fontWeight: 800,
          color: "#0f172a",
          marginBottom: 24,
        }}
      >
        Attendance Reports
      </h1>
      <div
        style={{
          background: "white",
          borderRadius: 14,
          padding: 20,
          border: "1px solid #f1f5f9",
          marginBottom: 20,
          display: "grid",
          gridTemplateColumns: "1fr 1fr auto auto",
          gap: 12,
          alignItems: "flex-end",
        }}
      >
        <div>
          <label
            style={{
              display: "block",
              fontSize: 12,
              fontWeight: 700,
              color: "#374151",
              marginBottom: 6,
            }}
          >
            Class
          </label>
          <select
            value={classId}
            onChange={(e) => setClassId(e.target.value)}
            style={{
              width: "100%",
              padding: "10px 12px",
              border: "1.5px solid #e5e7eb",
              borderRadius: 8,
              fontSize: 13,
              background: "white",
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              outline: "none",
            }}
          >
            <option value="">Select class</option>
            {classes.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label
            style={{
              display: "block",
              fontSize: 12,
              fontWeight: 700,
              color: "#374151",
              marginBottom: 6,
            }}
          >
            Filter by Date
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            style={{
              width: "100%",
              padding: "10px 12px",
              border: "1.5px solid #e5e7eb",
              borderRadius: 8,
              fontSize: 13,
              boxSizing: "border-box",
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              outline: "none",
            }}
          />
        </div>
        <button
          onClick={() => download("csv")}
          disabled={!classId}
          style={{
            padding: "10px 18px",
            background: "#059669",
            color: "white",
            border: "none",
            borderRadius: 8,
            fontWeight: 700,
            fontSize: 13,
            cursor: "pointer",
            fontFamily: "'Plus Jakarta Sans', sans-serif",
          }}
        >
          CSV
        </button>
        <button
          onClick={() => download("pdf")}
          disabled={!classId}
          style={{
            padding: "10px 18px",
            background: "#dc2626",
            color: "white",
            border: "none",
            borderRadius: 8,
            fontWeight: 700,
            fontSize: 13,
            cursor: "pointer",
            fontFamily: "'Plus Jakarta Sans', sans-serif",
          }}
        >
          PDF
        </button>
      </div>
      {classId && (
        <DataTable
          columns={cols}
          data={records}
          loading={isLoading}
          emptyText="No attendance records found"
        />
      )}
    </div>
  );
}

export default function FacultyDashboard() {
  return (
    <Layout>
      <Routes>
        <Route index element={<Overview />} />
        <Route path="schedules" element={<SchedulesPage />} />
        <Route path="attendance" element={<AttendancePage />} />
        <Route path="reports" element={<ReportsPage />} />
      </Routes>
    </Layout>
  );
}
