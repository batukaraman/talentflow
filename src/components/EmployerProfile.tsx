import { useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { doc, setDoc } from "firebase/firestore";
import { db } from "../utils/firebase";
import { setUser } from "../redux/slices/authSlice";
import { CompanyFormData, companySchema } from "../utils/schemas";
import { User, Company, Job } from "../types/user";
import { AvatarUploadHandle } from "./AvatarUpload";
import { CompanyForm } from "./forms/CompanyForm";
import { JobForm } from "./forms/JobForm";
import { v4 as uuidv4 } from "uuid";
import { createApplication } from "../services/firestoreService";
import { RootState } from "../redux/store";

export const EmployerProfile = ({
  user,
  isOwnProfile,
}: {
  user: User;
  isOwnProfile: boolean;
}) => {
  const dispatch = useDispatch();
  const avatarUploadRef = useRef<AvatarUploadHandle>(null);
  const [editingSection, setEditingSection] = useState<string | null>(null);
  const { user: currentUser } = useSelector((state: RootState) => state.auth);

  const companyMethods = useForm<CompanyFormData>({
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

  const { handleSubmit } = companyMethods;

  const onCompanySubmit = async (data: CompanyFormData) => {
    try {
      let avatarUrl: string | undefined;
      if (avatarUploadRef.current) {
        const uploadedUrl = await avatarUploadRef.current.upload();
        if (uploadedUrl) {
          avatarUrl = uploadedUrl;
        }
      }

      const companyData: Company = {
        name: data.name,
        industry: data.industry,
        size: data.size,
        website: data.website,
        description: data.description,
        address: data.address,
      };

      const jobData: Job[] = (data.jobs || []).map((job) => ({
        uid: job.uid || uuidv4(),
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
        firstName: data.firstName || user?.firstName || "",
        lastName: data.lastName || user?.lastName || "",
        role: user!.role,
        avatarUrl: avatarUrl || user?.avatarUrl,
        company: companyData,
        jobs: jobData,
      };

      await setDoc(doc(db, "users", user!.uid), userData, { merge: true });

      dispatch(setUser(userData));
      setEditingSection(null);
    } catch (error: any) {
      console.error("Profile update error:", {
        message: error.message,
        code: error.code,
      });
    }
  };

  const handleApply = async (jobId: string) => {
    if (!currentUser) {
      return;
    }
    try {
      await createApplication(jobId, currentUser.uid);
    } catch (error: any) {
      console.error(error.message);
    }
  };

  return (
    <FormProvider {...companyMethods}>
      <div className="max-w-4xl mx-auto mt-10 p-6 bg-white rounded-lg shadow-lg">
        <h1 className="text-2xl font-bold mb-6">İşletme Profili</h1>
        {editingSection && isOwnProfile ? (
          <form onSubmit={handleSubmit(onCompanySubmit)} className="space-y-6">
            {editingSection === "company" && (
              <CompanyForm
                control={companyMethods.control}
                avatarUploadRef={avatarUploadRef}
              />
            )}
            {editingSection === "jobs" && (
              <JobForm control={companyMethods.control} />
            )}
            <div className="flex space-x-2">
              <button
                type="submit"
                className="bg-blue-600 text-white px-4 py-2 rounded-md"
              >
                Kaydet
              </button>
              <button
                type="button"
                onClick={() => setEditingSection(null)}
                className="bg-gray-500 text-white px-4 py-2 rounded-md"
              >
                İptal
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold">Şirket Bilgileri</h2>
              <p>Ad: {user?.firstName || "Not provided"}</p>
              <p>Soyad: {user?.lastName || "Not provided"}</p>
              <p>E-posta: {user?.email}</p>
              {user?.avatarUrl && (
                <img
                  src={user.avatarUrl}
                  alt="Avatar"
                  className="w-24 h-24 rounded-full"
                />
              )}
              <p>Şirket Adı: {user?.company?.name || "yok"}</p>
              <p>Endüstri: {user?.company?.industry || "yok"}</p>
              <p>Şirket Hacmi: {user?.company?.size || "yok"}</p>
              <p>Web Site: {user?.company?.website || "yok"}</p>
              <p>Açıklama: {user?.company?.description || "yok"}</p>
              <p>Adres: {user?.company?.address || "yok"}</p>
              {isOwnProfile && (
                <button
                  onClick={() => setEditingSection("company")}
                  className="mt-2 bg-blue-600 text-white px-4 py-2 rounded-md"
                >
                  Düzenle
                </button>
              )}
            </div>
            <div>
              <h2 className="text-xl font-bold">İş İlanları</h2>
              {user?.jobs && user.jobs.length > 0 ? (
                <div className="space-y-4">
                  {user.jobs.map((job, index) => (
                    <div key={job.uid} className="border p-4 rounded-md">
                      <h3 className="text-lg font-semibold">
                        {job.title || "İlan başlığı yok"}
                      </h3>
                      <p>Pozisyon: {job.position || "Pozisyon yok"}</p>
                      <p>
                        Beceriler:{" "}
                        {job.skills.length > 0
                          ? job.skills
                              .map((skill) => skill.name || "Unnamed")
                              .join(", ")
                          : "Yenetek yok"}
                      </p>
                      <p>Açıklama: {job.description || "Not provided"}</p>
                      {currentUser?.role === "candidate" && !isOwnProfile && (
                        <button
                          onClick={() => handleApply(job.uid)}
                          className="mt-2 bg-green-600 text-white px-4 py-2 rounded-md"
                        >
                          Apply
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p>Hiç iş ilanı yok.</p>
              )}
              {isOwnProfile && (
                <button
                  onClick={() => setEditingSection("jobs")}
                  className="mt-2 bg-blue-600 text-white px-4 py-2 rounded-md"
                >
                  İş İlanlarını Düzenle
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </FormProvider>
  );
};
