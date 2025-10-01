import { Control, useFormContext } from "react-hook-form";
import { CompanyFormData } from "../../utils/schemas";
import { AvatarUpload, AvatarUploadHandle } from "../AvatarUpload";
import { useSelector } from "react-redux";
import { RootState } from "../../redux/store";

interface CompanyFormProps {
  control: Control<CompanyFormData>;
  avatarUploadRef?: React.RefObject<AvatarUploadHandle | null>;
}

export const CompanyForm = ({ control, avatarUploadRef }: CompanyFormProps) => {
  const {
    register,
    formState: { errors },
  } = useFormContext<CompanyFormData>();
  const { user } = useSelector((state: RootState) => state.auth);

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Şirket Bilgileri</h2>
      <AvatarUpload ref={avatarUploadRef} currentAvatarUrl={user?.avatarUrl} />
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Adınız
        </label>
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
          Soyadınız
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
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Şirket Adı *
        </label>
        <input
          type="text"
          {...register("name")}
          className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
        />
        {errors.name && (
          <p className="text-red-500 text-sm">{errors.name.message}</p>
        )}
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Sektör *
        </label>
        <input
          type="text"
          {...register("industry")}
          className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
        />
        {errors.industry && (
          <p className="text-red-500 text-sm">{errors.industry.message}</p>
        )}
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Şirket Büyüklüğü *
        </label>
        <input
          type="text"
          {...register("size")}
          className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
        />
        {errors.size && (
          <p className="text-red-500 text-sm">{errors.size.message}</p>
        )}
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Web Sitesi
        </label>
        <input
          type="url"
          {...register("website")}
          className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
        />
        {errors.website && (
          <p className="text-red-500 text-sm">{errors.website.message}</p>
        )}
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Açıklama
        </label>
        <textarea
          {...register("description")}
          className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
        />
        {errors.description && (
          <p className="text-red-500 text-sm">{errors.description.message}</p>
        )}
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Adres</label>
        <input
          type="text"
          {...register("address")}
          className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
        />
        {errors.address && (
          <p className="text-red-500 text-sm">{errors.address.message}</p>
        )}
      </div>
    </div>
  );
};
