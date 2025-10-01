import { useState, useEffect } from "react";
import { Application, Job, User } from "../types/user";
import { doc, getDoc, collection, getDocs } from "firebase/firestore";
import { db } from "../utils/firebase";
import { updateApplicationStatus } from "../services/firestoreService";

interface ApplicationItemProps {
  application: Application;
  role: "candidate" | "employer" | "undetermined";
}

export const ApplicationItem = ({
  application,
  role,
}: ApplicationItemProps) => {
  const [job, setJob] = useState<Job | null>(null);
  const [applicant, setApplicant] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const usersSnapshot = await getDocs(collection(db, "users"));
        let foundJob: Job | null = null;
        for (const userDoc of usersSnapshot.docs) {
          const userData = userDoc.data() as User;
          if (userData.jobs) {
            const job = userData.jobs.find((j) => j.uid === application.job);
            if (job) {
              foundJob = job;
              break;
            }
          }
        }
        if (foundJob) {
          setJob(foundJob);
        } else {
          setError("Hiç iş ilanı yok.");
        }

        if (role === "employer") {
          const userDoc = await getDoc(doc(db, "users", application.user));
          if (userDoc.exists()) {
            setApplicant(userDoc.data() as User);
            console.log("Applicant data:", userDoc.data());
          } else {
            setError("Applicant not found");
          }
        }
      } catch (err: any) {
        console.error("Error fetching details:", err);
        setError("Failed to load details: " + err.message);
      }
    };

    fetchDetails();
  }, [application, role]);

  const handleStatusChange = async (
    status: "accepted" | "rejected" | "cancelled"
  ) => {
    setLoading(true);
    setError(null);
    try {
      console.log("Updating application:", { uid: application.uid, status });
      await updateApplicationStatus(application.uid, status);
    } catch (err: any) {
      console.error("Update error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="border p-4 rounded-md mb-4">
      {error && <p className="text-red-500">{error}</p>}
      {job ? (
        <>
          <h3 className="text-lg font-semibold">
            {job.title || "İlan Başlığı Yok"}
          </h3>
          <p>Pozisyon: {job.position || "Not provided"}</p>
          {role === "employer" && applicant && (
            <p>
              Başvuran: {applicant.firstName || "İsimsiz"}{" "}
              {applicant.lastName || ""}
            </p>
          )}
          <p>
            Durum:{" "}
            <span
              className={
                application.status === "pending"
                  ? "text-yellow-500"
                  : application.status === "rejected"
                  ? "text-red-500"
                  : application.status === "accepted"
                  ? "text-blue-500"
                  : "text-gray-500"
              }
            >
              {application.status}
            </span>
          </p>
          {role === "employer" && application.status === "pending" && (
            <div className="flex space-x-2 mt-2">
              <button
                onClick={() => handleStatusChange("accepted")}
                disabled={loading}
                className="bg-green-600 text-white px-4 py-2 rounded-md disabled:opacity-50"
              >
                Onayla
              </button>
              <button
                onClick={() => handleStatusChange("rejected")}
                disabled={loading}
                className="bg-red-600 text-white px-4 py-2 rounded-md disabled:opacity-50"
              >
                Reddet
              </button>
            </div>
          )}
          {role === "candidate" && application.status === "pending" && (
            <button
              onClick={() => handleStatusChange("cancelled")}
              disabled={loading}
              className="bg-gray-600 text-white px-4 py-2 rounded-md mt-2 disabled:opacity-50"
            >
              İptal
            </button>
          )}
        </>
      ) : (
        <p>Başvuru detayları yükleniyor...</p>
      )}
    </div>
  );
};
