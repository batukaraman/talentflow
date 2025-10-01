export interface Resume {
  education?: Education[];
  languages?: Language[];
  skills?: string[];
  experiences?: Experience[];
  references?: Reference[];
  customSections?: CustomSection[];
}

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
  contact?: string;
  relationship?: string;
}

export interface CustomSection {
  id: string;
  title?: string;
  fields?: CustomField[];
}

export interface CustomField {
  id: string;
  label?: string;
  value?: string;
}

export interface Company {
  name?: string;
  industry?: string;
  size?: string;
  website?: string;
  description?: string;
  address?: string;
}
