import { Control, useFormContext, UseFormRegister } from "react-hook-form";
import { CompanyFormData } from "../../utils/schemas";
import { AvatarUpload, AvatarUploadHandle } from "../AvatarUpload";
import { useSelector } from "react-redux";
import { RootState } from "../../redux/store";
import { useFieldArray } from "react-hook-form";
import { v4 as uuidv4 } from "uuid";

interface JobFormProps {
  control: Control<CompanyFormData>;
}

export const JobForm = ({ control }: JobFormProps) => {
  const {
    register,
    formState: { errors },
  } = useFormContext<CompanyFormData>();

  const {
    fields: jobs,
    append: appendJob,
    remove: removeJob,
  } = useFieldArray({
    control,
    name: "jobs",
  });

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">İş İlanları</h2>
      {jobs.map((job, jobIndex) => (
        <div key={job.id} className="relative">
          <div className="space-y-4 border p-4 rounded-md">
            <h3 className="text-lg font-semibold">İş İlanı #{jobIndex + 1}</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Başlık
              </label>
              <input
                type="text"
                {...register(`jobs.${jobIndex}.title`)}
                className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
              />
              {errors.jobs?.[jobIndex]?.title && (
                <p className="text-red-500 text-sm">
                  {errors.jobs[jobIndex]?.title?.message}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Pozisyon
              </label>
              <input
                type="text"
                {...register(`jobs.${jobIndex}.position`)}
                className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
              />
              {errors.jobs?.[jobIndex]?.position && (
                <p className="text-red-500 text-sm">
                  {errors.jobs[jobIndex]?.position?.message}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Yetenekler
              </label>
              <SkillFields
                control={control}
                jobIndex={jobIndex}
                errors={errors}
                register={register}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Açıklama
              </label>
              <textarea
                {...register(`jobs.${jobIndex}.description`)}
                className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
              />
              {errors.jobs?.[jobIndex]?.description && (
                <p className="text-red-500 text-sm">
                  {errors.jobs[jobIndex]?.description?.message}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => removeJob(jobIndex)}
            className="absolute top-0 right-0 bg-red-500 text-white px-2 py-1 rounded-md"
          >
            İş İlanını Sil
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() =>
          appendJob({
            title: "",
            position: "",
            skills: [{ id: uuidv4(), name: "" }],
            description: "",
          })
        }
        className="bg-green-500 text-white px-4 py-2 rounded-md"
      >
        Yeni İş İlanı Ekle
      </button>
    </div>
  );
};

const SkillFields = ({
  control,
  jobIndex,
  errors,
  register,
}: {
  control: Control<CompanyFormData>;
  jobIndex: number;
  errors: any;
  register: UseFormRegister<CompanyFormData>;
}) => {
  const {
    fields: skillFields,
    append: appendSkill,
    remove: removeSkill,
  } = useFieldArray({
    control,
    name: `jobs.${jobIndex}.skills` as const,
  });

  return (
    <>
      {skillFields.map((field, skillIndex) => (
        <div key={field.id} className="flex space-x-2 mb-2">
          <input
            type="text"
            {...register(`jobs.${jobIndex}.skills.${skillIndex}.name`)}
            className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
          />
          <button
            type="button"
            onClick={() => removeSkill(skillIndex)}
            className="bg-red-500 text-white px-2 py-1 rounded-md"
          >
            Sil
          </button>
        </div>
      ))}
      {errors.jobs?.[jobIndex]?.skills && (
        <p className="text-red-500 text-sm">
          {errors.jobs[jobIndex]?.skills?.message}
        </p>
      )}
      <button
        type="button"
        onClick={() => appendSkill({ id: uuidv4(), name: "" })}
        className="bg-green-500 text-white px-4 py-2 rounded-md mt-2"
      >
        Yetenek Ekle
      </button>
    </>
  );
};
