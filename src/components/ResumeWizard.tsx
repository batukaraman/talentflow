import { useState, useRef, useEffect } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router";
import { doc, setDoc } from "firebase/firestore";
import { db } from "../utils/firebase";
import { setUser } from "../redux/slices/authSlice";
import { RootState } from "../redux/store";
import { resumeSchema, ResumeFormData } from "../utils/schemas";
import { User, Resume, CustomSection } from "../types/user";
import { AvatarUploadHandle } from "./AvatarUpload";
import { PersonalInfoForm } from "./forms/PersonalInfoForm";
import { EducationForm } from "./forms/EducationForm";
import { LanguagesForm } from "./forms/LanguagesForm";
import { SkillsForm } from "./forms/SkillsForm";
import { ExperiencesForm } from "./forms/ExperiencesForm";
import { ReferencesForm } from "./forms/ReferencesForm";
import { CustomSectionsForm } from "./forms/CustomSectionsForm";

export const ResumeWizard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);
  const avatarUploadRef = useRef<AvatarUploadHandle>(null);
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const methods = useForm<ResumeFormData>({
    resolver: zodResolver(resumeSchema),
    defaultValues: {
      firstName: user?.firstName || "",
      lastName: user?.lastName || "",
      education: user?.resume?.education || [],
      languages: user?.resume?.languages || [],
      skills: user?.resume?.skills || [],
      experiences: user?.resume?.experiences || [],
      references: user?.resume?.references || [],
      customSections: user?.resume?.customSections || [],
    },
  });

  const { handleSubmit, control, getValues } = methods;

  const processFormData = (formData: ResumeFormData) => {
    return {
      ...formData,
      education: (formData.education || []).map((item) => ({ ...item })),
      languages: (formData.languages || []).map((item) => ({ ...item })),
      skills: (formData.skills || []).map((item) => ({ ...item })),
      experiences: (formData.experiences || []).map((item) => ({ ...item })),
      references: (formData.references || []).map((item) => ({ ...item })),
      customSections: (formData.customSections || []).map((section) => ({
        ...section,
        fields: (section.fields || []).map((field) => ({ ...field })),
      })),
    };
  };

  const saveCurrentStepData = async () => {
    try {
      const currentFormData = processFormData(getValues());

      let avatarUrl = user?.avatarUrl;
      if (step === 1 && avatarUploadRef.current) {
        const uploadedUrl = await avatarUploadRef.current.upload();
        if (uploadedUrl) {
          avatarUrl = uploadedUrl;
        }
      }

      const normalizedCustomSections: CustomSection[] = (
        currentFormData.customSections ?? []
      ).map((section) => ({
        id: section.id,
        title: section.title,
        fields: section.fields ?? [],
      }));

      const resumeData: Resume = {
        education: currentFormData.education ?? [],
        languages: currentFormData.languages ?? [],
        skills: currentFormData.skills ?? [],
        experiences: currentFormData.experiences ?? [],
        references: currentFormData.references ?? [],
        customSections: normalizedCustomSections,
      };

      const userData: User = {
        uid: user!.uid,
        email: user!.email,
        firstName: currentFormData.firstName || user?.firstName || "",
        lastName: currentFormData.lastName || user?.lastName || "",
        role: user!.role,
        avatarUrl: avatarUrl,
        resume: resumeData,
      };

      await setDoc(doc(db, "users", user!.uid), userData, { merge: true });
      dispatch(setUser(userData));

      return true;
    } catch (error: any) {
      console.error("Save step data error:", {
        message: error.message,
        code: error.code,
      });
      return false;
    }
  };

  const onSubmit = async (data: ResumeFormData) => {
    navigate("/profile");
  };

  const skipWizard = async () => {
    setIsSubmitting(true);
    try {
      const resumeData: Resume = {
        education: [],
        languages: [],
        skills: [],
        experiences: [],
        references: [],
        customSections: [],
      };
      const userData: User = {
        uid: user!.uid,
        email: user!.email,
        firstName: user?.firstName || "",
        lastName: user?.lastName || "",
        role: user!.role,
        avatarUrl: user?.avatarUrl,
        resume: resumeData,
      };
      await setDoc(doc(db, "users", user!.uid), userData, { merge: true });
      dispatch(setUser(userData));
      navigate("/profile");
    } catch (error: any) {
      console.error("Skip wizard error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const nextStep = async () => {
    setIsSubmitting(true);
    try {
      const success = await saveCurrentStepData();
      if (success) {
        setStep((prev) => prev + 1);
      }
    } catch (error) {
      console.error("Next step error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const prevStep = async () => {
    setIsSubmitting(true);
    try {
      const success = await saveCurrentStepData();
      if (success) {
        setStep((prev) => prev - 1);
      }
    } catch (error) {
      console.error("Previous step error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const finishWizard = async () => {
    setIsSubmitting(true);
    try {
      const success = await saveCurrentStepData();
      if (success) {
        navigate("/profile");
      }
    } catch (error) {
      console.error("Finish wizard error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (user?.resume) {
      const initialData = {
        firstName: user?.firstName || "",
        lastName: user?.lastName || "",
        education: (user?.resume?.education || []).map((item) => ({ ...item })),
        languages: (user?.resume?.languages || []).map((item) => ({ ...item })),
        skills: (user?.resume?.skills || []).map((item) => ({ ...item })),
        experiences: (user?.resume?.experiences || []).map((item) => ({
          ...item,
        })),
        references: (user?.resume?.references || []).map((item) => ({
          ...item,
        })),
        customSections: (user?.resume?.customSections || []).map((section) => ({
          ...section,
          fields: (section.fields || []).map((field) => ({ ...field })),
        })),
      };

      methods.reset(initialData);
    }
  }, [user, methods]);

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <PersonalInfoForm
            control={control}
            avatarUploadRef={avatarUploadRef}
          />
        );
      case 2:
        return <EducationForm control={control} />;
      case 3:
        return <LanguagesForm control={control} />;
      case 4:
        return <SkillsForm control={control} />;
      case 5:
        return <ExperiencesForm control={control} />;
      case 6:
        return <ReferencesForm control={control} />;
      case 7:
        return <CustomSectionsForm control={control} />;
      default:
        return null;
    }
  };

  return (
    <FormProvider {...methods}>
      <div className="max-w-2xl mx-auto mt-10 p-6 bg-white rounded-lg shadow-lg">
        <h1 className="text-2xl font-bold mb-6 text-center">
          Özgeçmişinizi Oluşturun
        </h1>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {renderStep()}
          <div className="flex justify-between">
            <div className="flex space-x-2">
              {step > 1 && (
                <button
                  type="button"
                  onClick={prevStep}
                  className="bg-gray-500 text-white px-4 py-2 rounded-md"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Kaydediliyor..." : "Geri"}
                </button>
              )}
              <button
                type="button"
                onClick={skipWizard}
                className="bg-yellow-500 text-white px-4 py-2 rounded-md"
                disabled={isSubmitting}
              >
                {isSubmitting ? "İşleniyor..." : "Tümünü Geç"}
              </button>
            </div>
            {step < 7 ? (
              <button
                type="button"
                onClick={nextStep}
                className="bg-blue-600 text-white px-4 py-2 rounded-md"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Kaydediliyor..." : "İleri"}
              </button>
            ) : (
              <button
                type="button"
                onClick={finishWizard}
                className="bg-blue-600 text-white px-4 py-2 rounded-md"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Kaydediliyor..." : "Bitir"}
              </button>
            )}
          </div>
        </form>
      </div>
    </FormProvider>
  );
};
