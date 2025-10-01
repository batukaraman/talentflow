import { useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { doc, setDoc } from "firebase/firestore";
import { db } from "../utils/firebase";
import { setUser } from "../redux/slices/authSlice";
import { ResumeFormData, resumeSchema } from "../utils/schemas";
import { CustomSection, Resume, User } from "../types/user";
import { AvatarUploadHandle } from "./AvatarUpload";
import { PersonalInfoForm } from "./forms/PersonalInfoForm";
import { EducationForm } from "./forms/EducationForm";
import { LanguagesForm } from "./forms/LanguagesForm";
import { SkillsForm } from "./forms/SkillsForm";
import { ExperiencesForm } from "./forms/ExperiencesForm";
import { ReferencesForm } from "./forms/ReferencesForm";
import { CustomSectionsForm } from "./forms/CustomSectionsForm";
import { JobSelectionModal } from "./JobSelectionModal";
import { createInvitation } from "../services/firestoreService";
import { RootState } from "../redux/store";

export const CandidateProfile = ({
  user,
  isOwnProfile,
}: {
  user: User;
  isOwnProfile: boolean;
}) => {
  const dispatch = useDispatch();
  const avatarUploadRef = useRef<AvatarUploadHandle>(null);
  const [editingSection, setEditingSection] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { user: currentUser } = useSelector((state: RootState) => state.auth);

  const resumeMethods = useForm<ResumeFormData>({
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

  const onResumeSubmit = async (data: ResumeFormData) => {
    try {
      let avatarUrl: string | undefined;
      if (avatarUploadRef.current) {
        const uploadedUrl = await avatarUploadRef.current.upload();
        if (uploadedUrl) {
          avatarUrl = uploadedUrl;
        }
      }

      const normalizedCustomSections: CustomSection[] = (
        data.customSections ?? []
      ).map((section) => ({
        id: section.id,
        title: section.title,
        fields: section.fields ?? [],
      }));

      const resumeData: Resume = {
        education: data.education ?? [],
        languages: data.languages ?? [],
        skills: data.skills ?? [],
        experiences: data.experiences ?? [],
        references: data.references ?? [],
        customSections: normalizedCustomSections,
      };

      const userData: User = {
        uid: user!.uid,
        email: user!.email,
        firstName: data.firstName || user?.firstName || "",
        lastName: data.lastName || user?.lastName || "",
        role: user!.role,
        avatarUrl: avatarUrl || user?.avatarUrl,
        resume: resumeData,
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

  const handleInvite = async (jobId: string) => {
    if (!currentUser) {
      return;
    }
    try {
      await createInvitation(jobId, user.uid);
    } catch (error: any) {
      console.error(error.message);
    }
  };

  const renderCandidateSection = (section: string) => {
    switch (section) {
      case "personal":
        return (
          <PersonalInfoForm
            control={resumeMethods.control}
            avatarUploadRef={avatarUploadRef}
          />
        );
      case "education":
        return <EducationForm control={resumeMethods.control} />;
      case "languages":
        return <LanguagesForm control={resumeMethods.control} />;
      case "skills":
        return <SkillsForm control={resumeMethods.control} />;
      case "experiences":
        return <ExperiencesForm control={resumeMethods.control} />;
      case "references":
        return <ReferencesForm control={resumeMethods.control} />;
      case "customSections":
        return <CustomSectionsForm control={resumeMethods.control} />;
      default:
        return null;
    }
  };

  return (
    <FormProvider {...resumeMethods}>
      <div className="max-w-4xl mx-auto mt-10 p-6 bg-white rounded-lg shadow-lg">
        <h1 className="text-2xl font-bold mb-6">Profil</h1>
        {editingSection && isOwnProfile ? (
          <form
            onSubmit={resumeMethods.handleSubmit(onResumeSubmit)}
            className="space-y-6"
          >
            {renderCandidateSection(editingSection)}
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
              <h2 className="text-xl font-bold">Kişisel Bilgiler</h2>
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
              <div className="flex space-x-2 mt-2">
                {isOwnProfile && (
                  <button
                    onClick={() => setEditingSection("personal")}
                    className="bg-blue-600 text-white px-4 py-2 rounded-md"
                  >
                    Düzenle
                  </button>
                )}
                {currentUser?.role === "employer" && !isOwnProfile && (
                  <button
                    onClick={() => setIsModalOpen(true)}
                    className="bg-purple-600 text-white px-4 py-2 rounded-md"
                  >
                    Davet Et
                  </button>
                )}
              </div>
            </div>
            <div>
              <h2 className="text-xl font-bold">Eğitim</h2>
              {user?.resume?.education?.length ? (
                user.resume.education.map((edu) => (
                  <div key={edu.id} className="mb-2">
                    <p>
                      {edu.school || "Okul adı yok"} -{" "}
                      {edu.degree || "Derece yok"}
                    </p>
                    <p>{edu.fieldOfStudy || "Alan adı yok"}</p>
                    <p>
                      {edu.startDate || "Başlangıç tarihi yok"}{" "}
                      {edu.endDate ? `to ${edu.endDate}` : "(Ongoing)"}
                    </p>
                  </div>
                ))
              ) : (
                <p>Hiç okul yok</p>
              )}
              {isOwnProfile && (
                <button
                  onClick={() => setEditingSection("education")}
                  className="mt-2 bg-blue-600 text-white px-4 py-2 rounded-md"
                >
                  Düzenle
                </button>
              )}
            </div>
            <div>
              <h2 className="text-xl font-bold">Diller</h2>
              {user?.resume?.languages?.length ? (
                user.resume.languages.map((lang) => (
                  <p key={lang.id}>
                    {lang.name || "Dil adı yok"} -{" "}
                    {lang.proficiency || "Dil seviyesi yok"}
                  </p>
                ))
              ) : (
                <p>Hiç dil yok</p>
              )}
              {isOwnProfile && (
                <button
                  onClick={() => setEditingSection("languages")}
                  className="mt-2 bg-blue-600 text-white px-4 py-2 rounded-md"
                >
                  Düzenle
                </button>
              )}
            </div>
            <div>
              <h2 className="text-xl font-bold">Yetenekler</h2>
              {user?.resume?.skills?.length ? (
                <p>
                  {user.resume.skills.map((skill) => skill.name).join(", ")}
                </p>
              ) : (
                <p>Hiç yetenek yok</p>
              )}
              {isOwnProfile && (
                <button
                  onClick={() => setEditingSection("skills")}
                  className="mt-2 bg-blue-600 text-white px-4 py-2 rounded-md"
                >
                  Düzenle
                </button>
              )}
            </div>
            <div>
              <h2 className="text-xl font-bold">Deneyimler</h2>
              {user?.resume?.experiences?.length ? (
                user.resume.experiences.map((exp) => (
                  <div key={exp.id} className="mb-2">
                    <p>
                      {exp.company || "Şirket adı yok"} -{" "}
                      {exp.position || "Pozisyon yok"}
                    </p>
                    <p>
                      {exp.startDate || "Başlangıç tarihi yok"}{" "}
                      {exp.endDate ? `to ${exp.endDate}` : "(Ongoing)"}
                    </p>
                    <p>{exp.description || "Acıklama yok"}</p>
                  </div>
                ))
              ) : (
                <p>Hiç deneyim yok</p>
              )}
              {isOwnProfile && (
                <button
                  onClick={() => setEditingSection("experiences")}
                  className="mt-2 bg-blue-600 text-white px-4 py-2 rounded-md"
                >
                  Düzenle
                </button>
              )}
            </div>
            <div>
              <h2 className="text-xl font-bold">Referanslar</h2>
              {user?.resume?.references?.length ? (
                user.resume.references.map((ref) => (
                  <div key={ref.id} className="mb-2">
                    <p>
                      {ref.name || "Referans adı yok"} -{" "}
                      {ref.relationship || "Ilişki yok"}
                    </p>
                    <p>Contact: {ref.contact || "İletişim kanalı yok"}</p>
                  </div>
                ))
              ) : (
                <p>Hiç referans yok</p>
              )}
              {isOwnProfile && (
                <button
                  onClick={() => setEditingSection("references")}
                  className="mt-2 bg-blue-600 text-white px-4 py-2 rounded-md"
                >
                  Düzenle
                </button>
              )}
            </div>
            <div>
              <h2 className="text-xl font-bold">Özel Bölümler</h2>
              {user?.resume?.customSections?.length ? (
                user.resume.customSections.map((section) => (
                  <div key={section.id} className="mb-2">
                    <h3 className="text-lg font-semibold">
                      {section.title || "Bölüm başlığı yok"}
                    </h3>
                    {section.fields?.length ? (
                      section.fields.map((field) => (
                        <p key={field.id}>
                          {field.label || "Alan etiketi yok"}:{" "}
                          {field.value || "Alan değeri yok"}
                        </p>
                      ))
                    ) : (
                      <p>Hiç alan yok</p>
                    )}
                  </div>
                ))
              ) : (
                <p>Hiç bölüm yok</p>
              )}
              {isOwnProfile && (
                <button
                  onClick={() => setEditingSection("customSections")}
                  className="mt-2 bg-blue-600 text-white px-4 py-2 rounded-md"
                >
                  Düzenle
                </button>
              )}
            </div>
          </div>
        )}
        {isModalOpen && currentUser?.role === "employer" && (
          <JobSelectionModal
            jobs={currentUser?.jobs || []}
            onSelect={handleInvite}
            onClose={() => setIsModalOpen(false)}
          />
        )}
      </div>
    </FormProvider>
  );
};
