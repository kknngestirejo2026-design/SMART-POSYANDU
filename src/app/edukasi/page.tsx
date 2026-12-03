"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Apple,
  Baby,
  BookOpen,
  Edit3,
  HeartPulse,
  Loader2,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Syringe,
  Trash2,
  Utensils,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/layout/app-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { dataService } from "@/lib/data-service";
import { formatDateId } from "@/lib/utils";
import type { ArticleCategory, HealthArticle } from "@/types/database";

const CATEGORIES: ArticleCategory[] = [
  "Gizi Balita",
  "ASI Eksklusif",
  "MPASI",
  "Imunisasi",
  "Pencegahan Stunting",
  "Kesehatan Ibu Hamil",
  "Pola Hidup Bersih dan Sehat",
  "Perkembangan Anak",
];

function CategoryIllustration({ category }: { category: ArticleCategory }) {
  const styles: Record<
    ArticleCategory,
    { bg: string; icon: React.ComponentType<{ className?: string }> }
  > = {
    "Gizi Balita": { bg: "from-emerald-500 to-teal-600", icon: Apple },
    "ASI Eksklusif": { bg: "from-sky-500 to-cyan-600", icon: Baby },
    MPASI: { bg: "from-amber-500 to-orange-500", icon: Utensils },
    Imunisasi: { bg: "from-indigo-500 to-sky-600", icon: Syringe },
    "Pencegahan Stunting": {
      bg: "from-emerald-600 to-sky-600",
      icon: ShieldCheck,
    },
    "Kesehatan Ibu Hamil": {
      bg: "from-rose-500 to-pink-600",
      icon: HeartPulse,
    },
    "Pola Hidup Bersih dan Sehat": {
      bg: "from-teal-500 to-emerald-600",
      icon: Sparkles,
    },
    "Perkembangan Anak": { bg: "from-cyan-500 to-blue-600", icon: BookOpen },
  };
  const cfg = styles[category] ?? styles["Gizi Balita"];
  const Icon = cfg.icon;

  return (
    <div
      className={`relative flex h-32 w-full items-center justify-center overflow-hidden bg-gradient-to-br ${cfg.bg} text-white`}
    >
      <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/15" />
      <div className="absolute -bottom-8 -left-6 h-24 w-24 rounded-full bg-white/10" />
      <div className="relative flex flex-col items-center gap-1.5">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-xs">
          <Icon className="h-6 w-6 text-white" />
        </div>
        <span className="text-[10px] font-bold uppercase tracking-wider text-white/90">
          {category}
        </span>
      </div>
    </div>
  );
}

export default function EdukasiKesehatanPage() {
  const { user, isStaff } = useAuth();
  const [articles, setArticles] = useState<HealthArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("all");

  // Reader modal
  const [reading, setReading] = useState<HealthArticle | null>(null);

  // Create/Edit modal
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<HealthArticle | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<ArticleCategory>("Gizi Balita");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<HealthArticle | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const list = await dataService.getArticles();
      setArticles(list);
    } catch {
      toast.error("Gagal memuat artikel edukasi.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreateModal = () => {
    setEditing(null);
    setTitle("");
    setCategory("Gizi Balita");
    setSummary("");
    setContent("");
    setImageFile(null);
    setFormOpen(true);
  };

  const openEditModal = (a: HealthArticle) => {
    setEditing(a);
    setTitle(a.title);
    setCategory(a.category);
    setSummary(a.summary ?? "");
    setContent(a.content);
    setImageFile(null);
    setFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      toast.error("Judul dan isi artikel wajib diisi.");
      return;
    }

    setSubmitting(true);
    try {
      let imageUrl = editing?.image_url ?? null;
      if (imageFile) {
        imageUrl = await dataService.uploadArticleImage(imageFile);
      }

      const payload = {
        title: title.trim(),
        category,
        summary: summary.trim() || content.trim().slice(0, 140),
        content: content.trim(),
        image_url: imageUrl,
        author_id: editing?.author_id ?? user?.id ?? null,
        published_at: editing?.published_at ?? new Date().toISOString(),
        is_published: true,
      };

      if (editing) {
        await dataService.updateArticle(editing.id, payload, user?.id ?? null);
        toast.success("Artikel edukasi berhasil diperbarui.");
      } else {
        await dataService.createArticle(payload, user?.id ?? null);
        toast.success("Artikel edukasi berhasil diterbitkan.");
      }
      setFormOpen(false);
      await loadData();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal menyimpan artikel."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await dataService.deleteArticle(
        deleteTarget.id,
        user?.id ?? null,
        deleteTarget.title
      );
      toast.success("Artikel edukasi berhasil dihapus.");
      setDeleteTarget(null);
      await loadData();
    } catch {
      toast.error("Gagal menghapus artikel.");
    } finally {
      setDeleting(false);
    }
  };

  const filtered = useMemo(() => {
    return articles.filter((a) => {
      const q = search.trim().toLowerCase();
      if (
        q &&
        !a.title.toLowerCase().includes(q) &&
        !a.content.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (catFilter !== "all" && a.category !== catFilter) return false;
      return true;
    });
  }, [articles, search, catFilter]);

  return (
    <AppShell
      title="Edukasi Kesehatan"
      subtitle="Artikel informasi gizi, tumbuh kembang balita, dan kesehatan ibu hamil"
    >
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                placeholder="Cari artikel kesehatan..."
                className="pl-10"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="sm:w-56"
            >
              <option value="all">Semua Kategori</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </div>
          {isStaff && (
            <Button size="sm" onClick={openCreateModal}>
              <Plus className="h-4 w-4" />
              Tulis Artikel
            </Button>
          )}
        </div>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-64 animate-pulse rounded-2xl bg-white" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="Artikel belum tersedia"
            description="Coba pilih kategori lain atau tambahkan artikel edukasi baru."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((a) => (
              <Card
                key={a.id}
                className="flex flex-col overflow-hidden hover:border-emerald-200 transition-all"
              >
                {a.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={a.image_url}
                    alt={a.title}
                    className="h-32 w-full object-cover"
                  />
                ) : (
                  <CategoryIllustration category={a.category} />
                )}

                <CardContent className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="default" className="text-[10px]">
                        {a.category}
                      </Badge>
                      <span className="text-[10px] text-slate-400">
                        {formatDateId(a.published_at)}
                      </span>
                    </div>
                    <h3 className="mt-2 line-clamp-2 text-sm font-bold text-slate-900">
                      {a.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-3 text-xs text-slate-600 leading-relaxed">
                      {a.summary || a.content}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setReading(a)}
                    >
                      Baca Artikel
                    </Button>
                    {isStaff && (
                      <div className="flex items-center gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => openEditModal(a)}
                        >
                          <Edit3 className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-red-600 hover:bg-red-50"
                          onClick={() => setDeleteTarget(a)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Article Reader Dialog */}
      <Dialog
        open={Boolean(reading)}
        onOpenChange={(open) => !open && setReading(null)}
      >
        <DialogContent className="max-w-xl">
          {reading && (
            <>
              <DialogHeader>
                <Badge variant="default" className="w-fit text-[10px]">
                  {reading.category}
                </Badge>
                <DialogTitle className="mt-1">{reading.title}</DialogTitle>
                <DialogDescription>
                  Dipublikasikan {formatDateId(reading.published_at)} • SMART POSYANDU Dukuh Gatak 2
                </DialogDescription>
              </DialogHeader>
              <div className="mt-3 space-y-3 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {reading.content}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Create/Edit Article Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit Artikel Edukasi" : "Tulis Artikel Edukasi"}
            </DialogTitle>
            <DialogDescription>
              Gunakan bahasa sederhana yang mudah dipahami masyarakat.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="mt-3 space-y-3">
            <div className="space-y-1">
              <Label htmlFor="art-title">Judul Artikel *</Label>
              <Input
                id="art-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="art-cat">Kategori *</Label>
              <Select
                id="art-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as ArticleCategory)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-1">
              <Label htmlFor="art-img">Gambar Ilustrasi (Opsional)</Label>
              <input
                id="art-img"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
                className="block text-xs text-slate-500 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-emerald-700"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="art-sum">Ringkasan Singkat</Label>
              <Input
                id="art-sum"
                placeholder="Ringkasan 1-2 kalimat..."
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="art-content">Isi Artikel *</Label>
              <Textarea
                id="art-content"
                className="min-h-[140px]"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setFormOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Menyimpan...
                  </>
                ) : (
                  "Simpan Artikel"
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Hapus Artikel Edukasi?"
        description={`Artikel "${deleteTarget?.title}" akan dihapus permanen.`}
        loading={deleting}
        onConfirm={handleDelete}
      />
    </AppShell>
  );
}
