import { Control, useFieldArray } from "react-hook-form";
import { v4 as uuidv4 } from "uuid";
import { ResumeFormData } from "../../utils/schemas";
import { useFormContext } from "react-hook-form";

interface EducationFormProps {
  control: Control<ResumeFormData>;
}

export const EducationForm = ({ control }: EducationFormProps) => {
  const {
    register,
    formState: { errors },
  } = useFormContext<ResumeFormData>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: "education",
  });

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Eğitim (isteğe bağlı)</h2>
      {fields.map((field, index) => (
        <div key={field.id} className="space-y-2 border p-4 rounded-md">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Okul Adı
            </label>
            <input
              {...register(`education.${index}.school`)}
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
            />
            {errors.education?.[index]?.school && (
              <p className="text-red-500 text-sm">
                {errors.education[index]!.school?.message}
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Derece
            </label>
            <input
              {...register(`education.${index}.degree`)}
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
            />
            {errors.education?.[index]?.degree && (
              <p className="text-red-500 text-sm">
                {errors.education[index]!.degree?.message}
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Bölüm Adı
            </label>
            <input
              {...register(`education.${index}.fieldOfStudy`)}
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
            />
            {errors.education?.[index]?.fieldOfStudy && (
              <p className="text-red-500 text-sm">
                {errors.education[index]!.fieldOfStudy?.message}
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Başlangıç Tarihi
            </label>
            <input
              type="date"
              {...register(`education.${index}.startDate`)}
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
            />
            {errors.education?.[index]?.startDate && (
              <p className="text-red-500 text-sm">
                {errors.education[index]!.startDate?.message}
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Bitiş Tarihi
            </label>
            <input
              type="date"
              {...register(`education.${index}.endDate`)}
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
            />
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
            school: "",
            degree: "",
            fieldOfStudy: "",
            startDate: "",
          })
        }
        className="bg-blue-600 text-white px-4 py-2 rounded-md"
      >
        Okul Ekle
      </button>
    </div>
  );
};
