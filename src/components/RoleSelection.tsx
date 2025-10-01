import { Dispatch, SetStateAction } from "react";

interface RoleSelectionProps {
  selectedRole: "candidate" | "employer" | "undetermined";
  setSelectedRole: Dispatch<
    SetStateAction<"candidate" | "employer" | "undetermined">
  >;
  onSubmit: () => void;
  error?: string | null;
  isSubmitting?: boolean;
}

const RoleSelection = ({
  selectedRole,
  setSelectedRole,
  onSubmit,
  error,
  isSubmitting = false,
}: RoleSelectionProps) => {
  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded-lg shadow-lg">
      <h1 className="text-2xl font-bold mb-6 text-center">Rol Seçin</h1>

      {error && (
        <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-md">
          {error}
        </div>
      )}

      <div className="space-y-4">
        <div>
          <label className="flex items-center space-x-3 p-4 border rounded-lg cursor-pointer hover:bg-gray-50">
            <input
              type="radio"
              name="role"
              value="candidate"
              checked={selectedRole === "candidate"}
              onChange={(e) =>
                setSelectedRole(
                  e.target.value as "candidate" | "employer" | "undetermined"
                )
              }
              className="w-4 h-4 text-blue-600"
            />
            <div>
              <div className="font-medium text-gray-900">İş Arayan</div>
              <div className="text-sm text-gray-500">
                Özgeçmiş oluşturun ve iş fırsatlarını keşfedin
              </div>
            </div>
          </label>
        </div>

        <div>
          <label className="flex items-center space-x-3 p-4 border rounded-lg cursor-pointer hover:bg-gray-50">
            <input
              type="radio"
              name="role"
              value="employer"
              checked={selectedRole === "employer"}
              onChange={(e) =>
                setSelectedRole(
                  e.target.value as "candidate" | "employer" | "undetermined"
                )
              }
              className="w-4 h-4 text-blue-600"
            />
            <div>
              <div className="font-medium text-gray-900">İşveren</div>
              <div className="text-sm text-gray-500">
                Şirket profilinizi oluşturun ve yetenekli adayları bulun
              </div>
            </div>
          </label>
        </div>
      </div>

      <button
        onClick={onSubmit}
        disabled={isSubmitting}
        className={`w-full mt-6 ${
          isSubmitting ? "bg-blue-400" : "bg-blue-600 hover:bg-blue-700"
        } text-white p-2 rounded-md transition-colors flex justify-center items-center`}
      >
        {isSubmitting ? "Güncelleniyor..." : "Devam Et"}
      </button>
    </div>
  );
};

export default RoleSelection;
