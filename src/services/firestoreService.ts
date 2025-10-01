import {
  doc,
  setDoc,
  updateDoc,
  getDoc,
  collection,
  query,
  where,
  getDocs,
} from "firebase/firestore";
import { db } from "../utils/firebase";
import { Application, Invitation } from "../types/user";
import { v4 as uuidv4 } from "uuid";

export const createApplication = async (
  jobId: string,
  userId: string
): Promise<void> => {
  try {
    const application: Application = {
      uid: uuidv4(),
      job: jobId,
      user: userId,
      status: "pending",
    };
    await setDoc(doc(db, "applications", application.uid), application);
  } catch (error: any) {
    console.error("Error creating application:", {
      message: error.message,
      code: error.code,
    });
    throw new Error(
      `Failed to create application: ${error.message || "Unknown error"}`
    );
  }
};

export const createInvitation = async (
  jobId: string,
  userId: string
): Promise<void> => {
  try {
    const invitation: Invitation = {
      uid: uuidv4(),
      job: jobId,
      user: userId,
      status: "pending",
    };
    await setDoc(doc(db, "invitations", invitation.uid), invitation);
  } catch (error: any) {
    console.error("Error creating invitation:", {
      message: error.message,
      code: error.code,
    });
    throw new Error(
      `Failed to create invitation: ${error.message || "Unknown error"}`
    );
  }
};

export const updateApplicationStatus = async (
  applicationId: string,
  status: "pending" | "accepted" | "rejected" | "cancelled"
): Promise<void> => {
  try {
    const applicationDoc = await getDoc(doc(db, "applications", applicationId));
    if (!applicationDoc.exists()) {
      throw new Error("Application not found");
    }
    const applicationData = applicationDoc.data();
    console.log("Application data:", applicationData);
    const userDoc = await getDoc(doc(db, "users", applicationData.user));
    console.log("User data for employer check:", userDoc.data());
    await updateDoc(doc(db, "applications", applicationId), { status });
  } catch (error: any) {
    console.error("Error updating application status:", {
      message: error.message,
      code: error.code,
      applicationId,
      status,
    });
    throw new Error(
      `Failed to update application status: ${error.message || "Unknown error"}`
    );
  }
};

export const updateInvitationStatus = async (
  invitationId: string,
  status: "pending" | "accepted" | "rejected" | "cancelled"
): Promise<void> => {
  try {
    await updateDoc(doc(db, "invitations", invitationId), { status });
  } catch (error: any) {
    console.error("Error updating invitation status:", {
      message: error.message,
      code: error.code,
      invitationId,
      status,
    });
    throw new Error(
      `Failed to update invitation status: ${error.message || "Unknown error"}`
    );
  }
};

export const fetchApplications = async (
  userId: string,
  role: "candidate" | "employer"
): Promise<Application[]> => {
  try {
    let q;
    if (role === "candidate") {
      q = query(collection(db, "applications"), where("user", "==", userId));
    } else {
      const userDoc = await getDoc(doc(db, "users", userId));
      if (!userDoc.exists()) {
        console.warn(`User document for ${userId} not found`);
        return [];
      }
      const userData = userDoc.data();
      console.log("User data:", {
        userId,
        role: userData.role,
        jobs: userData.jobs,
      });
      if (!userData?.role || userData.role !== "employer") {
        console.warn(`User ${userId} is not an employer or role is missing`);
        return [];
      }
      const jobs = userData.jobs || [];
      const jobIds = jobs
        .map((job: any) => job.uid)
        .filter((id: string) => id && typeof id === "string");
      console.log("Job IDs for query:", jobIds);
      if (jobIds.length === 0) {
        console.log(`No jobs found for employer ${userId}`);
        return [];
      }
      const chunkSize = 10;
      const applicationPromises = [];
      for (let i = 0; i < jobIds.length; i += chunkSize) {
        const chunk = jobIds.slice(i, i + chunkSize);
        console.log("Querying applications for job IDs:", chunk);
        const chunkQuery = query(
          collection(db, "applications"),
          where("job", "in", chunk)
        );
        applicationPromises.push(getDocs(chunkQuery));
      }
      const snapshots = await Promise.all(applicationPromises);
      const applications = snapshots.flatMap((snapshot) =>
        snapshot.docs.map((doc) => doc.data() as Application)
      );
      console.log("Fetched applications:", applications);
      return applications;
    }
    const snapshot = await getDocs(q);
    const applications = snapshot.docs.map((doc) => doc.data() as Application);
    console.log("Fetched applications for candidate:", applications);
    return applications;
  } catch (error: any) {
    console.error("Error fetching applications:", {
      message: error.message,
      code: error.code,
      userId,
      role,
    });
    throw new Error(
      `Failed to fetch applications: ${error.message || "Unknown error"}`
    );
  }
};

export const fetchInvitations = async (
  userId: string,
  role: "candidate" | "employer"
): Promise<Invitation[]> => {
  try {
    let q;
    if (role === "candidate") {
      q = query(collection(db, "invitations"), where("user", "==", userId));
    } else {
      const userDoc = await getDoc(doc(db, "users", userId));
      if (!userDoc.exists()) {
        console.warn(`User document for ${userId} not found`);
        return [];
      }
      const userData = userDoc.data();
      console.log("User data:", {
        userId,
        role: userData.role,
        jobs: userData.jobs,
      });
      if (!userData?.role || userData.role !== "employer") {
        console.warn(`User ${userId} is not an employer or role is missing`);
        return [];
      }
      const jobs = userData.jobs || [];
      const jobIds = jobs
        .map((job: any) => job.uid)
        .filter((id: string) => id && typeof id === "string");
      console.log("Job IDs for query:", jobIds);
      if (jobIds.length === 0) {
        console.log(`No jobs found for employer ${userId}`);
        return [];
      }
      const chunkSize = 10;
      const invitationPromises = [];
      for (let i = 0; i < jobIds.length; i += chunkSize) {
        const chunk = jobIds.slice(i, i + chunkSize);
        console.log("Querying invitations for job IDs:", chunk);
        const chunkQuery = query(
          collection(db, "invitations"),
          where("job", "in", chunk)
        );
        invitationPromises.push(getDocs(chunkQuery));
      }
      const snapshots = await Promise.all(invitationPromises);
      const invitations = snapshots.flatMap((snapshot) =>
        snapshot.docs.map((doc) => doc.data() as Invitation)
      );
      console.log("Fetched invitations:", invitations);
      return invitations;
    }
    const snapshot = await getDocs(q);
    const invitations = snapshot.docs.map((doc) => doc.data() as Invitation);
    console.log("Fetched invitations for candidate:", invitations);
    return invitations;
  } catch (error: any) {
    console.error("Error fetching invitations:", {
      message: error.message,
      code: error.code,
      userId,
      role,
    });
    throw new Error(
      `Failed to fetch invitations: ${error.message || "Unknown error"}`
    );
  }
};
