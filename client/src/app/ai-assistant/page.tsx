
"use client";

import { useState } from "react";
import Link from "next/link";
import API_URL from "@/lib/api";
import {
  ArrowLeft,
  Sparkles,
  Brain,
  LoaderCircle,
  BriefcaseBusiness,
} from "lucide-react";

export default function AIAssistantPage() {
  const [jobDescription, setJobDescription] = useState("");
  const [analysis, setAnalysis] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAnalyze = async () => {
    if (!jobDescription.trim()) {
      setError("Please enter a job description first.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setAnalysis("");

      const response = await fetch(
        `${API_URL}/api/ai/analyze`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ jobDescription }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to analyze job description."
        );
      }

      setAnalysis(data.analysis);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#080d1b] px-6 py-10 text-white">
      <div className="mx-auto max-w-5xl">

        <Link
          href="/dashboard"
          className="mb-8 inline-flex items-center gap-2 text-sm text-gray-400 transition hover:text-white"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <div className="mb-10">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-4 py-2 text-sm text-violet-300">
            <Sparkles size={16} />
            AI Powered Career Assistant
          </div>

          <h1 className="text-4xl font-bold tracking-tight">
            Understand Your Next
            <span className="text-violet-400"> Opportunity.</span>
          </h1>

          <p className="mt-4 max-w-2xl text-gray-400">
            Paste any internship or job description and let AI
            analyse the required skills, responsibilities,
            interview questions, and preparation tips.
          </p>
        </div>

        <section className="rounded-2xl border border-white/10 bg-[#111629] p-6 sm:p-8">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-violet-500/10 p-3">
              <BriefcaseBusiness
                size={22}
                className="text-violet-400"
              />
            </div>

            <div>
              <h2 className="font-semibold">
                Job Description
              </h2>
              <p className="text-sm text-gray-400">
                Paste the complete job description below.
              </p>
            </div>
          </div>

          <textarea
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste your internship or job description here..."
            rows={10}
            maxLength={12000}
            className="w-full resize-y rounded-xl border border-white/10 bg-[#080d1b] p-5 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-violet-500"
          />

          <div className="mt-3 flex items-center justify-between">
            <p className="text-xs text-gray-500">
              Maximum 12,000 characters
            </p>

            <p className="text-xs text-gray-500">
              {jobDescription.length}/12000
            </p>
          </div>

          {error && (
            <p className="mt-4 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
              {error}
            </p>
          )}

          <button
            onClick={handleAnalyze}
            disabled={loading || !jobDescription.trim()}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-4 font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {loading ? (
              <>
                <LoaderCircle
                  size={19}
                  className="animate-spin"
                />
                Analysing Job Description...
              </>
            ) : (
              <>
                <Sparkles size={19} />
                Analyse with AI
              </>
            )}
          </button>
        </section>

        {analysis && (
          <section className="mt-8 rounded-2xl border border-violet-500/20 bg-[#111629] p-6 sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-violet-500/10 p-3">
                <Brain
                  size={24}
                  className="text-violet-400"
                />
              </div>

              <div>
                <h2 className="text-xl font-bold">
                  Your AI Career Analysis
                </h2>
                <p className="text-sm text-gray-400">
                  Generated by Gemini AI
                </p>
              </div>
            </div>

            <div className="whitespace-pre-wrap break-words text-sm leading-7 text-gray-300">
              {analysis}
            </div>
          </section>
        )}

      </div>
    </main>
  );
}
