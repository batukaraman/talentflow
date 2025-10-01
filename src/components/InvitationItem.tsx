import { useState, useEffect } from "react";
import { Invitation, Job, User } from "../types/user";
import { doc, getDoc, collection, getDocs } from "firebase/firestore";
import { db } from "../utils/firebase";
import { updateInvitationStatus } from "../services/firestoreService";

interface InvitationItemProps {
  invitation: Invitation;
  role: "candidate" | "employer" | "undetermined";
}

export const InvitationItem = ({ invitation, role }: InvitationItemProps) => {
  const [job, setJob] = useState<Job | null>(null);
  const [employer, setEmployer] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const usersSnapshot = await getDocs(collection(db, "users"));
        let foundJob: Job | null = null;
        let employer: User | null = null;
        for (const userDoc of usersSnapshot.docs) {
          const userData = userDoc.data() as User;
          if (userData.jobs) {
            const job = userData.jobs.find((j) => j.uid === invitation.job);
            if (job) {
              foundJob = job;
              employer = userData;
              break;
            }
          }
        }
        if (foundJob && employer) {
          setJob(foundJob);
          setEmployer(employer);
        } else {
          setError("Job or employer not found");
        }
      } catch (err: any) {
        console.error("Error fetching details:", err);
        setError("Failed to load details: " + err.message);
      }
    };

    fetchDetails();
  }, [invitation]);

  const handleStatusChange = async (
    status: "accepted" | "rejected" | "cancelled"
  ) => {
    setLoading(true);
    setError(null);
    try {
      console.log("Updating invitation:", { uid: invitation.uid, status });
      await updateInvitationStatus(invitation.uid, status);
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
      {job && employer ? (
        <>
          <h3 className="text-lg font-semibold">
            {job.title || "İlan Başlığı Yok"}
          </h3>
          <p>Pozisyon: {job.position || "Belirlenmemiş"}</p>
          <p>Şirket Adı: {employer.company?.name || "Yok"}</p>
          <p>
            Durum:{" "}
            <span
              className={
                invitation.status === "pending"
                  ? "text-yellow-500"
                  : invitation.status === "rejected"
                  ? "text-red-500"
                  : invitation.status === "accepted"
                  ? "text-blue-500"
                  : "text-gray-500"
              }
            >
              {invitation.status}
            </span>
          </p>
          {role === "candidate" && invitation.status === "pending" && (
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
          {role === "employer" && invitation.status === "pending" && (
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
        <p>Davet detayları yükleniyor...</p>
      )}
    </div>
  );
};
