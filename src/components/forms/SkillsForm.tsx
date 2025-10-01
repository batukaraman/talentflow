import { Control, useFieldArray, useFormContext } from "react-hook-form";
import { ResumeFormData } from "../../utils/schemas";
import { v4 as uuidv4 } from "uuid";
import { useEffect } from "react";

interface Skill {
  id?: string;
  name: string;
}

interface SkillsFormProps {
  control: Control<ResumeFormData>;
}

export const SkillsForm = ({ control }: SkillsFormProps) => {
  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: "skills",
    keyName: "fieldId",
  });
  const { register, getValues } = useFormContext();

  useEffect(() => {
    const currentSkills = getValues("skills") || [];

    const updatedSkills = currentSkills.map((skill: Skill) => {
      if (!skill.id) {
        return { ...skill, id: uuidv4() };
      }
      return { ...skill };
    });

    if (JSON.stringify(currentSkills) !== JSON.stringify(updatedSkills)) {
      replace(updatedSkills);
    }
  }, [getValues, replace]);

  const handleAddSkill = () => {
    append({ id: uuidv4(), name: "" });
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Yetenekler (isteğe bağlı)</h2>
      {fields.map((field, index) => (
        <div key={field.fieldId} className="flex items-center space-x-4">
          <input
            {...register(`skills.${index}.name`)}
            className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
            placeholder="Yetenek adı"
          />
          <button
            type="button"
            onClick={() => remove(index)}
            className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700"
          >
            Kaldır
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={handleAddSkill}
        className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
      >
        Yetenek Ekle
      </button>
    </div>
  );
};
