import { useNavigate } from "react-router";
import { User, Company, Resume } from "../types/user";

interface UserCardProps {
  user: User;
}

export const UserCard = ({ user }: UserCardProps) => {
  const navigate = useNavigate();

  const handleViewProfile = () => {
    navigate(`/profile/${user.uid}`);
  };

  return (
    <div className="border rounded-lg p-4 shadow-md hover:shadow-lg transition-shadow">
      <div className="flex items-center space-x-4">
        {user.avatarUrl && (
          <img
            src={user.avatarUrl}
            alt={`${user.firstName || "User"} avatar`}
            className="w-12 h-12 rounded-full"
          />
        )}
        <div>
          <h3 className="text-lg font-semibold">
            {user.firstName || user.lastName
              ? `${user.firstName || ""} ${user.lastName || ""}`
              : "İsimsiz"}
          </h3>
          <p className="text-sm text-gray-600">{user.email}</p>
          {/* <p className="text-sm text-gray-500 capitalize">Rol: {user.role}</p> */}
        </div>
      </div>
      {user.role === "employer" && user.company && (
        <div className="mt-2">
          <p className="text-sm">
            <span className="font-medium">Şirket Adı:</span>{" "}
            {user.company.name || "Şirket adı yok"}
          </p>
          <p className="text-sm">
            <span className="font-medium">Industry:</span>{" "}
            {user.company.industry || "Alan yok"}
          </p>
        </div>
      )}
      {user.role === "candidate" && user.resume && (
        <div className="mt-2">
          <p className="text-sm">
            <span className="font-medium">Skills:</span>{" "}
            {user.resume.skills && user.resume.skills.length > 0
              ? user.resume.skills
                  .map((skill) => skill.name || "Unnamed")
                  .join(", ")
              : "Yetenek yok"}
          </p>
          <p className="text-sm">
            <span className="font-medium">Education:</span>{" "}
            {user.resume.education && user.resume.education.length > 0
              ? user.resume.education
                  .map((edu) => edu.school || "Unnamed")
                  .join(", ")
              : "Eğitim yok"}
          </p>
        </div>
      )}
      <button
        onClick={handleViewProfile}
        className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-md"
      >
        Profili Gör
      </button>
    </div>
  );
};