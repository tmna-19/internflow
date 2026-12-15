
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export default function DashboardPage() {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/auth/me",
          {
            method: "GET",
            credentials: "include",
          }
        );

        if (!response.ok) {
          router.push("/login");
          return;
        }

        const data = await response.json();
        setUser(data.user);
      } catch (error) {
        console.error("Dashboard error:", error);
        router.push("/login");
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [router]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080B18] text-white">
        Loading your dashboard...
      </main>
    );
  }

  if (!user) return null;

  return (
    <main className="min-h-screen bg-[#080B18] px-6 py-10 text-white">
      <div className="mx-auto max-w-6xl">

        <nav className="flex items-center justify-between border-b border-white/10 pb-6">
          <h1 className="text-2xl font-bold">
            Intern<span className="text-violet-400">Flow</span>
          </h1>

          <Link
            href="/"
            className="rounded-lg border border-white/10 px-4 py-2 text-sm hover:bg-white/10"
          >
            Home
          </Link>
        </nav>

        <section className="py-16">
          <p className="text-sm font-semibold uppercase tracking-widest text-violet-400">
            Your workspace
          </p>

          <h2 className="mt-3 text-4xl font-bold">
            Welcome, {user.name}! 👋
          </h2>

          <p className="mt-4 text-gray-400">
            {user.email}
          </p>

          <p className="mt-3 text-gray-400">
            Your internship journey starts here. Stay organized,
            track applications, and move closer to your dream opportunity.
          </p>
        </section>

        <section className="grid gap-6 sm:grid-cols-3">
          {[
            { title: "Total Applications", value: "0" },
            { title: "Interviews", value: "0" },
            { title: "Offers Received", value: "0" },
          ].map((item) => (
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

        <section className="mt-10 rounded-2xl border border-white/10 bg-[#111629] p-8">
          <h3 className="text-xl font-semibold">
            Getting started
          </h3>

          <p className="mt-3 text-gray-400">
            Your dashboard is connected to your account.
            Soon, you will be able to add and manage internship applications here.
          </p>
        </section>

      </div>
    </main>
  );
}
