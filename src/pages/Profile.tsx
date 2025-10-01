import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router";
import { RootState } from "../redux/store";
import { setUser } from "../redux/slices/authSlice";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { db } from "../utils/firebase";
import { User } from "../types/user";
import RoleSelection from "../components/RoleSelection";
import { CandidateProfile } from "../components/CandidateProfile";
import { EmployerProfile } from "../components/EmployerProfile";

export const Profile = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { uid } = useParams<{ uid: string }>();
  const { user: currentUser } = useSelector((state: RootState) => state.auth);
  const [profileUser, setProfileUser] = useState<User | null>(null);
  const [selectedRole, setSelectedRole] = useState<
    "candidate" | "employer" | "undetermined"
  >(currentUser?.role || "undetermined");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProfileUser = async () => {
      if (!uid || uid === currentUser?.uid) {
        setProfileUser(currentUser);
        return;
      }

      try {
        const userDoc = await getDoc(doc(db, "users", uid));
        if (userDoc.exists()) {
          setProfileUser({ uid, ...userDoc.data() } as User);
        } else {
          setError("User not found.");
        }
      } catch (err: any) {
        console.error("Error fetching user:", err);
        setError("Failed to load user profile.");
      }
    };

    fetchProfileUser();
  }, [uid, currentUser]);

  const handleRoleSelection = async () => {
    if (!currentUser) return;

    setIsSubmitting(true);
    setError(null);
    try {
      const updatedUserData: User = {
        ...currentUser,
        role: selectedRole,
      };

      if (selectedRole === "candidate") {
        updatedUserData.resume = {
          education: [],
          languages: [],
          skills: [],
          experiences: [],
          references: [],
          customSections: [],
        };
        updatedUserData.firstName = "";
        updatedUserData.lastName = "";
      } else {
        updatedUserData.company = {
          name: "",
          industry: "",
          size: "",
          website: "",
          description: "",
          address: "",
        };
      }

      await setDoc(doc(db, "users", currentUser.uid), updatedUserData);
      dispatch(setUser(updatedUserData));

      if (selectedRole === "candidate") {
        navigate("/resume-wizard", {
          state: { from: "profile", role: selectedRole, uid: currentUser.uid },
        });
      } else {
        navigate("/company-wizard", {
          state: { from: "profile", role: selectedRole, uid: currentUser.uid },
        });
      }
    } catch (error: any) {
      console.error("Role update error:", error);
      setError("Rol seçimi sırasında bir hata oluştu. Lütfen tekrar deneyin.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!currentUser || !profileUser) {
    return <div>Loading...</div>;
  }

  if (
    profileUser.uid === currentUser.uid &&
    profileUser.role === "undetermined"
  ) {
    return (
      <RoleSelection
        selectedRole={selectedRole}
        setSelectedRole={setSelectedRole}
        onSubmit={handleRoleSelection}
        error={error}
        isSubmitting={isSubmitting}
      />
    );
  }

  const isOwnProfile = profileUser.uid === currentUser.uid;

  return profileUser.role === "candidate" ? (
    <CandidateProfile user={profileUser} isOwnProfile={isOwnProfile} />
  ) : (
    <EmployerProfile user={profileUser} isOwnProfile={isOwnProfile} />
  );
};
