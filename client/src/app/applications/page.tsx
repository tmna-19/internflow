
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Application {
  id: string;
  company: string;
  role: string;
  location: string | null;
  jobType: string | null;
  status: string;
  notes: string | null;
  appliedDate: string;
  followUpDate: string | null;
  followUpCompleted: boolean;
}

const initialForm = {
  company: "",
  role: "",
  location: "",
  jobType: "Remote",
  status: "APPLIED",
  notes: "",
  followUpDate: "",
};
const exportApplicationsToCSV = (applications: Application[]) => {
  if (applications.length === 0) {
    alert("No applications available to export.");
    return;
  }

  const headers = [
    "Company",
    "Role",
    "Location",
    "Job Type",
    "Status",
    "Applied Date",
    "Notes",
  ];

  const rows = applications.map((app) => [
    app.company,
    app.role,
    app.location || "",
    app.jobType || "",
    app.status,
    new Date(app.appliedDate).toLocaleDateString(),
    app.notes || "",
  ]);

  const escapeCSV = (value: string) =>
    `"${String(value).replace(/"/g, '""')}"`;

  const csvContent = [
    headers.map(escapeCSV).join(","),
    ...rows.map((row) => row.map(escapeCSV).join(",")),
  ].join("\n");

  const blob = new Blob(["\uFEFF" + csvContent], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "internflow-applications.csv";
  link.click();

  URL.revokeObjectURL(url);
};
export default function ApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(initialForm);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [sortOrder, setSortOrder] = useState("newest");

  const applicationsPerPage = 6;

  // Fetch all applications
  const fetchApplications = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/applications",
        { credentials: "include" }
      );

      if (!response.ok) {
        throw new Error(
          "Unable to fetch applications. Please log in again."
        );
      }

      const data = await response.json();
      setApplications(data.applications);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  // Load applications when the page opens
  useEffect(() => {
    let ignore = false;

    const loadApplications = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/applications",
          { credentials: "include" }
        );

        if (!response.ok) {
          throw new Error(
            "Unable to fetch applications. Please log in again."
          );
        }

        const data = await response.json();

        if (!ignore) {
          setApplications(data.applications);
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong."
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadApplications();

    return () => {
      ignore = true;
    };
  }, []);

  // Search and filter applications
  const filteredApplications = applications.filter((application) => {
    const matchesSearch =
      application.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      application.role.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "ALL" || application.status === statusFilter;

    return matchesSearch && matchesStatus;
  });
  const sortedApplications = [...filteredApplications].sort((a, b) => {
    switch (sortOrder) {
      case "oldest":
        return (
          new Date(a.appliedDate).getTime() -
          new Date(b.appliedDate).getTime()
        );

      case "company-asc":
        return a.company.localeCompare(b.company);

      case "company-desc":
        return b.company.localeCompare(a.company);

      case "newest":
      default:
        return (
          new Date(b.appliedDate).getTime() -
          new Date(a.appliedDate).getTime()
        );
    }
  });
  const totalPages = Math.max(
    1,
    Math.ceil(sortedApplications.length / applicationsPerPage)
  );

  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedApplications = sortedApplications.slice(
    (safeCurrentPage - 1) * applicationsPerPage,
    safeCurrentPage * applicationsPerPage
  );
  // Load selected application into the form
  const handleEdit = (application: Application) => {
    setEditingId(application.id);

    setForm({
      company: application.company,
      role: application.role,
      location: application.location || "",
      jobType: application.jobType || "Remote",
      status: application.status,
      notes: application.notes || "",
      followUpDate: application.followUpDate
        ? application.followUpDate.slice(0, 10)
        : "",
    });
    setSuccess("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Cancel editing
  const handleCancelEdit = () => {
    setEditingId(null);
    setForm(initialForm);
    setError("");
    setSuccess("");
  };

  // Add a new application or update an existing one
  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      setSaving(true);

      const isEditing = editingId !== null;

      const response = await fetch(
        isEditing
          ? `http://localhost:5000/api/applications/${editingId}`
          : "http://localhost:5000/api/applications",
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify(form),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to save application."
        );
      }

      setSuccess(
        isEditing
          ? "Application updated successfully!"
          : "Application added successfully!"
      );

      setEditingId(null);
      setForm(initialForm);

      await fetchApplications();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete an application
  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this application?"
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `http://localhost:5000/api/applications/${id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to delete application."
        );
      }

      if (editingId === id) {
        setEditingId(null);
        setForm(initialForm);
      }

      setSuccess("Application deleted successfully!");

      await fetchApplications();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    }
  };

  return (
    <main className="min-h-screen bg-[#080B18] px-5 py-10 text-white sm:px-8">
      <div className="mx-auto max-w-6xl">

        {/* Navigation */}
        <nav className="flex items-center justify-between border-b border-white/10 pb-6">
          <Link href="/dashboard" className="text-2xl font-bold">
            Intern<span className="text-violet-400">Flow</span>
          </Link>

          <Link
            href="/dashboard"
            className="rounded-lg border border-white/10 px-4 py-2 text-sm hover:bg-white/10"
          >
            Back to Dashboard
          </Link>
        </nav>

        {/* Page Heading */}
        <section className="py-12">
          <p className="text-sm font-semibold uppercase tracking-widest text-violet-400">
            Application Manager
          </p>


          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="mt-3 text-4xl font-bold">
                My Applications
              </h1>

              <p className="mt-3 text-gray-400">
                Keep track of all your internship applications in one place.
              </p>
            </div>

            <button
              type="button"
              onClick={() => exportApplicationsToCSV(applications)}
              className="rounded-xl bg-violet-600 px-6 py-3 font-medium text-white transition hover:bg-violet-700"
            >
              Export CSV
            </button>
          </div>
        </section>


        {/* Application Form */}
        <section className="mb-12 rounded-2xl border border-white/10 bg-[#111629] p-6 sm:p-8">
          <h2 className="mb-6 text-2xl font-semibold">
            {editingId ? "Edit Application" : "Add New Application"}
          </h2>

          <form
            onSubmit={handleSubmit}
            className="grid gap-5 sm:grid-cols-2"
          >
            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Company Name *
              </label>
              <input
                required
                value={form.company}
                onChange={(e) =>
                  setForm({ ...form, company: e.target.value })
                }
                placeholder="e.g. Google"
                className="w-full rounded-xl border border-white/10 bg-[#080B18] px-4 py-3 outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Job Role *
              </label>
              <input
                required
                value={form.role}
                onChange={(e) =>
                  setForm({ ...form, role: e.target.value })
                }
                placeholder="e.g. Frontend Developer Intern"
                className="w-full rounded-xl border border-white/10 bg-[#080B18] px-4 py-3 outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Location
              </label>
              <input
                value={form.location}
                onChange={(e) =>
                  setForm({ ...form, location: e.target.value })
                }
                placeholder="e.g. Remote / Bangalore"
                className="w-full rounded-xl border border-white/10 bg-[#080B18] px-4 py-3 outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Job Type
              </label>
              <select
                value={form.jobType}
                onChange={(e) =>
                  setForm({ ...form, jobType: e.target.value })
                }
                className="w-full rounded-xl border border-white/10 bg-[#080B18] px-4 py-3 outline-none focus:border-violet-500"
              >
                <option value="Remote">Remote</option>
                <option value="Onsite">Onsite</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Application Status
              </label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value })
                }
                className="w-full rounded-xl border border-white/10 bg-[#080B18] px-4 py-3 outline-none focus:border-violet-500"
              >
                <option value="APPLIED">Applied</option>
                <option value="INTERVIEW">Interview</option>
                <option value="OFFER">Offer</option>
                <option value="REJECTED">Rejected</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Notes
              </label>
              <input
                value={form.notes}
                onChange={(e) =>
                  setForm({ ...form, notes: e.target.value })
                }
                placeholder="Additional details..."
                className="w-full rounded-xl border border-white/10 bg-[#080B18] px-4 py-3 outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Follow-up Date
              </label>

              <input
                type="date"
                value={form.followUpDate}
                onChange={(e) =>
                  setForm({ ...form, followUpDate: e.target.value })
                }
                className="w-full rounded-xl border border-white/10 bg-[#080B18] px-4 py-3 text-white outline-none focus:border-violet-500"
              />
            </div>

            {error && (
              <p className="text-sm text-red-400 sm:col-span-2">
                {error}
              </p>
            )}

            {success && (
              <p className="text-sm text-green-400 sm:col-span-2">
                {success}
              </p>
            )}

            <div className="flex flex-wrap gap-3 sm:col-span-2">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 rounded-xl bg-violet-600 px-6 py-3 font-semibold transition hover:bg-violet-500 disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Application"
                    : "+ Add Application"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="rounded-xl border border-white/20 px-6 py-3 font-semibold transition hover:bg-white/10"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Search and Filter */}
        <section className="mb-8 grid gap-4 sm:grid-cols-3">

          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search by company or job role..."
            className="w-full rounded-xl border border-white/10 bg-[#111629] px-4 py-3 text-white outline-none focus:border-violet-500"
          />

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full rounded-xl border border-white/10 bg-[#111629] px-4 py-3 text-white outline-none focus:border-violet-500"
          >
            <option value="ALL">All Applications</option>
            <option value="APPLIED">Applied</option>
            <option value="INTERVIEW">Interview</option>
            <option value="OFFER">Offer</option>
            <option value="REJECTED">Rejected</option>
          </select>

          <select
            value={sortOrder}
            onChange={(e) => {
              setSortOrder(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full rounded-xl border border-white/10 bg-[#111629] px-4 py-3 text-white outline-none focus:border-violet-500"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="company-asc">Company Name (A–Z)</option>
            <option value="company-desc">Company Name (Z–A)</option>
          </select>

        </section>
        {/* Saved Applications */}
        <section>
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl font-bold">
              Saved Applications
            </h2>

            <span className="rounded-full bg-violet-500/10 px-4 py-2 text-sm text-violet-400">
              {filteredApplications.length} Applications
            </span>
          </div>

          {loading ? (
            <p className="text-gray-400">
              Loading applications...
            </p>
          ) : filteredApplications.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/10 p-10 text-center">
              <h3 className="text-xl font-semibold">
                No applications yet
              </h3>

              <p className="mt-2 text-gray-400">
                Add your first internship application using the form above.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {paginatedApplications.map((application) => (
                <div
                  key={application.id}
                  className="rounded-2xl border border-white/10 bg-[#111629] p-6"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-xl font-semibold">
                        {application.company}
                      </h3>

                      <p className="mt-1 text-sm text-violet-400">
                        {application.role}
                      </p>
                    </div>

                    <span className="rounded-full bg-violet-500/10 px-3 py-1 text-xs text-violet-400">
                      {application.status}
                    </span>
                  </div>

                  <p className="mt-4 text-sm text-gray-400">
                    {application.location || "Location not specified"}
                  </p>

                  <p className="mt-1 text-sm text-gray-400">
                    {application.jobType || "Job type not specified"}
                  </p>
                  {application.followUpDate && (
                    <p className="mt-3 text-sm text-amber-400">
                      Follow-up Date:{" "}
                      {new Date(application.followUpDate).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  )}
                  {application.notes && (
                    <p className="mt-4 text-sm text-gray-300">
                      {application.notes}
                    </p>
                  )}

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="mt-8 flex flex-wrap items-center justify-between gap-4">

                      <p className="text-sm text-gray-400">
                        Page {safeCurrentPage} of {totalPages}
                      </p>

                      <div className="flex gap-3">

                        <button
                          type="button"
                          onClick={() =>
                            setCurrentPage((prev) => Math.max(prev - 1, 1))
                          }
                          disabled={safeCurrentPage === 1}
                          className="rounded-lg border border-white/10 px-5 py-2 text-sm transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          Previous
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setCurrentPage((prev) =>
                              Math.min(prev + 1, totalPages)
                            )
                          }
                          disabled={safeCurrentPage === totalPages}
                          className="rounded-lg bg-violet-600 px-5 py-2 text-sm font-medium transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          Next
                        </button>

                      </div>
                    </div>
                  )}


                  <div className="mt-5 flex gap-3">
                    <button
                      type="button"
                      onClick={() => handleEdit(application)}
                      className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium hover:bg-violet-500"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(application.id)}
                      className="rounded-lg bg-red-600/20 px-4 py-2 text-sm font-medium text-red-400 transition hover:bg-red-600 hover:text-white"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

      </div>
    </main>
  );
}
