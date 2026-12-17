
import type { Request, Response } from "express";
import { GoogleGenAI } from "@google/genai";

export const analyzeJobDescription = async (
  req: Request,
  res: Response
) => {
  try {
    const { jobDescription } = req.body;

    if (
      typeof jobDescription !== "string" ||
      !jobDescription.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a job description.",
      });
    }

    if (jobDescription.length > 12000) {
      return res.status(400).json({
        success: false,
        message: "Job description is too long. Maximum 12,000 characters.",
      });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        success: false,
        message: "AI service is not configured.",
      });
    }

    const ai = new GoogleGenAI({ apiKey });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: `
You are an expert internship and career advisor.

Analyze the following job description and provide:

1. Job Role Summary
2. Required Technical Skills
3. Required Soft Skills
4. Important Responsibilities
5. Skills a candidate should prepare or improve
6. Five likely interview questions for this role
7. Practical preparation tips for a fresher.

Use clear headings and bullet points.
Be specific and avoid inventing requirements not mentioned in the job description.

JOB DESCRIPTION:
${jobDescription}
      `,
    });

    return res.status(200).json({
      success: true,
      analysis: response.text,
    });
  } catch (error) {
    console.error("AI job analysis error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to analyze the job description. Please try again.",
    });
  }
};
