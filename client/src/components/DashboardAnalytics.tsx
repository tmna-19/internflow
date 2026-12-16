
"use client";
import { useState } from "react";
import {
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Tooltip,
    Legend,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
} from "recharts";

interface DashboardAnalyticsProps {
    applications: {
        id: string;
        appliedDate: string;
        status: string;
    }[];
}

const COLORS = ["#8b5cf6", "#3b82f6", "#22c55e", "#ef4444"];


export default function DashboardAnalytics({
    applications,
}: DashboardAnalyticsProps) {
    const [dateFilter, setDateFilter] = useState("all");

    // Filter applications based on selected date range
    const filteredApplications = applications.filter((app) => {
        if (dateFilter === "all") return true;

        const appliedDate = new Date(app.appliedDate);
        const today = new Date();
        const cutoffDate = new Date();

        if (dateFilter === "7days") {
            cutoffDate.setDate(today.getDate() - 6);
        } else if (dateFilter === "30days") {
            cutoffDate.setDate(today.getDate() - 29);
        } else if (dateFilter === "6months") {
            cutoffDate.setMonth(today.getMonth() - 5);
            cutoffDate.setDate(1);
        }

        return appliedDate >= cutoffDate && appliedDate <= today;
    });

    // Calculate application status distribution
    const statusData = [
        {
            name: "Applied",
            value: filteredApplications.filter(
                (app) => app.status === "APPLIED"
            ).length,
        },
        {
            name: "Interviews",
            value: filteredApplications.filter(
                (app) => app.status === "INTERVIEW"
            ).length,
        },
        {
            name: "Offers",
            value: filteredApplications.filter(
                (app) => app.status === "OFFER"
            ).length,
        },
        {
            name: "Rejected",
            value: filteredApplications.filter(
                (app) => app.status === "REJECTED"
            ).length,
        },
    ];
    const filteredTotal = filteredApplications.length;

    const filteredOffers = statusData.find(
        (item) => item.name === "Offers"
    )?.value || 0;

    const filteredInterviews = statusData.find(
        (item) => item.name === "Interviews"
    )?.value || 0;

    const successRate =
        filteredTotal > 0
            ? ((filteredOffers / filteredTotal) * 100).toFixed(1)
            : "0.0";

    const interviewConversionRate =
        filteredInterviews + filteredOffers > 0
            ? (
                (filteredOffers /
                    (filteredInterviews + filteredOffers)) *
                100
            ).toFixed(1)
            : "0.0";
    const monthlyData = Array.from({ length: 6 }, (_, index) => {
        const date = new Date();
        date.setDate(1);
        date.setMonth(date.getMonth() - (5 - index));

        const month = date.toLocaleString("en-US", {
            month: "short",
        });

        const count = filteredApplications.filter((app) => {
            const appliedDate = new Date(app.appliedDate);

            return (
                appliedDate.getMonth() === date.getMonth() &&
                appliedDate.getFullYear() === date.getFullYear()
            );
        }).length;

        return {
            month,
            applications: count,
        };
    });

    return (
        <section className="mt-10 space-y-8">

            {/* Analytics Heading */}
            <div>
                <h2 className="text-2xl font-bold text-white">
                    Application Analytics
                </h2>

                <p className="mt-2 text-sm text-gray-400">
                    Understand your internship application performance.
                </p>
                <div className="mt-5">
                    <label
                        htmlFor="analytics-date-filter"
                        className="mb-2 block text-sm text-gray-400"
                    >
                        Filter Analytics
                    </label>

                    <select
                        id="analytics-date-filter"
                        value={dateFilter}
                        onChange={(e) => setDateFilter(e.target.value)}
                        className="rounded-xl border border-white/10 bg-[#111629] px-4 py-3 text-white outline-none focus:border-violet-500"
                    >
                        <option value="all">All Time</option>
                        <option value="7days">Last 7 Days</option>
                        <option value="30days">Last 30 Days</option>
                        <option value="6months">Last 6 Months</option>
                    </select>
                </div>
            </div>

            {/* Success Rate */}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                <div className="rounded-2xl border border-white/10 bg-[#111629] p-7">
                    <p className="text-sm text-gray-400">
                        Application Success Rate
                    </p>

                    <p className="mt-4 text-4xl font-bold text-green-400">
                        {successRate}%
                    </p>

                    <p className="mt-2 text-xs text-gray-500">
                        Applications resulting in offers
                    </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#111629] p-7">
                    <p className="text-sm text-gray-400">
                        Total Applications
                    </p>

                    <p className="mt-4 text-4xl font-bold text-violet-400">
                        {filteredTotal}
                    </p>

                    <p className="mt-2 text-xs text-gray-500">
                        All tracked opportunities
                    </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-[#111629] p-7">
                    <p className="text-sm text-gray-400">
                        Interview-to-Offer Conversion
                    </p>

                    <p className="mt-4 text-4xl font-bold text-blue-400">
                        {interviewConversionRate}%
                    </p>

                    <p className="mt-2 text-xs text-gray-500">
                        Offers compared with interviews and offers
                    </p>
                </div>
            </div>
            {/* Monthly Application Trends */}
            <div className="rounded-2xl border border-white/10 bg-[#111629] p-8">
                <h3 className="text-xl font-semibold text-white">
                    Monthly Application Trends
                </h3>

                <p className="mt-2 text-sm text-gray-400">
                    Track how many applications you submit each month.
                </p>

                <div className="mt-6 h-80 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={monthlyData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff15" />

                            <XAxis dataKey="month" stroke="#9ca3af" />

                            <YAxis
                                allowDecimals={false}
                                stroke="#9ca3af"
                            />

                            <Tooltip
                                contentStyle={{
                                    backgroundColor: "#111629",
                                    border: "1px solid #ffffff20",
                                    borderRadius: "12px",
                                    color: "#ffffff",
                                }}
                            />

                            <Bar
                                dataKey="applications"
                                fill="#8b5cf6"
                                radius={[6, 6, 0, 0]}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
            {/* Application Status Chart */}
            <div className="rounded-2xl border border-white/10 bg-[#111629] p-8">
                <h3 className="text-xl font-semibold text-white">
                    Application Status Distribution
                </h3>

                <p className="mt-2 text-sm text-gray-400">
                    Breakdown of your application statuses.
                </p>


                {filteredTotal === 0 ? (
                    <p className="py-16 text-center text-gray-400">
                        Add applications to see your analytics.
                    </p>
                ) : (
                    <div className="mt-6 h-80 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={statusData.filter((item) => item.value > 0)}
                                    dataKey="value"
                                    nameKey="name"
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={105}
                                    innerRadius={65}
                                    paddingAngle={4}
                                    label
                                >
                                    {statusData
                                        .filter((item) => item.value > 0)
                                        .map((entry) => (
                                            <Cell
                                                key={entry.name}
                                                fill={
                                                    COLORS[
                                                    statusData.findIndex(
                                                        (item) => item.name === entry.name
                                                    )
                                                    ]
                                                }
                                            />
                                        ))}
                                </Pie>

                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: "#111629",
                                        border: "1px solid #ffffff20",
                                        borderRadius: "12px",
                                        color: "#ffffff",
                                    }}
                                />

                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                )}
            </div>
        </section>
    );
}
