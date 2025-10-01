import { Control, useFieldArray } from "react-hook-form";
import { v4 as uuidv4 } from "uuid";
import { ResumeFormData } from "../../utils/schemas";
import { useFormContext } from "react-hook-form";

interface ReferencesFormProps {
  control: Control<ResumeFormData>;
}

export const ReferencesForm = ({ control }: ReferencesFormProps) => {
  const {
    register,
    formState: { errors },
  } = useFormContext<ResumeFormData>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: "references",
  });

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Referanslar (isteğe bağlı)</h2>
      {fields.map((field, index) => (
        <div key={field.id} className="space-y-2 border p-4 rounded-md">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Ad Soyad
            </label>
            <input
              {...register(`references.${index}.name`)}
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
            />
            {errors.references?.[index]?.name && (
              <p className="text-red-500 text-sm">
                {errors.references[index]!.name?.message}
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              İletişim Kanalı
            </label>
            <input
              {...register(`references.${index}.contact`)}
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
            />
            {errors.references?.[index]?.contact && (
              <p className="text-red-500 text-sm">
                {errors.references[index]!.contact?.message}
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Referans Türü
            </label>
            <input
              {...register(`references.${index}.relationship`)}
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
            />
            {errors.references?.[index]?.relationship && (
              <p className="text-red-500 text-sm">
                {errors.references[index]!.relationship?.message}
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
          append({ id: uuidv4(), name: "", contact: "", relationship: "" })
        }
        className="bg-blue-600 text-white px-4 py-2 rounded-md"
      >
        Referans Ekle
      </button>
    </div>
  );
};
