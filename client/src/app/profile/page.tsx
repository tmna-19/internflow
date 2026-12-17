
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import API_URL from "@/lib/api";

interface User {
    id: string;
    name: string;
    email: string;
    createdAt: string;
}

export default function ProfilePage() {
    const router = useRouter();

    const [user, setUser] = useState<User | null>(null);
    const [name, setName] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [passwordLoading, setPasswordLoading] = useState(false);
    const [passwordError, setPasswordError] = useState("");
    const [passwordSuccess, setPasswordSuccess] = useState("");

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await fetch(
                    `${API_URL}/api/auth/me`,
                    {
                        method: "GET",
                        credentials: "include",
                    }
                );

                if (!response.ok) {
                    router.replace("/login");
                    return;
                }

                const data = await response.json();

                setUser(data.user);
                setName(data.user.name);
            } catch (error) {
                console.error("Profile fetch error:", error);
                setError("Unable to load your profile.");
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [router]);

    const handleUpdateProfile = async (
        e: React.FormEvent<HTMLFormElement>
    ) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (!name.trim()) {
            setError("Name cannot be empty.");
            return;
        }

        try {
            setSaving(true);

            const response = await fetch(
                `${API_URL}/api/auth/profile`,
                {
                    method: "PUT",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        name: name.trim(),
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to update profile.");
            }

            setUser(data.user);
            setName(data.user.name);
            setSuccess("Profile updated successfully!");
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Something went wrong."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleChangePassword = async (
        e: React.FormEvent<HTMLFormElement>
    ) => {
        e.preventDefault();

        setPasswordError("");
        setPasswordSuccess("");

        if (!currentPassword || !newPassword || !confirmPassword) {
            setPasswordError("Please fill in all password fields.");
            return;
        }

        if (newPassword.length < 8) {
            setPasswordError("New password must contain at least 8 characters.");
            return;
        }

        if (newPassword !== confirmPassword) {
            setPasswordError("New passwords do not match.");
            return;
        }

        if (currentPassword === newPassword) {
            setPasswordError("New password must be different from your current password.");
            return;
        }

        try {
            setPasswordLoading(true);

            const response = await fetch(
                `${API_URL}/api/auth/change-password`,
                {
                    method: "PUT",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        currentPassword,
                        newPassword,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to change password.");
            }

            setPasswordSuccess("Password changed successfully!");

            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
        } catch (error) {
            setPasswordError(
                error instanceof Error
                    ? error.message
                    : "Something went wrong."
            );
        } finally {
            setPasswordLoading(false);
        }
    };

    if (loading) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-[#080B18] text-white">
                Loading your profile...
            </main>
        );
    }

    if (!user) return null;

    return (
        <main className="min-h-screen bg-[#080B18] px-6 py-10 text-white">
            <div className="mx-auto max-w-4xl">

                {/* Navigation */}
                <nav className="flex items-center justify-between border-b border-white/10 pb-6">
                    <h1 className="text-2xl font-bold">
                        Intern<span className="text-violet-400">Flow</span>
                    </h1>

                    <Link
                        href="/dashboard"
                        className="rounded-lg border border-white/10 px-4 py-2 text-sm transition hover:bg-white/10"
                    >
                        Back to Dashboard
                    </Link>
                </nav>

                {/* Page Heading */}
                <section className="py-12">
                    <p className="text-sm font-semibold uppercase tracking-widest text-violet-400">
                        Account Settings
                    </p>

                    <h2 className="mt-3 text-4xl font-bold">
                        My Profile
                    </h2>

                    <p className="mt-3 text-gray-400">
                        View and manage your personal account information.
                    </p>
                </section>

                {/* Profile Card */}
                <section className="rounded-2xl border border-white/10 bg-[#111629] p-8">

                    {/* Avatar */}
                    <div className="mb-8 flex items-center gap-5">
                        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-violet-600 text-3xl font-bold">
                            {user.name.charAt(0).toUpperCase()}
                        </div>

                        <div>
                            <h3 className="text-xl font-semibold">
                                {user.name}
                            </h3>

                            <p className="mt-1 text-sm text-gray-400">
                                InternFlow Member
                            </p>
                        </div>
                    </div>

                    <div className="border-t border-white/10 pt-8">

                        <h3 className="mb-6 text-lg font-semibold">
                            Personal Information
                        </h3>

                        <form onSubmit={handleUpdateProfile}>

                            {/* Name */}
                            <div className="mb-6">
                                <label
                                    htmlFor="name"
                                    className="mb-2 block text-sm font-medium text-gray-300"
                                >
                                    Full Name
                                </label>

                                <input
                                    id="name"
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Enter your name"
                                    className="w-full rounded-xl border border-white/10 bg-[#080B18] px-4 py-3 text-white outline-none transition focus:border-violet-500"
                                />
                            </div>

                            {/* Email */}
                            <div className="mb-6">
                                <label className="mb-2 block text-sm font-medium text-gray-300">
                                    Email Address
                                </label>

                                <input
                                    type="email"
                                    value={user.email}
                                    disabled
                                    className="w-full cursor-not-allowed rounded-xl border border-white/10 bg-[#080B18] px-4 py-3 text-gray-500"
                                />

                                <p className="mt-2 text-xs text-gray-500">
                                    Email address cannot be changed.
                                </p>
                            </div>

                            {/* Account Created */}
                            <div className="mb-8">
                                <label className="mb-2 block text-sm font-medium text-gray-300">
                                    Account Created
                                </label>

                                <div className="rounded-xl border border-white/10 bg-[#080B18] px-4 py-3 text-gray-400">
                                    {new Date(user.createdAt).toLocaleDateString(
                                        "en-IN",
                                        {
                                            day: "numeric",
                                            month: "long",
                                            year: "numeric",
                                        }
                                    )}
                                </div>
                            </div>

                            {/* Messages */}
                            {error && (
                                <p className="mb-5 rounded-lg bg-red-500/10 p-3 text-sm text-red-400">
                                    {error}
                                </p>
                            )}

                            {success && (
                                <p className="mb-5 rounded-lg bg-green-500/10 p-3 text-sm text-green-400">
                                    {success}
                                </p>
                            )}

                            {/* Save Button */}
                            <button
                                type="submit"
                                disabled={saving}
                                className="rounded-xl bg-violet-600 px-6 py-3 font-semibold transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {saving ? "Saving Changes..." : "Save Changes"}
                            </button>

                        </form>
                    </div>
                </section>

                {/* Change Password Section */}
                <section className="mt-8 rounded-2xl border border-white/10 bg-[#111629] p-8">
                    <h3 className="text-xl font-semibold">
                        Change Password
                    </h3>

                    <p className="mt-2 text-sm text-gray-400">
                        Keep your account secure by updating your password regularly.
                    </p>

                    <form onSubmit={handleChangePassword} className="mt-8 space-y-6">

                        {/* Current Password */}
                        <div>
                            <label
                                htmlFor="currentPassword"
                                className="mb-2 block text-sm font-medium text-gray-300"
                            >
                                Current Password
                            </label>

                            <input
                                id="currentPassword"
                                type="password"
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                                placeholder="Enter current password"
                                className="w-full rounded-xl border border-white/10 bg-[#080B18] px-4 py-3 text-white outline-none transition focus:border-violet-500"
                            />
                        </div>

                        {/* New Password */}
                        <div>
                            <label
                                htmlFor="newPassword"
                                className="mb-2 block text-sm font-medium text-gray-300"
                            >
                                New Password
                            </label>

                            <input
                                id="newPassword"
                                type="password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                placeholder="Enter new password"
                                className="w-full rounded-xl border border-white/10 bg-[#080B18] px-4 py-3 text-white outline-none transition focus:border-violet-500"
                            />

                            <p className="mt-2 text-xs text-gray-500">
                                Minimum 8 characters.
                            </p>
                        </div>

                        {/* Confirm Password */}
                        <div>
                            <label
                                htmlFor="confirmPassword"
                                className="mb-2 block text-sm font-medium text-gray-300"
                            >
                                Confirm New Password
                            </label>

                            <input
                                id="confirmPassword"
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="Confirm new password"
                                className="w-full rounded-xl border border-white/10 bg-[#080B18] px-4 py-3 text-white outline-none transition focus:border-violet-500"
                            />
                        </div>

                        {/* Error Message */}
                        {passwordError && (
                            <p className="rounded-lg bg-red-500/10 p-3 text-sm text-red-400">
                                {passwordError}
                            </p>
                        )}

                        {/* Success Message */}
                        {passwordSuccess && (
                            <p className="rounded-lg bg-green-500/10 p-3 text-sm text-green-400">
                                {passwordSuccess}
                            </p>
                        )}

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={passwordLoading}
                            className="rounded-xl bg-violet-600 px-6 py-3 font-semibold transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {passwordLoading ? "Updating Password..." : "Update Password"}
                        </button>

                    </form>
                </section>

            </div>
        </main>
    );
}
