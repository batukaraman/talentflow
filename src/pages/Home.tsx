import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "../redux/store";
import {
  collection,
  query,
  where,
  getDocs,
  getDoc,
  doc,
} from "firebase/firestore";
import { db } from "../utils/firebase";
import { Application, Invitation, User } from "../types/user";
import { UserSection } from "../components/UserSection";
import { ApplicationItem } from "../components/ApplicationItem";
import { InvitationItem } from "../components/InvitationItem";

export const Home = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const [candidates, setCandidates] = useState<User[]>([]);
  const [employers, setEmployers] = useState<User[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;

      try {
        setLoading(true);
        setError(null);

        const candidatesQuery = query(
          collection(db, "users"),
          where("role", "==", "candidate"),
          where("uid", "!=", user.uid)
        );
        const candidatesSnapshot = await getDocs(candidatesQuery);
        const candidatesData = candidatesSnapshot.docs.map((doc) => ({
          uid: doc.id,
          ...doc.data(),
        })) as User[];

        const employersQuery = query(
          collection(db, "users"),
          where("role", "==", "employer"),
          where("uid", "!=", user.uid)
        );
        const employersSnapshot = await getDocs(employersQuery);
        const employersData = employersSnapshot.docs.map((doc) => ({
          uid: doc.id,
          ...doc.data(),
        })) as User[];

        let applicationsData: Application[] = [];
        let invitationsData: Invitation[] = [];

        if (user.role === "candidate") {
          const applicationsQuery = query(
            collection(db, "applications"),
            where("user", "==", user.uid)
          );
          const applicationsSnapshot = await getDocs(applicationsQuery);
          applicationsData = applicationsSnapshot.docs.map((doc) => ({
            uid: doc.id,
            ...doc.data(),
          })) as Application[];

          const invitationsQuery = query(
            collection(db, "invitations"),
            where("user", "==", user.uid)
          );
          const invitationsSnapshot = await getDocs(invitationsQuery);
          invitationsData = invitationsSnapshot.docs.map((doc) => ({
            uid: doc.id,
            ...doc.data(),
          })) as Invitation[];
        } else if (user.role === "employer") {
          const userDoc = await getDoc(doc(db, "users", user.uid));
          if (!userDoc.exists()) {
            throw new Error("Employer document not found");
          }
          const userData = userDoc.data();
          const jobs = userData.jobs || [];
          const jobIds = jobs
            .map((job: any) => job.uid)
            .filter((id: string) => id && typeof id === "string");

          if (jobIds.length === 0) {
            console.log("No jobs found for employer");
            applicationsData = [];
            invitationsData = [];
          } else {
            const chunkSize = 10;
            const applicationPromises = [];
            const invitationPromises = [];
            for (let i = 0; i < jobIds.length; i += chunkSize) {
              const chunk = jobIds.slice(i, i + chunkSize);

              const appQuery = query(
                collection(db, "applications"),
                where("job", "in", chunk)
              );
              const invQuery = query(
                collection(db, "invitations"),
                where("job", "in", chunk)
              );
              applicationPromises.push(getDocs(appQuery));
              invitationPromises.push(getDocs(invQuery));
            }

            const appSnapshots = await Promise.all(applicationPromises);
            applicationsData = appSnapshots.flatMap(
              (snapshot) =>
                snapshot.docs.map((doc) => ({
                  uid: doc.id,
                  ...doc.data(),
                })) as Application[]
            );

            const invSnapshots = await Promise.all(invitationPromises);
            invitationsData = invSnapshots.flatMap(
              (snapshot) =>
                snapshot.docs.map((doc) => ({
                  uid: doc.id,
                  ...doc.data(),
                })) as Invitation[]
            );
          }
        }

        setApplications(applicationsData);
        setInvitations(invitationsData);
        setCandidates(candidatesData);
        setEmployers(employersData);
      } catch (err: any) {
        console.error("Error fetching data:", {
          message: err.message,
          code: err.code,
        });
        setError("Failed to load data: " + err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto mt-10 p-6">
      <h1 className="text-3xl font-bold mb-8 text-center">
        Kullanıcıları Keşfet
      </h1>
      {loading ? (
        <div className="text-center text-gray-500">Veriler yükleniyor...</div>
      ) : error ? (
        <div className="text-center text-red-500">{error}</div>
      ) : (
        <>
          <UserSection title="Adayla" users={candidates} />
          <UserSection title="İşverenler" users={employers} />
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-4">Başvurular</h2>
            {applications.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {applications.map((application: Application) => (
                  <ApplicationItem
                    application={application}
                    role={user.role}
                    key={application.uid}
                  />
                ))}
              </div>
            ) : (
              <p className="text-gray-500">Hiç başvuru yok.</p>
            )}
          </div>
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-4">Davetler</h2>
            {invitations.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {invitations.map((invitation: Invitation) => (
                  <InvitationItem
                    invitation={invitation}
                    role={user.role}
                    key={invitation.uid}
                  />
                ))}
              </div>
            ) : (
              <p className="text-gray-500">Hiç davet yok.</p>
            )}
          </div>
        </>
      )}
    </div>
  );
};
