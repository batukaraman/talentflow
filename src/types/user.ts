export interface Education {
  id: string;
  school?: string;
  degree?: string;
  fieldOfStudy?: string;
  startDate?: string;
  endDate?: string;
}

export interface Language {
  id: string;
  name?: string;
  proficiency?: "beginner" | "intermediate" | "advanced" | "native";
}

export interface Skill {
  id: string;
  name?: string;
}

export interface Experience {
  id: string;
  company?: string;
  position?: string;
  startDate?: string;
  endDate?: string;
  description?: string;
}

export interface Reference {
  id: string;
  name?: string;
  relationship?: string;
  contact?: string;
}

export interface CustomSection {
  id: string;
  title?: string;
  fields?: Array<{
    id: string;
    label?: string;
    value?: string;
  }>;
}

export interface Resume {
  education?: Education[];
  languages?: Language[];
  skills?: Skill[];
  experiences?: Experience[];
  references?: Reference[];
  customSections?: CustomSection[];
}

export interface Company {
  name: string;
  industry: string;
  size: string;
  website?: string;
  description?: string;
  address?: string;
}

export interface Job {
  uid: string;
  title: string;
  position: string;
  skills: Skill[];
  description: string;
}

export interface Application {
  uid: string;
  job: string;
  user: string;
  status: "pending" | "accepted" | "rejected" | "cancelled";
}

export interface Invitation {
  uid: string;
  job: string;
  user: string;
  status: "pending" | "accepted" | "rejected" | "cancelled";
}

export interface User {
  uid: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role: "candidate" | "employer" | "undetermined";
  avatarUrl?: string;
  resume?: Resume;
  company?: Company;
  jobs?: Job[];
}
