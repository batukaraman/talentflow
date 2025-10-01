import { Control, useFieldArray } from "react-hook-form";
import { v4 as uuidv4 } from "uuid";
import { ResumeFormData } from "../../utils/schemas";
import { useFormContext } from "react-hook-form";
import { CustomFieldsForm } from "./CustomFieldsForm";

interface CustomSectionsFormProps {
  control: Control<ResumeFormData>;
}

export const CustomSectionsForm = ({ control }: CustomSectionsFormProps) => {
  const {
    register,
    formState: { errors },
  } = useFormContext<ResumeFormData>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: "customSections",
  });

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Özel Bölümler (isteğe bağlı)</h2>
      {fields.map((section, sectionIndex) => (
        <div key={section.id} className="space-y-2 border p-4 rounded-md">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Bölüm Başlığı
            </label>
            <input
              {...register(`customSections.${sectionIndex}.title`)}
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
            />
            {errors.customSections?.[sectionIndex]?.title && (
              <p className="text-red-500 text-sm">
                {errors.customSections[sectionIndex]!.title?.message}
              </p>
            )}
          </div>
          <CustomFieldsForm
            control={control}
            sectionIndex={sectionIndex}
            errors={errors}
          />
          <button
            type="button"
            onClick={() => remove(sectionIndex)}
            className="bg-red-600 text-white px-2 py-1 rounded-md"
          >
            Kaldır
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => append({ id: uuidv4(), title: "", fields: [] })}
        className="bg-blue-600 text-white px-4 py-2 rounded-md"
      >
        Bölüm Ekle
      </button>
    </div>
  );
};
