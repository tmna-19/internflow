
import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";

interface AuthRequest extends Request {
  userId?: string;
}

// GET all applications belonging to the logged-in user
export const getApplications = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    if (!req.userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized.",
      });
    }

    const userId = req.userId;

    const applications = await prisma.application.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    return res.status(200).json({
      success: true,
      applications,
    });
  } catch (error) {
    console.error("Get applications error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch applications.",
    });
  }
};

// CREATE a new application
export const createApplication = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    if (!req.userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized.",
      });
    }

    const userId = req.userId;

    const {
      company,
      role,
      location,
      jobType,
      status,
      appliedDate,
      notes,
      followUpDate,
      followUpCompleted,
    } = req.body;

    if (
      typeof company !== "string" ||
      !company.trim() ||
      typeof role !== "string" ||
      !role.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Company and role are required.",
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      const application = await tx.application.create({
        data: {
          company: company.trim(),
          role: role.trim(),
          location,
          jobType,
          status,
          ...(appliedDate
            ? { appliedDate: new Date(appliedDate) }
            : {}),
          ...(followUpDate
            ? { followUpDate: new Date(followUpDate) }
            : {}),
          notes,
          userId,
        },
      });

      await tx.activity.create({
        data: {
          action: "CREATED",
          message: `Added ${application.role} application at ${application.company}`,
          userId,
        },
      });

      return application;
    });

    return res.status(201).json({
      success: true,
      message: "Application added successfully.",
      application: result,
    });
  } catch (error) {
    console.error("Create application error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create application.",
    });
  }
};

// UPDATE an application
export const updateApplication = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    if (!req.userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized.",
      });
    }

    const userId = req.userId;
    const id = req.params.id;

    if (typeof id !== "string" || !id.trim()) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID.",
      });
    }

    const existingApplication = await prisma.application.findFirst({
      where: {
        id,
        userId,
      },
    });

    if (!existingApplication) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    const {
      company,
      role,
      location,
      jobType,
      status,
      appliedDate,
      notes,
      followUpDate,
      followUpCompleted,
    } = req.body;

    const result = await prisma.$transaction(async (tx) => {
      const application = await tx.application.update({
        where: { id },
        data: {
          ...(company !== undefined && { company }),
          ...(role !== undefined && { role }),
          ...(location !== undefined && { location }),
          ...(jobType !== undefined && { jobType }),
          ...(status !== undefined && { status }),
          ...(appliedDate !== undefined && {
            appliedDate: new Date(appliedDate),
          }),
          ...(followUpDate !== undefined && {
            followUpDate: followUpDate
              ? new Date(followUpDate)
              : null,
          }),
          ...(notes !== undefined && { notes }),
          ...(followUpCompleted !== undefined && {
            followUpCompleted,
          }),
        },
      });

      const statusChanged =
        status !== undefined &&
        status !== existingApplication.status;

      await tx.activity.create({
        data: {
          action: statusChanged ? "STATUS_CHANGED" : "UPDATED",
          message: statusChanged
            ? `Changed ${application.company} application status to ${application.status}`
            : `Updated ${application.role} application at ${application.company}`,
          userId,
        },
      });

      return application;
    });

    return res.status(200).json({
      success: true,
      message: "Application updated successfully.",
      application: result,
    });
  } catch (error) {
    console.error("Update application error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update application.",
    });
  }
};

// DELETE an application
export const deleteApplication = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    if (!req.userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized.",
      });
    }

    const userId = req.userId;
    const id = req.params.id;

    if (typeof id !== "string" || !id.trim()) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID.",
      });
    }

    const existingApplication = await prisma.application.findFirst({
      where: {
        id,
        userId,
      },
    });

    if (!existingApplication) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    await prisma.$transaction(async (tx) => {
      await tx.application.delete({
        where: { id },
      });

      await tx.activity.create({
        data: {
          action: "DELETED",
          message: `Deleted ${existingApplication.role} application at ${existingApplication.company}`,
          userId,
        },
      });
    });

    return res.status(200).json({
      success: true,
      message: "Application deleted successfully.",
    });
  } catch (error) {
    console.error("Delete application error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete application.",
    });
  }
};
