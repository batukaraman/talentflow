import { User } from "../types/user";
import { UserCard } from "./UserCard";

interface UserSectionProps {
  title: string;
  users: User[];
}

export const UserSection = ({ title, users }: UserSectionProps) => {
  return (
    <div className="mb-8">
      <h2 className="text-2xl font-bold mb-4">{title}</h2>
      {users.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {users.map((user) => (
            <UserCard key={user.uid} user={user} />
          ))}
        </div>
      ) : (
        <p className="text-gray-500">{title.toLowerCase()} yok.</p>
      )}
    </div>
  );
};
