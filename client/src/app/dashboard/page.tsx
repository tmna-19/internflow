
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import DashboardAnalytics from "@/components/DashboardAnalytics";
import {
  LayoutDashboard,
  BriefcaseBusiness,
  UserRound,
  House,
  LogOut,
  Bell,
  Sparkles,
} from "lucide-react";

interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}
interface Application {
  id: string;
  company: string;
  role: string;
  location: string | null;
  jobType: string | null;
  status: string;
  appliedDate: string;
  followUpDate: string | null;
  followUpCompleted: boolean;
}
interface Activity {
  id: string;
  action: string;
  message: string;
  createdAt: string;
}
interface DashboardStats {
  total: number;
  interviews: number;
  offers: number;
  rejected: number;
  applied: number;
}

export default function DashboardPage() {
  const router = useRouter();
  const pathname = usePathname();
  const [loggingOut, setLoggingOut] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [applications, setApplications] = useState<Application[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  // Get today's date without the time
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Upcoming follow-up reminders
  const upcomingReminders = applications
    .filter((app) => {
      if (!app.followUpDate || app.followUpCompleted) return false;

      const followUp = new Date(
        `${app.followUpDate.slice(0, 10)}T00:00:00`
      );

      return followUp >= today;
    })
    .sort(
      (a, b) =>
        new Date(a.followUpDate!).getTime() -
        new Date(b.followUpDate!).getTime()
    );

  // Overdue follow-up reminders
  const overdueReminders = applications
    .filter((app) => {
      if (!app.followUpDate || app.followUpCompleted) return false;

      const followUp = new Date(
        `${app.followUpDate.slice(0, 10)}T00:00:00`
      );

      return followUp < today;
    })
    .sort(
      (a, b) =>
        new Date(a.followUpDate!).getTime() -
        new Date(b.followUpDate!).getTime()
    );
  // Completed follow-up reminders
  const completedReminders = applications
    .filter(
      (app) => app.followUpDate && app.followUpCompleted
    )
    .sort(
      (a, b) =>
        new Date(b.followUpDate!).getTime() -
        new Date(a.followUpDate!).getTime()
    );
  const [stats, setStats] = useState<DashboardStats>({
    total: 0,
    interviews: 0,
    offers: 0,
    rejected: 0,
    applied: 0,
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Fetch logged-in user
        const userResponse = await fetch(
          "http://localhost:5000/api/auth/me",
          {
            method: "GET",
            credentials: "include",
          }
        );

        if (!userResponse.ok) {
          router.push("/login");
          return;
        }

        const userData = await userResponse.json();
        setUser(userData.user);

        // Fetch user's applications
        const applicationsResponse = await fetch(
          "http://localhost:5000/api/applications",
          {
            method: "GET",
            credentials: "include",
          }
        );

        if (!applicationsResponse.ok) {
          throw new Error("Unable to fetch applications.");
        }

        const applicationsData = await applicationsResponse.json();

        const applications: Application[] =
          applicationsData.applications || [];
        setApplications(applications);

        // Calculate dashboard statistics
        setStats({
          total: applications.length,

          applied: applications.filter(
            (app) => app.status === "APPLIED"
          ).length,
          interviews: applications.filter(
            (app) => app.status === "INTERVIEW"
          ).length,

          offers: applications.filter(
            (app) => app.status === "OFFER"
          ).length,

          rejected: applications.filter(
            (app) => app.status === "REJECTED"
          ).length,
        });
        // Fetch recent activities
        const activitiesResponse = await fetch(
          "http://localhost:5000/api/activities",
          {
            method: "GET",
            credentials: "include",
          }
        );

        if (!activitiesResponse.ok) {
          throw new Error("Unable to fetch activities.");
        }

        const activitiesData = await activitiesResponse.json();

        setActivities(activitiesData.activities || []);
      } catch (error) {
        console.error("Dashboard error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [router]);

  const handleLogout = async () => {
    try {
      setLoggingOut(true);

      const response = await fetch(
        "http://localhost:5000/api/auth/logout",
        {
          method: "POST",
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error("Unable to log out.");
      }

      router.replace("/login");
    } catch (error) {
      console.error("Logout error:", error);
      alert("Logout failed. Please try again.");
      setLoggingOut(false);
    }
  };
  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080B18] text-white">
        Loading your dashboard...
      </main>
    );
  }

  if (!user) return null;

  const dashboardStats = [
    {
      title: "Total Applications",
      value: stats.total,
    },
    {
      title: "Applied",
      value: stats.applied,
    },
    {
      title: "Interviews",
      value: stats.interviews,
    },
    {
      title: "Offers Received",
      value: stats.offers,
    },
    {
      title: "Rejected",
      value: stats.rejected,
    },
  ];
  const handleCompleteFollowUp = async (applicationId: string) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/applications/${applicationId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            followUpCompleted: true,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to complete follow-up."
        );
      }

      setApplications((currentApplications) =>
        currentApplications.map((app) =>
          app.id === applicationId
            ? { ...app, followUpCompleted: true }
            : app
        )
      );
    } catch (error) {
      console.error("Complete follow-up error:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Unable to complete follow-up."
      );
    }
  };
  const handleReopenFollowUp = async (applicationId: string) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/applications/${applicationId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            followUpCompleted: false,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to reopen follow-up."
        );
      }

      setApplications((currentApplications) =>
        currentApplications.map((app) =>
          app.id === applicationId
            ? { ...app, followUpCompleted: false }
            : app
        )
      );
    } catch (error) {
      console.error("Reopen follow-up error:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Unable to reopen follow-up."
      );
    }
  };
  return (
    <main className="min-h-screen bg-[#080B18] px-6 py-10 text-white lg:pl-72">
      <div className="mx-auto max-w-6xl">


        {/* Sidebar Navigation */}
        <aside className="fixed left-0 top-0 z-40 hidden h-screen w-64 flex-col border-r border-white/10 bg-[#0D1222] p-6 lg:flex">
          <h1 className="text-2xl font-bold">
            Intern<span className="text-violet-400">Flow</span>
          </h1>

          <p className="mb-4 mt-12 text-xs font-semibold uppercase tracking-widest text-gray-500">
            Workspace
          </p>

          <nav className="space-y-2">
            <Link
              href="/dashboard"
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${pathname === "/dashboard"
                ? "bg-violet-600/15 text-violet-400"
                : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
            >
              <LayoutDashboard size={19} />
              Dashboard
            </Link>

            <Link
              href="/applications"
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${pathname === "/applications"
                ? "bg-violet-600/15 text-violet-400"
                : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
            >
              <BriefcaseBusiness size={19} />
              My Applications
            </Link>
            <Link
              href="/ai-assistant"
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${pathname === "/ai-assistant"
                  ? "bg-violet-600/15 text-violet-400"
                  : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
            >
              <Sparkles size={19} />
              AI Career Assistant
            </Link>
            <Link
              href="/profile"
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${pathname === "/profile"
                ? "bg-violet-600/15 text-violet-400"
                : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
            >
              <UserRound size={19} />
              My Profile
            </Link>
          </nav>

          <div className="mt-auto space-y-2">

            {/* Sidebar User Profile */}
            <div className="mb-5 flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet-600 font-bold text-white">
                {user.name.charAt(0).toUpperCase()}
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">
                  {user.name}
                </p>
                <p className="truncate text-xs text-gray-400">
                  {user.email}
                </p>
              </div>
            </div>

            <Link
              href="/"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-400 transition hover:bg-white/5 hover:text-white"
            >
              <House size={19} />
              Home
            </Link>

            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
            >
              <LogOut size={19} />
              {loggingOut ? "Logging out..." : "Logout"}
            </button>
          </div>
        </aside>

        {/* Mobile Navigation */}
        <nav className="mb-8 flex items-center justify-between rounded-2xl border border-white/10 bg-[#111629] p-4 lg:hidden">
          <h1 className="text-xl font-bold">
            Intern<span className="text-violet-400">Flow</span>
          </h1>

          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              aria-label="Dashboard"
              className={pathname === "/dashboard" ? "text-violet-400" : "text-gray-400"}
            >
              <LayoutDashboard size={21} />
            </Link>

            <Link
              href="/applications"
              aria-label="My Applications"
              className={pathname === "/applications" ? "text-violet-400" : "text-gray-400"}
            >
              <BriefcaseBusiness size={21} />
            </Link>

            <Link
              href="/profile"
              aria-label="My Profile"
              className={pathname === "/profile" ? "text-violet-400" : "text-gray-400"}
            >
              <UserRound size={21} />
            </Link>

            <button
              onClick={handleLogout}
              disabled={loggingOut}
              aria-label="Logout"
              className="text-red-400 disabled:opacity-50"
            >
              <LogOut size={21} />
            </button>
          </div>
        </nav>


        {/* Welcome Section */}
        <section className="py-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-4 py-2">
            <span className="h-2 w-2 animate-pulse rounded-full bg-green-400" />
            <span className="text-xs font-semibold uppercase tracking-widest text-violet-300">
              Your workspace
            </span>
          </div>

          <div className="flex items-center justify-between gap-4">
            <h2 className="mt-3 text-4xl font-bold">
              Welcome, {user.name}! 👋
            </h2>

            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative rounded-xl border border-white/10 bg-[#111629] p-3 text-gray-300 transition hover:border-violet-500/50 hover:text-white"
              aria-label="Notifications"
            >
              <Bell size={22} />

              {(upcomingReminders.length > 0 ||
                overdueReminders.length > 0) && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-xs font-bold text-white">
                    {upcomingReminders.length + overdueReminders.length}
                  </span>
                )}
            </button>
            {showNotifications && (
              <div className="absolute right-8 top-32 z-50 w-80 rounded-2xl border border-white/10 bg-[#111629] p-5 shadow-2xl">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-white">
                    Notifications
                  </h3>

                  <button
                    onClick={() => setShowNotifications(false)}
                    className="text-sm text-gray-400 hover:text-white"
                  >
                    Close
                  </button>
                </div>

                {overdueReminders.length === 0 &&
                  upcomingReminders.length === 0 ? (
                  <p className="py-6 text-center text-sm text-gray-400">
                    You&apos;re all caught up! No new notifications.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {overdueReminders.map((app) => (
                      <div
                        key={app.id}
                        className="rounded-xl border border-red-500/20 bg-red-500/5 p-3"
                      >
                        <p className="text-sm font-semibold text-red-400">
                          Overdue Follow-up
                        </p>
                        <p className="mt-1 text-sm text-white">
                          {app.company} — {app.role}
                        </p>
                      </div>
                    ))}

                    {upcomingReminders.map((app) => (
                      <div
                        key={app.id}
                        className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3"
                      >
                        <p className="text-sm font-semibold text-amber-400">
                          Upcoming Follow-up
                        </p>
                        <p className="mt-1 text-sm text-white">
                          {app.company} — {app.role}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                <Link
                  href="/applications"
                  onClick={() => setShowNotifications(false)}
                  className="mt-4 block rounded-lg bg-violet-600 px-4 py-2 text-center text-sm font-semibold text-white transition hover:bg-violet-500"
                >
                  Manage Applications
                </Link>
              </div>
            )}
          </div>

          <p className="mt-4 text-gray-400">
            {user.email}
          </p>

          <p className="mt-3 text-gray-400">
            Your internship journey starts here. Stay organized,
            track applications, and move closer to your dream opportunity.
          </p>
        </section>

        {/* Quick Actions */}
        <section className="mb-10 grid gap-4 sm:grid-cols-2">
          <Link
            href="/applications"
            className="group flex items-center justify-between rounded-2xl border border-violet-500/20 bg-violet-600/10 p-6 transition hover:border-violet-500/50 hover:bg-violet-600/15"
          >
            <div>
              <p className="text-lg font-semibold text-white">
                Add New Application
              </p>
              <p className="mt-2 text-sm text-gray-400">
                Track a new internship opportunity.
              </p>
            </div>

            <BriefcaseBusiness
              size={28}
              className="text-violet-400 transition group-hover:scale-110"
            />
          </Link>

          <Link
            href="/applications"
            className="group flex items-center justify-between rounded-2xl border border-white/10 bg-[#111629] p-6 transition hover:border-violet-500/40"
          >
            <div>
              <p className="text-lg font-semibold text-white">
                Manage Applications
              </p>
              <p className="mt-2 text-sm text-gray-400">
                View and update your applications.
              </p>
            </div>

            <LayoutDashboard
              size={28}
              className="text-blue-400 transition group-hover:scale-110"
            />
          </Link>
        </section>

        {/* Dynamic Statistics */}
        <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {dashboardStats.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-white/10 bg-[#111629] p-7"
            >
              <p className="text-sm text-gray-400">
                {item.title}
              </p>

              <p className="mt-4 text-4xl font-bold text-violet-400">
                {item.value}
              </p>
            </div>
          ))}
        </section>
        <DashboardAnalytics applications={applications} />
        {/* Application Status Overview */}
        <section className="mt-10 rounded-2xl border border-white/10 bg-[#111629] p-8">
          <h3 className="text-xl font-semibold">
            Application Status Overview
          </h3>

          <p className="mt-2 text-sm text-gray-400">
            Track how your internship applications are progressing.
          </p>

          <div className="mt-8 space-y-6">

            {/* Applied */}
            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span className="text-gray-300">Applied</span>
                <span className="text-gray-400">
                  {stats.applied}
                </span>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-violet-500"
                  style={{
                    width: `${stats.total > 0 ? (stats.applied / stats.total) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>

            {/* Interviews */}
            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span className="text-gray-300">Interviews</span>
                <span className="text-gray-400">{stats.interviews}</span>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-blue-500"
                  style={{
                    width: `${stats.total > 0 ? (stats.interviews / stats.total) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>

            {/* Offers */}
            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span className="text-gray-300">Offers</span>
                <span className="text-gray-400">{stats.offers}</span>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-green-500"
                  style={{
                    width: `${stats.total > 0 ? (stats.offers / stats.total) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>

            {/* Rejected */}
            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span className="text-gray-300">Rejected</span>
                <span className="text-gray-400">{stats.rejected}</span>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-red-500"
                  style={{
                    width: `${stats.total > 0 ? (stats.rejected / stats.total) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>

          </div>
        </section>
        {/* Follow-up Reminders */}
        <section className="mt-10 grid gap-6 lg:grid-cols-2">

          {/* Upcoming Reminders */}
          <div className="rounded-2xl border border-white/10 bg-[#111629] p-6">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-white">
                  Upcoming Reminders
                </h3>
                <p className="mt-1 text-sm text-gray-400">
                  Follow-ups scheduled for today or later.
                </p>
              </div>

              <span className="rounded-full bg-green-500/10 px-3 py-1 text-sm text-green-400">
                {upcomingReminders.length}
              </span>
            </div>

            {upcomingReminders.length === 0 ? (
              <p className="rounded-xl border border-dashed border-white/10 p-5 text-center text-sm text-gray-400">
                No upcoming follow-ups.
              </p>
            ) : (
              <div className="space-y-3">
                {upcomingReminders.map((app) => (
                  <div
                    key={app.id}
                    className="rounded-xl border border-white/10 p-4"
                  >
                    <h4 className="font-medium text-white">
                      {app.company}
                    </h4>

                    <p className="mt-1 text-sm text-violet-400">
                      {app.role}
                    </p>

                    <p className="mt-2 text-xs text-green-400">
                      Follow-up:{" "}
                      {new Date(
                        `${app.followUpDate!.slice(0, 10)}T00:00:00`
                      ).toLocaleDateString("en-IN")}
                    </p>
                    <Link
                      href="/applications"
                      className="mt-3 inline-block text-xs font-semibold text-violet-400 hover:text-violet-300"
                    >
                      Manage Application →
                    </Link>
                    <button
                      onClick={() => handleCompleteFollowUp(app.id)}
                      className="mt-3 block rounded-lg bg-green-500/10 px-3 py-2 text-xs font-semibold text-green-400 transition hover:bg-green-500/20"
                    >
                      ✓ Mark as Completed
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Overdue Reminders */}
          <div className="rounded-2xl border border-white/10 bg-[#111629] p-6">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-white">
                  Overdue Reminders
                </h3>
                <p className="mt-1 text-sm text-gray-400">
                  Follow-ups you haven&apos;t completed yet.
                </p>
              </div>

              <span className="rounded-full bg-red-500/10 px-3 py-1 text-sm text-red-400">
                {overdueReminders.length}
              </span>
            </div>

            {overdueReminders.length === 0 ? (
              <p className="rounded-xl border border-dashed border-white/10 p-5 text-center text-sm text-gray-400">
                No overdue follow-ups. Great job!
              </p>
            ) : (
              <div className="space-y-3">
                {overdueReminders.map((app) => (
                  <div
                    key={app.id}
                    className="rounded-xl border border-white/10 p-4"
                  >
                    <h4 className="font-medium text-white">
                      {app.company}
                    </h4>

                    <p className="mt-1 text-sm text-violet-400">
                      {app.role}
                    </p>

                    <p className="mt-2 text-xs text-red-400">
                      Overdue since:{" "}
                      {new Date(
                        `${app.followUpDate!.slice(0, 10)}T00:00:00`
                      ).toLocaleDateString("en-IN")}
                    </p>
                    <Link
                      href="/applications"
                      className="mt-3 inline-block text-xs font-semibold text-violet-400 hover:text-violet-300"
                    >
                      Manage Application →
                    </Link>
                    <button
                      onClick={() => handleCompleteFollowUp(app.id)}
                      className="mt-3 block rounded-lg bg-green-500/10 px-3 py-2 text-xs font-semibold text-green-400 transition hover:bg-green-500/20"
                    >
                      ✓ Mark as Completed
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

        </section>
        {/* Completed Follow-ups */}
        <section className="mt-10 rounded-2xl border border-white/10 bg-[#111629] p-6">

          <div className="mb-6 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-white">
                Completed Follow-ups
              </h3>
              <p className="mt-1 text-sm text-gray-400">
                Your follow-up history.
              </p>
            </div>

            <span className="rounded-full bg-green-500/10 px-3 py-1 text-sm text-green-400">
              {completedReminders.length}
            </span>
          </div>

          {completedReminders.length === 0 ? (
            <p className="rounded-xl border border-dashed border-white/10 p-5 text-center text-sm text-gray-400">
              No completed follow-ups yet.
            </p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {completedReminders.map((app) => (
                <div
                  key={app.id}
                  className="rounded-xl border border-white/10 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="font-medium text-white">
                        {app.company}
                      </h4>

                      <p className="mt-1 text-sm text-violet-400">
                        {app.role}
                      </p>
                    </div>

                    <span className="rounded-full bg-green-500/10 px-3 py-1 text-xs text-green-400">
                      Completed
                    </span>
                  </div>

                  <p className="mt-3 text-xs text-gray-400">
                    Follow-up Date:{" "}
                    {new Date(
                      `${app.followUpDate!.slice(0, 10)}T00:00:00`
                    ).toLocaleDateString("en-IN")}
                  </p>

                  <Link
                    href="/applications"
                    className="mt-3 inline-block text-xs font-semibold text-violet-400 hover:text-violet-300"
                  >
                    Manage Application →
                  </Link>
                  <button
                    onClick={() => handleReopenFollowUp(app.id)}
                    className="mt-3 block rounded-lg bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-400 transition hover:bg-amber-500/20"
                  >
                    ↩ Mark as Pending
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
        {/* Recent Applications */}
        <section className="mt-10 rounded-2xl border border-white/10 bg-[#111629] p-8">

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-semibold">
                Recent Applications
              </h3>

              <p className="mt-2 text-sm text-gray-400">
                Your latest internship applications.
              </p>
            </div>

            <Link
              href="/applications"
              className="rounded-lg border border-white/10 px-4 py-2 text-sm transition hover:bg-white/10"
            >
              View All →
            </Link>
          </div>

          <div className="mt-8 space-y-4">

            {applications.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/10 p-8 text-center">
                <p className="text-gray-400">
                  No applications yet. Start tracking your internship journey!
                </p>

                <Link
                  href="/applications"
                  className="mt-4 inline-block text-sm font-semibold text-violet-400 hover:text-violet-300"
                >
                  Add Your First Application →
                </Link>
              </div>
            ) : (
              [...applications]
                .sort(
                  (a, b) =>
                    new Date(b.appliedDate).getTime() -
                    new Date(a.appliedDate).getTime()
                )
                .slice(0, 5)
                .map((application) => (
                  <div
                    key={application.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 p-5 transition hover:border-violet-500/40"
                  >
                    <div>
                      <h4 className="font-semibold text-white">
                        {application.company}
                      </h4>

                      <p className="mt-1 text-sm text-violet-400">
                        {application.role}
                      </p>

                      <p className="mt-2 text-xs text-gray-400">
                        {application.location || "Location not specified"}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        Applied:{" "}
                        {new Date(application.appliedDate).toLocaleDateString()}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${application.status === "OFFER"
                        ? "bg-green-500/10 text-green-400"
                        : application.status === "INTERVIEW"
                          ? "bg-blue-500/10 text-blue-400"
                          : application.status === "REJECTED"
                            ? "bg-red-500/10 text-red-400"
                            : "bg-violet-500/10 text-violet-400"
                        }`}
                    >
                      {application.status}
                    </span>
                  </div>
                ))
            )}

          </div>
        </section>

        {/* Recent Activity */}
        <section className="mt-10 rounded-2xl border border-white/10 bg-[#111629] p-8">
          <div>
            <h3 className="text-xl font-semibold">
              Recent Activity
            </h3>

            <p className="mt-2 text-sm text-gray-400">
              Keep track of your latest actions.
            </p>
          </div>

          <div className="mt-8 space-y-5">
            {activities.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/10 p-8 text-center">
                <p className="text-gray-400">
                  No recent activity yet.
                </p>
              </div>
            ) : (
              activities.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-start gap-4 rounded-xl border border-white/10 p-5 transition hover:border-violet-500/40"
                >
                  <div className="mt-1 h-3 w-3 shrink-0 rounded-full bg-violet-400" />

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-white">
                      {activity.message}
                    </p>

                    <p className="mt-2 text-xs text-gray-500">
                      {new Date(activity.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <span className="shrink-0 rounded-full bg-violet-500/10 px-3 py-1 text-xs text-violet-300">
                    {activity.action.replace("_", " ")}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Getting Started */}
        <section className="mt-10 rounded-2xl border border-white/10 bg-[#111629] p-8">
          <h3 className="text-xl font-semibold">
            Your Application Journey
          </h3>

          <p className="mt-3 text-gray-400">
            You have {stats.total} applications in your tracker.
            Keep updating their status as you progress through
            your internship journey.
          </p>

          <Link
            href="/applications"
            className="mt-6 inline-block rounded-xl bg-violet-600 px-6 py-3 font-semibold transition hover:bg-violet-500"
          >
            Manage Applications →
          </Link>
        </section>

      </div>
    </main>
  );
}
