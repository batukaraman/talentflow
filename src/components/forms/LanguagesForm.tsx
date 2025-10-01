import { Control, useFieldArray } from "react-hook-form";
import { v4 as uuidv4 } from "uuid";
import { ResumeFormData } from "../../utils/schemas";
import { useFormContext } from "react-hook-form";

interface LanguagesFormProps {
  control: Control<ResumeFormData>;
}

export const LanguagesForm = ({ control }: LanguagesFormProps) => {
  const {
    register,
    formState: { errors },
  } = useFormContext<ResumeFormData>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: "languages",
  });

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Diller (isteğe bağlı)</h2>
      {fields.map((field, index) => (
        <div key={field.id} className="space-y-2 border p-4 rounded-md">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Dil
            </label>
            <input
              {...register(`languages.${index}.name`)}
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
            />
            {errors.languages?.[index]?.name && (
              <p className="text-red-500 text-sm">
                {errors.languages[index]!.name?.message}
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Yeterlilik
            </label>
            <select
              {...register(`languages.${index}.proficiency`)}
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
            >
              <option value="">Yeterlilik Seç</option>
              <option value="beginner">Başlangıç</option>
              <option value="intermediate">Orta</option>
              <option value="advanced">İleri</option>
              <option value="native">Yerli</option>
            </select>
            {errors.languages?.[index]?.proficiency && (
              <p className="text-red-500 text-sm">
                {errors.languages[index]!.proficiency?.message}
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
          append({ id: uuidv4(), name: "", proficiency: "beginner" })
        }
        className="bg-blue-600 text-white px-4 py-2 rounded-md"
      >
        Dil Ekle
      </button>
    </div>
  );
};
