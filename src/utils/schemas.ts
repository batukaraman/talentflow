import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Geçersiz e-posta adresi"),
  password: z.string().min(6, "Parola en az 6 karakter olmalı"),
});

export const registerSchema = z
  .object({
    email: z.string().email("Geçersiz e-posta adresi"),
    password: z.string().min(6, "Parola en az 6 karakter olmalı"),
    confirmPassword: z.string().min(6, "Parola en az 6 karakter olmalı"),
    role: z.enum(["candidate", "employer"]).optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Parolalar eşleşmiyor",
    path: ["confirmPassword"],
  });

export const resumeSchema = z.object({
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  education: z
    .array(
      z.object({
        id: z.string(),
        school: z.string().optional(),
        degree: z.string().optional(),
        fieldOfStudy: z.string().optional(),
        startDate: z.string().optional(),
        endDate: z.string().optional(),
      })
    )
    .optional(),
  languages: z
    .array(
      z.object({
        id: z.string(),
        name: z.string().optional(),
        proficiency: z
          .enum(["beginner", "intermediate", "advanced", "native"])
          .optional(),
      })
    )
    .optional(),
  skills: z
    .array(
      z.object({
        id: z.string(),
        name: z.string().optional(),
      })
    )
    .optional(),
  experiences: z
    .array(
      z.object({
        id: z.string(),
        company: z.string().optional(),
        position: z.string().optional(),
        startDate: z.string().optional(),
        endDate: z.string().optional(),
        description: z.string().optional(),
      })
    )
    .optional(),
  references: z
    .array(
      z.object({
        id: z.string(),
        name: z.string().optional(),
        relationship: z.string().optional(),
        contact: z.string().optional(),
      })
    )
    .optional(),
  customSections: z
    .array(
      z.object({
        id: z.string(),
        title: z.string().optional(),
        fields: z
          .array(
            z.object({
              id: z.string(),
              label: z.string().optional(),
              value: z.string().optional(),
            })
          )
          .optional(),
      })
    )
    .optional(),
});

export const companySchema = z.object({
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  name: z.string().min(1, "Şirket adı zorunludur"),
  industry: z.string().min(1, "Sektör zorunludur"),
  size: z.string().min(1, "Şirket büyüklüğü zorunludur"),
  website: z.string().optional(),
  description: z.string().optional(),
  address: z.string().optional(),
  jobs: z
    .array(
      z.object({
        uid: z.string().optional(), // Add optional uid field
        title: z.string().min(1, "Job title is required"),
        position: z.string().min(1, "Job position is required"),
        skills: z
          .array(
            z.object({
              id: z.string(),
              name: z.string().min(1, "Skill name is required").optional(),
            })
          )
          .min(1, "At least one skill is required"),
        description: z.string().min(1, "Job description is required"),
      })
    )
    .optional(),
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type ResumeFormData = z.infer<typeof resumeSchema>;
export type CompanyFormData = z.infer<typeof companySchema>;
