import {
  DEMO_ACTIVITY_LOGS,
  DEMO_ARTICLES,
  DEMO_CHILD_MEASUREMENTS,
  DEMO_CHILDREN,
  DEMO_IMMUNIZATIONS,
  DEMO_PREGNANCY_CHECKUPS,
  DEMO_PREGNANT_MOTHERS,
  DEMO_PROFILES,
  DEMO_SCHEDULES,
  DEMO_SETTINGS,
} from "@/lib/demo-data";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type {
  ActivityLog,
  Child,
  ChildMeasurement,
  HealthArticle,
  Immunization,
  PosyanduSchedule,
  PosyanduSettings,
  PregnancyCheckup,
  PregnantMother,
  Profile,
} from "@/types/database";

const DEMO_STORAGE_KEY = "smart_posyandu_demo_db_v1";

interface DemoDb {
  profiles: Profile[];
  children: Child[];
  child_measurements: ChildMeasurement[];
  pregnant_mothers: PregnantMother[];
  pregnancy_checkups: PregnancyCheckup[];
  immunizations: Immunization[];
  posyandu_schedules: PosyanduSchedule[];
  health_articles: HealthArticle[];
  activity_logs: ActivityLog[];
  posyandu_settings: PosyanduSettings;
}

function getInitialDemoDb(): DemoDb {
  return {
    profiles: [...DEMO_PROFILES],
    children: [...DEMO_CHILDREN],
    child_measurements: [...DEMO_CHILD_MEASUREMENTS],
    pregnant_mothers: [...DEMO_PREGNANT_MOTHERS],
    pregnancy_checkups: [...DEMO_PREGNANCY_CHECKUPS],
    immunizations: [...DEMO_IMMUNIZATIONS],
    posyandu_schedules: [...DEMO_SCHEDULES],
    health_articles: [...DEMO_ARTICLES],
    activity_logs: [...DEMO_ACTIVITY_LOGS],
    posyandu_settings: { ...DEMO_SETTINGS },
  };
}

function readDemoDb(): DemoDb {
  if (typeof window === "undefined") return getInitialDemoDb();
  try {
    const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) {
      const initial = getInitialDemoDb();
      window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw) as DemoDb;
  } catch {
    return getInitialDemoDb();
  }
}

function writeDemoDb(db: DemoDb) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetDemoDb() {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(getInitialDemoDb()));
}

function makeId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

async function logActivity(userId: string | null, activity: string, category = "umum") {
  const supabase = createClient();
  if (supabase && isSupabaseConfigured()) {
    await supabase.from("activity_logs").insert({ user_id: userId, activity, category });
    return;
  }
  const db = readDemoDb();
  db.activity_logs.unshift({
    id: makeId(),
    user_id: userId,
    activity,
    category,
    created_at: new Date().toISOString(),
  });
  db.activity_logs = db.activity_logs.slice(0, 50);
  writeDemoDb(db);
}

export const dataService = {
  // ---------------- PROFILES & SETTINGS ----------------
  async getProfiles(): Promise<Profile[]> {
    const supabase = createClient();
    if (supabase && isSupabaseConfigured()) {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Profile[];
    }
    return readDemoDb().profiles;
  },

  async updateProfile(id: string, updates: Partial<Profile>): Promise<Profile> {
    const supabase = createClient();
    if (supabase && isSupabaseConfigured()) {
      const { data, error } = await supabase
        .from("profiles")
        .update(updates)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data as Profile;
    }
    const db = readDemoDb();
    const idx = db.profiles.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error("Profil tidak ditemukan.");
    db.profiles[idx] = { ...db.profiles[idx], ...updates, updated_at: new Date().toISOString() };
    writeDemoDb(db);
    return db.profiles[idx];
  },

  async getPosyanduSettings(): Promise<PosyanduSettings> {
    const supabase = createClient();
    if (supabase && isSupabaseConfigured()) {
      const { data, error } = await supabase
        .from("posyandu_settings")
        .select("*")
        .eq("id", 1)
        .single();
      if (error) return DEMO_SETTINGS;
      return data as PosyanduSettings;
    }
    return readDemoDb().posyandu_settings;
  },

  async updatePosyanduSettings(
    updates: Partial<PosyanduSettings>,
    userId: string | null
  ): Promise<PosyanduSettings> {
    const supabase = createClient();
    if (supabase && isSupabaseConfigured()) {
      const { data, error } = await supabase
        .from("posyandu_settings")
        .update(updates)
        .eq("id", 1)
        .select()
        .single();
      if (error) throw error;
      await logActivity(userId, "Memperbarui pengaturan identitas Posyandu", "pengaturan");
      return data as PosyanduSettings;
    }
    const db = readDemoDb();
    db.posyandu_settings = {
      ...db.posyandu_settings,
      ...updates,
      updated_at: new Date().toISOString(),
    };
    writeDemoDb(db);
    await logActivity(userId, "Memperbarui pengaturan identitas Posyandu", "pengaturan");
    return db.posyandu_settings;
  },

  // ---------------- CHILDREN (BALITA) ----------------
  async getChildren(currentUser?: Profile | null): Promise<Child[]> {
    const supabase = createClient();
    if (supabase && isSupabaseConfigured()) {
      const { data, error } = await supabase
        .from("children")
        .select("*")
        .order("full_name", { ascending: true });
      if (error) throw error;
      return (data ?? []) as Child[];
    }
    const list = readDemoDb().children;
    if (currentUser?.role === "orang_tua") {
      return list.filter((c) => c.parent_user_id === currentUser.id);
    }
    return [...list].sort((a, b) => a.full_name.localeCompare(b.full_name));
  },

  async getChildById(id: string): Promise<Child | null> {
    const supabase = createClient();
    if (supabase && isSupabaseConfigured()) {
      const { data, error } = await supabase
        .from("children")
        .select("*")
        .eq("id", id)
        .single();
      if (error) return null;
      return data as Child;
    }
    return readDemoDb().children.find((c) => c.id === id) ?? null;
  },

  async uploadChildPhoto(file: File, childRegNo: string): Promise<string> {
    const supabase = createClient();
    if (supabase && isSupabaseConfigured()) {
      const ext = file.name.split(".").pop() || "jpg";
      const filePath = `${childRegNo}-${Date.now()}.${ext}`;
      const { error } = await supabase.storage
        .from("child-photos")
        .upload(filePath, file, { upsert: true });
      if (error) throw error;
      const { data: signedData } = await supabase.storage
        .from("child-photos")
        .createSignedUrl(filePath, 60 * 60 * 24 * 365);
      return signedData?.signedUrl ?? filePath;
    }
    // Demo fallback: convert to compressed data URL
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("Gagal membaca file foto."));
      reader.readAsDataURL(file);
    });
  },

  async createChild(
    payload: Omit<Child, "id" | "created_at" | "updated_at">,
    userId: string | null
  ): Promise<Child> {
    const supabase = createClient();
    if (supabase && isSupabaseConfigured()) {
      const { data, error } = await supabase
        .from("children")
        .insert(payload)
        .select()
        .single();
      if (error) throw error;
      await logActivity(userId, `Menambahkan data balita: ${payload.full_name}`, "balita");
      return data as Child;
    }
    const db = readDemoDb();
    const newItem: Child = {
      ...payload,
      id: makeId(),
      created_at: new Date().toISOString(),
    };
    db.children.unshift(newItem);
    writeDemoDb(db);
    await logActivity(userId, `Menambahkan data balita: ${payload.full_name}`, "balita");
    return newItem;
  },

  async updateChild(
    id: string,
    updates: Partial<Child>,
    userId: string | null
  ): Promise<Child> {
    const supabase = createClient();
    if (supabase && isSupabaseConfigured()) {
      const { data, error } = await supabase
        .from("children")
        .update(updates)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      await logActivity(
        userId,
        `Memperbarui data balita: ${updates.full_name ?? id}`,
        "balita"
      );
      return data as Child;
    }
    const db = readDemoDb();
    const idx = db.children.findIndex((c) => c.id === id);
    if (idx === -1) throw new Error("Data balita tidak ditemukan.");
    db.children[idx] = { ...db.children[idx], ...updates, updated_at: new Date().toISOString() };
    writeDemoDb(db);
    await logActivity(
      userId,
      `Memperbarui data balita: ${db.children[idx].full_name}`,
      "balita"
    );
    return db.children[idx];
  },

  async deleteChild(id: string, userId: string | null, childName?: string): Promise<void> {
    const supabase = createClient();
    if (supabase && isSupabaseConfigured()) {
      const { error } = await supabase.from("children").delete().eq("id", id);
      if (error) throw error;
      await logActivity(userId, `Menghapus data balita: ${childName ?? id}`, "balita");
      return;
    }
    const db = readDemoDb();
    const target = db.children.find((c) => c.id === id);
    db.children = db.children.filter((c) => c.id !== id);
    db.child_measurements = db.child_measurements.filter((m) => m.child_id !== id);
    db.immunizations = db.immunizations.filter((i) => i.child_id !== id);
    writeDemoDb(db);
    await logActivity(
      userId,
      `Menghapus data balita: ${target?.full_name ?? childName ?? id}`,
      "balita"
    );
  },

  // ---------------- CHILD MEASUREMENTS ----------------
  async getMeasurements(
    childId?: string,
    currentUser?: Profile | null
  ): Promise<ChildMeasurement[]> {
    const supabase = createClient();
    if (supabase && isSupabaseConfigured()) {
      let query = supabase
        .from("child_measurements")
        .select("*, child:children(id, full_name, gender, birth_date, registration_number)")
        .order("examination_date", { ascending: false });
      if (childId) query = query.eq("child_id", childId);
      const { data, error } = await query;
      if (error) throw error;
      return (data ?? []) as ChildMeasurement[];
    }
    const db = readDemoDb();
    const allowedChildIds =
      currentUser?.role === "orang_tua"
        ? new Set(
            db.children
              .filter((c) => c.parent_user_id === currentUser.id)
              .map((c) => c.id)
          )
        : null;

    return db.child_measurements
      .filter((m) => {
        if (childId && m.child_id !== childId) return false;
        if (allowedChildIds && !allowedChildIds.has(m.child_id)) return false;
        return true;
      })
      .map((m) => {
        const child = db.children.find((c) => c.id === m.child_id);
        return {
          ...m,
          child: child
            ? {
                id: child.id,
                full_name: child.full_name,
                gender: child.gender,
                birth_date: child.birth_date,
                registration_number: child.registration_number,
              }
            : undefined,
        };
      })
      .sort((a, b) => b.examination_date.localeCompare(a.examination_date));
  },

  async createMeasurement(
    payload: Omit<ChildMeasurement, "id" | "created_at" | "child">,
    userId: string | null,
    childName?: string
  ): Promise<ChildMeasurement> {
    const supabase = createClient();
    if (supabase && isSupabaseConfigured()) {
      const { data, error } = await supabase
        .from("child_measurements")
        .insert(payload)
        .select("*, child:children(id, full_name, gender, birth_date, registration_number)")
        .single();
      if (error) throw error;
      await logActivity(
        userId,
        `Mencatat pemeriksaan balita ${childName ?? ""}: BB ${payload.weight} kg, TB ${payload.height} cm`,
        "pemeriksaan"
      );
      return data as ChildMeasurement;
    }
    const db = readDemoDb();
    const item: ChildMeasurement = {
      ...payload,
      id: makeId(),
      created_at: new Date().toISOString(),
    };
    db.child_measurements.unshift(item);
    writeDemoDb(db);
    const child = db.children.find((c) => c.id === payload.child_id);
    await logActivity(
      userId,
      `Mencatat pemeriksaan balita ${child?.full_name ?? childName ?? ""}: BB ${payload.weight} kg, TB ${payload.height} cm`,
      "pemeriksaan"
    );
    return item;
  },

  async deleteMeasurement(id: string, userId: string | null): Promise<void> {
    const supabase = createClient();
    if (supabase && isSupabaseConfigured()) {
      const { error } = await supabase.from("child_measurements").delete().eq("id", id);
      if (error) throw error;
      await logActivity(userId, "Menghapus catatan pemeriksaan balita", "pemeriksaan");
      return;
    }
    const db = readDemoDb();
    db.child_measurements = db.child_measurements.filter((m) => m.id !== id);
    writeDemoDb(db);
    await logActivity(userId, "Menghapus catatan pemeriksaan balita", "pemeriksaan");
  },

  // ---------------- PREGNANT MOTHERS ----------------
  async getPregnantMothers(): Promise<PregnantMother[]> {
    const supabase = createClient();
    if (supabase && isSupabaseConfigured()) {
      const { data, error } = await supabase
        .from("pregnant_mothers")
        .select("*")
        .order("full_name", { ascending: true });
      if (error) throw error;
      return (data ?? []) as PregnantMother[];
    }
    return [...readDemoDb().pregnant_mothers].sort((a, b) =>
      a.full_name.localeCompare(b.full_name)
    );
  },

  async createPregnantMother(
    payload: Omit<PregnantMother, "id" | "created_at" | "updated_at">,
    userId: string | null
  ): Promise<PregnantMother> {
    const supabase = createClient();
    if (supabase && isSupabaseConfigured()) {
      const { data, error } = await supabase
        .from("pregnant_mothers")
        .insert(payload)
        .select()
        .single();
      if (error) throw error;
      await logActivity(userId, `Menambahkan data ibu hamil: ${payload.full_name}`, "ibu_hamil");
      return data as PregnantMother;
    }
    const db = readDemoDb();
    const item: PregnantMother = {
      ...payload,
      id: makeId(),
      created_at: new Date().toISOString(),
    };
    db.pregnant_mothers.unshift(item);
    writeDemoDb(db);
    await logActivity(userId, `Menambahkan data ibu hamil: ${payload.full_name}`, "ibu_hamil");
    return item;
  },

  async updatePregnantMother(
    id: string,
    updates: Partial<PregnantMother>,
    userId: string | null
  ): Promise<PregnantMother> {
    const supabase = createClient();
    if (supabase && isSupabaseConfigured()) {
      const { data, error } = await supabase
        .from("pregnant_mothers")
        .update(updates)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      await logActivity(
        userId,
        `Memperbarui data ibu hamil: ${updates.full_name ?? id}`,
        "ibu_hamil"
      );
      return data as PregnantMother;
    }
    const db = readDemoDb();
    const idx = db.pregnant_mothers.findIndex((m) => m.id === id);
    if (idx === -1) throw new Error("Data ibu hamil tidak ditemukan.");
    db.pregnant_mothers[idx] = {
      ...db.pregnant_mothers[idx],
      ...updates,
      updated_at: new Date().toISOString(),
    };
    writeDemoDb(db);
    await logActivity(
      userId,
      `Memperbarui data ibu hamil: ${db.pregnant_mothers[idx].full_name}`,
      "ibu_hamil"
    );
    return db.pregnant_mothers[idx];
  },

  async deletePregnantMother(id: string, userId: string | null, name?: string): Promise<void> {
    const supabase = createClient();
    if (supabase && isSupabaseConfigured()) {
      const { error } = await supabase.from("pregnant_mothers").delete().eq("id", id);
      if (error) throw error;
      await logActivity(userId, `Menghapus data ibu hamil: ${name ?? id}`, "ibu_hamil");
      return;
    }
    const db = readDemoDb();
    const target = db.pregnant_mothers.find((m) => m.id === id);
    db.pregnant_mothers = db.pregnant_mothers.filter((m) => m.id !== id);
    db.pregnancy_checkups = db.pregnancy_checkups.filter((c) => c.mother_id !== id);
    writeDemoDb(db);
    await logActivity(
      userId,
      `Menghapus data ibu hamil: ${target?.full_name ?? name ?? id}`,
      "ibu_hamil"
    );
  },

  // ---------------- PREGNANCY CHECKUPS ----------------
  async getPregnancyCheckups(motherId?: string): Promise<PregnancyCheckup[]> {
    const supabase = createClient();
    if (supabase && isSupabaseConfigured()) {
      let query = supabase
        .from("pregnancy_checkups")
        .select("*, mother:pregnant_mothers(id, full_name, pregnancy_status)")
        .order("examination_date", { ascending: false });
      if (motherId) query = query.eq("mother_id", motherId);
      const { data, error } = await query;
      if (error) throw error;
      return (data ?? []) as PregnancyCheckup[];
    }
    const db = readDemoDb();
    return db.pregnancy_checkups
      .filter((c) => (!motherId ? true : c.mother_id === motherId))
      .map((c) => {
        const mother = db.pregnant_mothers.find((m) => m.id === c.mother_id);
        return {
          ...c,
          mother: mother
            ? {
                id: mother.id,
                full_name: mother.full_name,
                pregnancy_status: mother.pregnancy_status,
              }
            : undefined,
        };
      })
      .sort((a, b) => b.examination_date.localeCompare(a.examination_date));
  },

  async createPregnancyCheckup(
    payload: Omit<PregnancyCheckup, "id" | "created_at" | "mother">,
    userId: string | null,
    motherName?: string
  ): Promise<PregnancyCheckup> {
    const supabase = createClient();
    if (supabase && isSupabaseConfigured()) {
      const { data, error } = await supabase
        .from("pregnancy_checkups")
        .insert(payload)
        .select("*, mother:pregnant_mothers(id, full_name, pregnancy_status)")
        .single();
      if (error) throw error;
      await logActivity(
        userId,
        `Mencatat pemeriksaan ibu hamil ${motherName ?? ""}: TD ${payload.blood_pressure}, BB ${payload.weight} kg`,
        "ibu_hamil"
      );
      return data as PregnancyCheckup;
    }
    const db = readDemoDb();
    const item: PregnancyCheckup = {
      ...payload,
      id: makeId(),
      created_at: new Date().toISOString(),
    };
    db.pregnancy_checkups.unshift(item);
    writeDemoDb(db);
    const mother = db.pregnant_mothers.find((m) => m.id === payload.mother_id);
    await logActivity(
      userId,
      `Mencatat pemeriksaan ibu hamil ${mother?.full_name ?? motherName ?? ""}: TD ${payload.blood_pressure}`,
      "ibu_hamil"
    );
    return item;
  },

  async deletePregnancyCheckup(id: string, userId: string | null): Promise<void> {
    const supabase = createClient();
    if (supabase && isSupabaseConfigured()) {
      const { error } = await supabase.from("pregnancy_checkups").delete().eq("id", id);
      if (error) throw error;
      await logActivity(userId, "Menghapus riwayat pemeriksaan ibu hamil", "ibu_hamil");
      return;
    }
    const db = readDemoDb();
    db.pregnancy_checkups = db.pregnancy_checkups.filter((c) => c.id !== id);
    writeDemoDb(db);
    await logActivity(userId, "Menghapus riwayat pemeriksaan ibu hamil", "ibu_hamil");
  },

  // ---------------- IMMUNIZATIONS ----------------
  async getImmunizations(
    childId?: string,
    currentUser?: Profile | null
  ): Promise<Immunization[]> {
    const supabase = createClient();
    if (supabase && isSupabaseConfigured()) {
      let query = supabase
        .from("immunizations")
        .select("*, child:children(id, full_name, birth_date, registration_number)")
        .order("created_at", { ascending: false });
      if (childId) query = query.eq("child_id", childId);
      const { data, error } = await query;
      if (error) throw error;
      return (data ?? []) as Immunization[];
    }
    const db = readDemoDb();
    const allowedChildIds =
      currentUser?.role === "orang_tua"
        ? new Set(
            db.children
              .filter((c) => c.parent_user_id === currentUser.id)
              .map((c) => c.id)
          )
        : null;

    return db.immunizations
      .filter((i) => {
        if (childId && i.child_id !== childId) return false;
        if (allowedChildIds && !allowedChildIds.has(i.child_id)) return false;
        return true;
      })
      .map((i) => {
        const child = db.children.find((c) => c.id === i.child_id);
        return {
          ...i,
          child: child
            ? {
                id: child.id,
                full_name: child.full_name,
                birth_date: child.birth_date,
                registration_number: child.registration_number,
              }
            : undefined,
        };
      })
      .sort((a, b) => {
        const da = a.administration_date || a.next_schedule || a.created_at;
        const dbDate = b.administration_date || b.next_schedule || b.created_at;
        return dbDate.localeCompare(da);
      });
  },

  async createImmunization(
    payload: Omit<Immunization, "id" | "created_at" | "child">,
    userId: string | null,
    childName?: string
  ): Promise<Immunization> {
    const supabase = createClient();
    if (supabase && isSupabaseConfigured()) {
      const { data, error } = await supabase
        .from("immunizations")
        .insert(payload)
        .select("*, child:children(id, full_name, birth_date, registration_number)")
        .single();
      if (error) throw error;
      await logActivity(
        userId,
        `Mencatat imunisasi ${payload.vaccine_name} untuk ${childName ?? "balita"}`,
        "imunisasi"
      );
      return data as Immunization;
    }
    const db = readDemoDb();
    const item: Immunization = {
      ...payload,
      id: makeId(),
      created_at: new Date().toISOString(),
    };
    db.immunizations.unshift(item);
    writeDemoDb(db);
    const child = db.children.find((c) => c.id === payload.child_id);
    await logActivity(
      userId,
      `Mencatat imunisasi ${payload.vaccine_name} untuk ${child?.full_name ?? childName ?? "balita"}`,
      "imunisasi"
    );
    return item;
  },

  async updateImmunization(
    id: string,
    updates: Partial<Immunization>,
    userId: string | null
  ): Promise<Immunization> {
    const supabase = createClient();
    if (supabase && isSupabaseConfigured()) {
      const { data, error } = await supabase
        .from("immunizations")
        .update(updates)
        .eq("id", id)
        .select("*, child:children(id, full_name, birth_date, registration_number)")
        .single();
      if (error) throw error;
      await logActivity(userId, "Memperbarui status imunisasi balita", "imunisasi");
      return data as Immunization;
    }
    const db = readDemoDb();
    const idx = db.immunizations.findIndex((i) => i.id === id);
    if (idx === -1) throw new Error("Data imunisasi tidak ditemukan.");
    db.immunizations[idx] = { ...db.immunizations[idx], ...updates };
    writeDemoDb(db);
    await logActivity(userId, "Memperbarui status imunisasi balita", "imunisasi");
    return db.immunizations[idx];
  },

  async deleteImmunization(id: string, userId: string | null): Promise<void> {
    const supabase = createClient();
    if (supabase && isSupabaseConfigured()) {
      const { error } = await supabase.from("immunizations").delete().eq("id", id);
      if (error) throw error;
      await logActivity(userId, "Menghapus catatan imunisasi balita", "imunisasi");
      return;
    }
    const db = readDemoDb();
    db.immunizations = db.immunizations.filter((i) => i.id !== id);
    writeDemoDb(db);
    await logActivity(userId, "Menghapus catatan imunisasi balita", "imunisasi");
  },

  // ---------------- SCHEDULES ----------------
  async getSchedules(): Promise<PosyanduSchedule[]> {
    const supabase = createClient();
    if (supabase && isSupabaseConfigured()) {
      const { data, error } = await supabase
        .from("posyandu_schedules")
        .select("*")
        .order("event_date", { ascending: true });
      if (error) throw error;
      return (data ?? []) as PosyanduSchedule[];
    }
    return [...readDemoDb().posyandu_schedules].sort((a, b) =>
      a.event_date.localeCompare(b.event_date)
    );
  },

  async createSchedule(
    payload: Omit<PosyanduSchedule, "id" | "created_at">,
    userId: string | null
  ): Promise<PosyanduSchedule> {
    const supabase = createClient();
    if (supabase && isSupabaseConfigured()) {
      const { data, error } = await supabase
        .from("posyandu_schedules")
        .insert(payload)
        .select()
        .single();
      if (error) throw error;
      await logActivity(userId, `Menambahkan jadwal Posyandu: ${payload.title}`, "jadwal");
      return data as PosyanduSchedule;
    }
    const db = readDemoDb();
    const item: PosyanduSchedule = {
      ...payload,
      id: makeId(),
      created_at: new Date().toISOString(),
    };
    db.posyandu_schedules.push(item);
    writeDemoDb(db);
    await logActivity(userId, `Menambahkan jadwal Posyandu: ${payload.title}`, "jadwal");
    return item;
  },

  async updateSchedule(
    id: string,
    updates: Partial<PosyanduSchedule>,
    userId: string | null
  ): Promise<PosyanduSchedule> {
    const supabase = createClient();
    if (supabase && isSupabaseConfigured()) {
      const { data, error } = await supabase
        .from("posyandu_schedules")
        .update(updates)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      await logActivity(userId, `Memperbarui jadwal Posyandu: ${updates.title ?? id}`, "jadwal");
      return data as PosyanduSchedule;
    }
    const db = readDemoDb();
    const idx = db.posyandu_schedules.findIndex((s) => s.id === id);
    if (idx === -1) throw new Error("Jadwal tidak ditemukan.");
    db.posyandu_schedules[idx] = { ...db.posyandu_schedules[idx], ...updates };
    writeDemoDb(db);
    await logActivity(
      userId,
      `Memperbarui jadwal Posyandu: ${db.posyandu_schedules[idx].title}`,
      "jadwal"
    );
    return db.posyandu_schedules[idx];
  },

  async deleteSchedule(id: string, userId: string | null, title?: string): Promise<void> {
    const supabase = createClient();
    if (supabase && isSupabaseConfigured()) {
      const { error } = await supabase.from("posyandu_schedules").delete().eq("id", id);
      if (error) throw error;
      await logActivity(userId, `Menghapus jadwal Posyandu: ${title ?? id}`, "jadwal");
      return;
    }
    const db = readDemoDb();
    const target = db.posyandu_schedules.find((s) => s.id === id);
    db.posyandu_schedules = db.posyandu_schedules.filter((s) => s.id !== id);
    writeDemoDb(db);
    await logActivity(
      userId,
      `Menghapus jadwal Posyandu: ${target?.title ?? title ?? id}`,
      "jadwal"
    );
  },

  // ---------------- HEALTH ARTICLES ----------------
  async getArticles(): Promise<HealthArticle[]> {
    const supabase = createClient();
    if (supabase && isSupabaseConfigured()) {
      const { data, error } = await supabase
        .from("health_articles")
        .select("*")
        .order("published_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as HealthArticle[];
    }
    return [...readDemoDb().health_articles].sort((a, b) =>
      b.published_at.localeCompare(a.published_at)
    );
  },

  async uploadArticleImage(file: File): Promise<string> {
    const supabase = createClient();
    if (supabase && isSupabaseConfigured()) {
      const ext = file.name.split(".").pop() || "jpg";
      const filePath = `article-${Date.now()}.${ext}`;
      const { error } = await supabase.storage
        .from("article-images")
        .upload(filePath, file, { upsert: true });
      if (error) throw error;
      const { data } = supabase.storage.from("article-images").getPublicUrl(filePath);
      return data.publicUrl;
    }
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
      reader.readAsDataURL(file);
    });
  },

  async createArticle(
    payload: Omit<HealthArticle, "id" | "created_at">,
    userId: string | null
  ): Promise<HealthArticle> {
    const supabase = createClient();
    if (supabase && isSupabaseConfigured()) {
      const { data, error } = await supabase
        .from("health_articles")
        .insert(payload)
        .select()
        .single();
      if (error) throw error;
      await logActivity(userId, `Menerbitkan artikel edukasi: ${payload.title}`, "edukasi");
      return data as HealthArticle;
    }
    const db = readDemoDb();
    const item: HealthArticle = {
      ...payload,
      id: makeId(),
      created_at: new Date().toISOString(),
    };
    db.health_articles.unshift(item);
    writeDemoDb(db);
    await logActivity(userId, `Menerbitkan artikel edukasi: ${payload.title}`, "edukasi");
    return item;
  },

  async updateArticle(
    id: string,
    updates: Partial<HealthArticle>,
    userId: string | null
  ): Promise<HealthArticle> {
    const supabase = createClient();
    if (supabase && isSupabaseConfigured()) {
      const { data, error } = await supabase
        .from("health_articles")
        .update(updates)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      await logActivity(userId, `Memperbarui artikel edukasi: ${updates.title ?? id}`, "edukasi");
      return data as HealthArticle;
    }
    const db = readDemoDb();
    const idx = db.health_articles.findIndex((a) => a.id === id);
    if (idx === -1) throw new Error("Artikel tidak ditemukan.");
    db.health_articles[idx] = { ...db.health_articles[idx], ...updates };
    writeDemoDb(db);
    await logActivity(
      userId,
      `Memperbarui artikel edukasi: ${db.health_articles[idx].title}`,
      "edukasi"
    );
    return db.health_articles[idx];
  },

  async deleteArticle(id: string, userId: string | null, title?: string): Promise<void> {
    const supabase = createClient();
    if (supabase && isSupabaseConfigured()) {
      const { error } = await supabase.from("health_articles").delete().eq("id", id);
      if (error) throw error;
      await logActivity(userId, `Menghapus artikel edukasi: ${title ?? id}`, "edukasi");
      return;
    }
    const db = readDemoDb();
    const target = db.health_articles.find((a) => a.id === id);
    db.health_articles = db.health_articles.filter((a) => a.id !== id);
    writeDemoDb(db);
    await logActivity(
      userId,
      `Menghapus artikel edukasi: ${target?.title ?? title ?? id}`,
      "edukasi"
    );
  },

  // ---------------- ACTIVITY LOGS ----------------
  async getActivityLogs(limit = 10): Promise<ActivityLog[]> {
    const supabase = createClient();
    if (supabase && isSupabaseConfigured()) {
      const { data, error } = await supabase
        .from("activity_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(limit);
      if (error) throw error;
      return (data ?? []) as ActivityLog[];
    }
    return readDemoDb().activity_logs.slice(0, limit);
  },
};
