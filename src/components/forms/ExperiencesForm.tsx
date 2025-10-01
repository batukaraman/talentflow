import { Control, useFieldArray } from "react-hook-form";
import { v4 as uuidv4 } from "uuid";
import { ResumeFormData } from "../../utils/schemas";
import { useFormContext } from "react-hook-form";

interface ExperiencesFormProps {
  control: Control<ResumeFormData>;
}

export const ExperiencesForm = ({ control }: ExperiencesFormProps) => {
  const {
    register,
    formState: { errors },
  } = useFormContext<ResumeFormData>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: "experiences",
  });

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Deneyimler (isteğe bağlı)</h2>
      {fields.map((field, index) => (
        <div key={field.id} className="space-y-2 border p-4 rounded-md">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Şirket Adı
            </label>
            <input
              {...register(`experiences.${index}.company`)}
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
            />
            {errors.experiences?.[index]?.company && (
              <p className="text-red-500 text-sm">
                {errors.experiences[index]!.company?.message}
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Pozisyon
            </label>
            <input
              {...register(`experiences.${index}.position`)}
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
            />
            {errors.experiences?.[index]?.position && (
              <p className="text-red-500 text-sm">
                {errors.experiences[index]!.position?.message}
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Başlangıç Tarihi
            </label>
            <input
              type="date"
              {...register(`experiences.${index}.startDate`)}
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
            />
            {errors.experiences?.[index]?.startDate && (
              <p className="text-red-500 text-sm">
                {errors.experiences[index]!.startDate?.message}
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Bitiş Tarihi
            </label>
            <input
              type="date"
              {...register(`experiences.${index}.endDate`)}
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Açıklama
            </label>
            <textarea
              {...register(`experiences.${index}.description`)}
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
            />
            {errors.experiences?.[index]?.description && (
              <p className="text-red-500 text-sm">
                {errors.experiences[index]!.description?.message}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => remove(index)}
            className="bg-red-600 text-white px-2 py-1 rounded-md"
          >
            Kaldır
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() =>
          append({
            id: uuidv4(),
            company: "",
            position: "",
            startDate: "",
            description: "",
          })
        }
        className="bg-blue-600 text-white px-4 py-2 rounded-md"
      >
        Deneyim Ekle
      </button>
    </div>
  );
};
