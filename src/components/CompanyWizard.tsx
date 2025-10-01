import { useState, useRef, useEffect } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router";
import { doc, setDoc } from "firebase/firestore";
import { db } from "../utils/firebase";
import { setUser } from "../redux/slices/authSlice";
import { RootState } from "../redux/store";
import { companySchema, CompanyFormData } from "../utils/schemas";
import { User, Company, Job } from "../types/user";
import { AvatarUploadHandle } from "./AvatarUpload";
import { CompanyForm } from "./forms/CompanyForm";
import { JobForm } from "./forms/JobForm";
import { v4 as uuidv4 } from "uuid";

export const CompanyWizard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);
  const avatarUploadRef = useRef<AvatarUploadHandle>(null);
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const methods = useForm<CompanyFormData>({
    resolver: zodResolver(companySchema),
    defaultValues: {
      firstName: user?.firstName || "",
      lastName: user?.lastName || "",
      name: user?.company?.name || "",
      industry: user?.company?.industry || "",
      size: user?.company?.size || "",
      website: user?.company?.website || "",
      description: user?.company?.description || "",
      address: user?.company?.address || "",
      jobs:
        user?.jobs?.map((job) => ({
          title: job.title,
          position: job.position,
          skills: job.skills.map((skill) => ({
            id: skill.id,
            name: skill.name || "",
          })),
          description: job.description,
        })) || [],
    },
  });

  const { handleSubmit, control, getValues, trigger } = methods;

  const processFormData = (formData: CompanyFormData) => {
    return {
      ...formData,
    };
  };

  const validateRequiredFields = async () => {
    if (step === 1) {
      return await trigger(["name", "industry", "size"]);
    }
    return true; // No required fields for job step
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

      const companyData: Company = {
        name: currentFormData.name || "",
        industry: currentFormData.industry || "",
        size: currentFormData.size || "",
        website: currentFormData.website || "",
        description: currentFormData.description || "",
        address: currentFormData.address || "",
      };

      const jobData: Job[] = (currentFormData.jobs || []).map((job) => ({
        uid: uuidv4(),
        title: job.title,
        position: job.position,
        skills: job.skills.map((skill) => ({
          id: skill.id,
          name: skill.name || "",
        })),
        description: job.description,
      }));

      const userData: User = {
        uid: user!.uid,
        email: user!.email,
        firstName: currentFormData.firstName,
        lastName: currentFormData.lastName,
        role: user!.role,
        avatarUrl: avatarUrl,
        company: companyData,
        jobs: jobData,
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

  const skipWizard = async () => {
    const isValid = await validateRequiredFields();
    if (!isValid) {
      return;
    }
    setIsSubmitting(true);
    try {
      const success = await saveCurrentStepData();
      if (success) {
        navigate("/profile");
      }
    } catch (error: any) {
      console.error("Skip wizard error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const nextStep = async () => {
    const isValid = await validateRequiredFields();
    if (!isValid) {
      return;
    }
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
    const isValid = await validateRequiredFields();
    if (!isValid) {
      return;
    }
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
    if (user?.company || user?.jobs) {
      const initialData = {
        firstName: user?.firstName || "",
        lastName: user?.lastName || "",
        name: user?.company?.name || "",
        industry: user?.company?.industry || "",
        size: user?.company?.size || "",
        website: user?.company?.website || "",
        description: user?.company?.description || "",
        address: user?.company?.address || "",
        jobs:
          user?.jobs?.map((job) => ({
            title: job.title,
            position: job.position,
            skills: job.skills.map((skill) => ({
              id: skill.id,
              name: skill.name || "",
            })),
            description: job.description,
          })) || [],
      };

      methods.reset(initialData);
    }
  }, [user, methods]);

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <CompanyForm control={control} avatarUploadRef={avatarUploadRef} />
        );
      case 2:
        return <JobForm control={control} />;
      default:
        return null;
    }
  };

  return (
    <FormProvider {...methods}>
      <div className="max-w-2xl mx-auto mt-10 p-6 bg-white rounded-lg shadow-lg">
        <h1 className="text-2xl font-bold mb-6 text-center">
          Şirket Profilinizi Oluşturun
        </h1>
        <form className="space-y-6">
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
                  {isSubmitting ? "Kaydediliyor..." : "Önceki"}
                </button>
              )}
              <button
                type="button"
                onClick={skipWizard}
                className="bg-yellow-500 text-white px-4 py-2 rounded-md"
                disabled={isSubmitting}
              >
                {isSubmitting ? "İşleniyor..." : "Tümünü Atla"}
              </button>
            </div>
            {step < 2 ? (
              <button
                type="button"
                onClick={nextStep}
                className="bg-blue-600 text-white px-4 py-2 rounded-md"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Kaydediliyor..." : "Sonraki"}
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
