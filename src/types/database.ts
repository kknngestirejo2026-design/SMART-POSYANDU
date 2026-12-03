export type UserRole = "admin" | "kader" | "orang_tua";

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  phone: string | null;
  avatar_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
}

export type Gender = "L" | "P";

export interface Child {
  id: string;
  registration_number: string;
  nik: string | null;
  full_name: string;
  birth_place: string;
  birth_date: string;
  gender: Gender;
  mother_name: string;
  father_name: string | null;
  address: string;
  parent_phone: string | null;
  parent_user_id: string | null;
  registration_date: string;
  is_active: boolean;
  photo_url: string | null;
  is_demo?: boolean;
  created_at: string;
  updated_at?: string;
}

export interface ChildMeasurement {
  id: string;
  child_id: string;
  examination_date: string;
  weight: number;
  height: number;
  head_circumference: number | null;
  arm_circumference: number | null;
  immunization_status: string | null;
  vitamin_a: string;
  pmt: string;
  notes: string | null;
  recorded_by: string | null;
  is_demo?: boolean;
  created_at: string;
  child?: Pick<Child, "id" | "full_name" | "gender" | "birth_date" | "registration_number">;
}

export type PregnancyStatus = "aktif" | "risiko_tinggi" | "melahirkan" | "selesai";

export interface PregnantMother {
  id: string;
  nik: string | null;
  full_name: string;
  birth_date: string;
  address: string;
  phone: string | null;
  user_id: string | null;
  hpht: string;
  estimated_delivery_date: string;
  pregnancy_status: PregnancyStatus;
  is_demo?: boolean;
  created_at: string;
  updated_at?: string;
}

export interface PregnancyCheckup {
  id: string;
  mother_id: string;
  examination_date: string;
  gestational_age: number;
  blood_pressure: string;
  weight: number;
  next_checkup_date: string | null;
  notes: string | null;
  recorded_by: string | null;
  is_demo?: boolean;
  created_at: string;
  mother?: Pick<PregnantMother, "id" | "full_name" | "pregnancy_status">;
}

export type ImmunizationStatus = "selesai" | "terjadwal" | "tertunda";

export interface Immunization {
  id: string;
  child_id: string;
  vaccine_name: string;
  administration_date: string | null;
  next_schedule: string | null;
  status: ImmunizationStatus;
  notes: string | null;
  recorded_by: string | null;
  is_demo?: boolean;
  created_at: string;
  child?: Pick<Child, "id" | "full_name" | "birth_date" | "registration_number">;
}

export type ScheduleStatus = "terjadwal" | "berlangsung" | "selesai" | "dibatalkan";

export interface PosyanduSchedule {
  id: string;
  title: string;
  description: string | null;
  event_date: string;
  event_time: string;
  location: string;
  officer_name: string | null;
  status: ScheduleStatus;
  created_by: string | null;
  is_demo?: boolean;
  created_at: string;
}

export type ArticleCategory =
  | "Gizi Balita"
  | "ASI Eksklusif"
  | "MPASI"
  | "Imunisasi"
  | "Pencegahan Stunting"
  | "Kesehatan Ibu Hamil"
  | "Pola Hidup Bersih dan Sehat"
  | "Perkembangan Anak";

export interface HealthArticle {
  id: string;
  title: string;
  category: ArticleCategory;
  summary: string | null;
  content: string;
  image_url: string | null;
  author_id: string | null;
  published_at: string;
  is_published: boolean;
  is_demo?: boolean;
  created_at: string;
}

export interface ActivityLog {
  id: string;
  user_id: string | null;
  activity: string;
  category: string;
  created_at: string;
}

export interface PosyanduSettings {
  id: number;
  posyandu_name: string;
  kelurahan: string;
  kapanewon: string;
  kabupaten: string;
  province: string;
  address: string;
  contact_phone: string | null;
  head_kader_name: string | null;
  updated_at?: string;
}
