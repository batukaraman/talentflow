import { Control, useFieldArray } from "react-hook-form";
import { v4 as uuidv4 } from "uuid";
import { ResumeFormData } from "../../utils/schemas";
import { useFormContext } from "react-hook-form";

interface CustomFieldsFormProps {
  control: Control<ResumeFormData>;
  sectionIndex: number;
  errors: any;
}

export const CustomFieldsForm = ({
  control,
  sectionIndex,
  errors,
}: CustomFieldsFormProps) => {
  const { register } = useFormContext<ResumeFormData>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: `customSections.${sectionIndex}.fields`,
  });

  return (
    <div className="space-y-2 ">
      <h3 className="text-sm font-medium">Alanlar</h3>
      {fields.map((field, fieldIndex) => (
        <div key={field.id} className="space-y-2 border p-4 rounded-md">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Etiket
            </label>
            <input
              {...register(
                `customSections.${sectionIndex}.fields.${fieldIndex}.label`
              )}
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
            />
            {errors.customSections?.[sectionIndex]?.fields?.[fieldIndex]
              ?.label && (
              <p className="text-red-500 text-sm">
                {
                  errors.customSections[sectionIndex].fields[fieldIndex].label
                    .message
                }
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Değer
            </label>
            <input
              {...register(
                `customSections.${sectionIndex}.fields.${fieldIndex}.value`
              )}
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
            />
            {errors.customSections?.[sectionIndex]?.fields?.[fieldIndex]
              ?.value && (
              <p className="text-red-500 text-sm">
                {
                  errors.customSections[sectionIndex].fields[fieldIndex].value
                    .message
                }
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => remove(fieldIndex)}
            className="bg-red-600 text-white px-2 py-1 rounded-md"
          >
            Kaldır
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => append({ id: uuidv4(), label: "", value: "" })}
        className="bg-blue-600 text-white px-4 py-2 rounded-md"
      >
        Alan Ekle
      </button>
    </div>
  );
};
