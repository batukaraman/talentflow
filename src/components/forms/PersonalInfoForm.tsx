import { Control, useFormContext } from "react-hook-form";
import { ResumeFormData } from "../../utils/schemas";
import { AvatarUpload, AvatarUploadHandle } from "../AvatarUpload";
import { useSelector } from "react-redux";
import { RootState } from "../../redux/store";

interface PersonalInfoFormProps {
  control: Control<ResumeFormData>;
  avatarUploadRef?: React.RefObject<AvatarUploadHandle | null>;
}

export const PersonalInfoForm = ({
  control,
  avatarUploadRef,
}: PersonalInfoFormProps) => {
  const {
    register,
    formState: { errors },
  } = useFormContext<ResumeFormData>();
  const { user } = useSelector((state: RootState) => state.auth);

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Kişisel Bilgiler</h2>
      <div>
        <label className="block text-sm font-medium text-gray-700">Ad</label>
        <input
          type="text"
          {...register("firstName")}
          className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
        />
        {errors.firstName && (
          <p className="text-red-500 text-sm">{errors.firstName.message}</p>
        )}
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Soyad
        </label>
        <input
          type="text"
          {...register("lastName")}
          className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
        />
        {errors.lastName && (
          <p className="text-red-500 text-sm">{errors.lastName.message}</p>
        )}
      </div>
      <AvatarUpload ref={avatarUploadRef} currentAvatarUrl={user?.avatarUrl} />
    </div>
  );
};
