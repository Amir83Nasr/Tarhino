"use client";

import { Button } from "@tarhino/ui/primitives/button";
import { Input } from "@tarhino/ui/primitives/input";
import {
  ResponsiveDialog,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogFooter,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
} from "@tarhino/ui/primitives/responsive-dialog";
import { toast } from "@tarhino/ui/primitives/sonner";
import { Download, ShieldCheck, Trash2, Upload } from "lucide-react";
import { type ChangeEvent, useEffect, useRef, useState } from "react";

import { createEmptyData } from "./data";
import { exportBackup, parseBackup } from "./storage";
import type { AppData, Profile } from "./types";

interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  data: AppData;
  onProfileChange: (profile: Profile) => void;
  onReplace: (next: AppData) => void;
}

export function SettingsDialog({
  open,
  onOpenChange,
  data,
  onProfileChange,
  onReplace,
}: SettingsDialogProps) {
  const [profile, setProfile] = useState<Profile>(data.profile);
  const [pendingImport, setPendingImport] = useState<AppData | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setProfile(data.profile);
      setPendingImport(null);
      setConfirmReset(false);
    }
  }, [open, data.profile]);

  function handleOpenChange(next: boolean) {
    if (!next) {
      setPendingImport(null);
      setConfirmReset(false);
    }
    onOpenChange(next);
  }

  function handleSaveProfile() {
    onProfileChange({
      teacherName: profile.teacherName.trim(),
      className: profile.className.trim() || "کلاس سوم",
      schoolName: profile.schoolName.trim(),
    });
    toast.success("مشخصات کلاس ذخیره شد.");
  }

  function handleExport() {
    const blob = new Blob([exportBackup(data)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `tarhino-mom-teacher-backup-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    toast.success("فایل پشتیبان آماده شد.");
  }

  async function handleImportFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const imported = parseBackup(await file.text());
      setPendingImport(imported);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "خواندن فایل پشتیبان ناموفق بود.");
    }
  }

  function handleConfirmImport() {
    if (!pendingImport) return;
    onReplace(pendingImport);
    setPendingImport(null);
    toast.success("پشتیبان با موفقیت بازیابی شد.");
  }

  function handleConfirmReset() {
    onReplace(createEmptyData());
    setConfirmReset(false);
    toast.success("همه‌ی داده‌ها پاک شد.");
  }

  return (
    <ResponsiveDialog open={open} onOpenChange={handleOpenChange}>
      <ResponsiveDialogContent className="sm:max-w-lg">
        <ResponsiveDialogHeader>
          <ResponsiveDialogTitle>تنظیمات و پشتیبان‌گیری</ResponsiveDialogTitle>
          <ResponsiveDialogDescription>
            مشخصات کلاس و کارنامه را این‌جا تنظیم کن و از داده‌های محلی نسخه‌ی پشتیبان بگیر.
          </ResponsiveDialogDescription>
        </ResponsiveDialogHeader>

        <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto pe-1">
          <section className="flex flex-col gap-3" aria-labelledby="settings-profile-title">
            <h3 id="settings-profile-title" className="text-sm font-bold">
              مشخصات معلم و کلاس
            </h3>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="profile-teacher" className="text-muted-foreground text-xs">
                نام معلم
              </label>
              <Input
                id="profile-teacher"
                value={profile.teacherName}
                onChange={(event) =>
                  setProfile((current) => ({ ...current, teacherName: event.target.value }))
                }
                placeholder="مثلاً: خانم رضایی"
              />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="profile-class" className="text-muted-foreground text-xs">
                  نام کلاس
                </label>
                <Input
                  id="profile-class"
                  value={profile.className}
                  onChange={(event) =>
                    setProfile((current) => ({ ...current, className: event.target.value }))
                  }
                  placeholder="کلاس سوم"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="profile-school" className="text-muted-foreground text-xs">
                  نام مدرسه (اختیاری)
                </label>
                <Input
                  id="profile-school"
                  value={profile.schoolName}
                  onChange={(event) =>
                    setProfile((current) => ({ ...current, schoolName: event.target.value }))
                  }
                  placeholder="دبستان …"
                />
              </div>
            </div>
            <Button type="button" size="sm" className="self-start" onClick={handleSaveProfile}>
              ذخیره‌ی مشخصات
            </Button>
          </section>

          <section
            className="border-border flex flex-col gap-3 border-t pt-5"
            aria-labelledby="settings-backup-title"
          >
            <h3 id="settings-backup-title" className="text-sm font-bold">
              پشتیبان‌گیری و همگام‌سازی دستی
            </h3>
            <p className="text-muted-foreground text-xs leading-6">
              داده‌ها فقط در حافظه‌ی همین مرورگر ذخیره می‌شوند. برای انتقال به گوشی یا رایانه‌ی
              دیگر، فایل پشتیبان بگیر و در دستگاه مقصد بازیابی کن.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" size="sm" onClick={handleExport}>
                <Download className="size-4" aria-hidden="true" />
                دریافت پشتیبان
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="size-4" aria-hidden="true" />
                بازیابی از فایل
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={handleImportFile}
              />
            </div>

            {pendingImport ? (
              <div className="flex flex-col gap-2 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs leading-6">
                <p>
                  فایل پشتیبان شامل {pendingImport.students.length} دانش‌آموز،{" "}
                  {pendingImport.tasks.length} کار برنامه و {pendingImport.lessonPlans.length}{" "}
                  طرح‌درس است. بازیابی، داده‌های فعلی را جایگزین می‌کند.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button type="button" size="sm" onClick={handleConfirmImport}>
                    جایگزینی داده‌ها
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => setPendingImport(null)}
                  >
                    انصراف
                  </Button>
                </div>
              </div>
            ) : null}
          </section>

          <section
            className="border-border flex flex-col gap-3 border-t pt-5"
            aria-labelledby="settings-privacy-title"
          >
            <h3 id="settings-privacy-title" className="flex items-center gap-1.5 text-sm font-bold">
              <ShieldCheck className="text-success size-4" aria-hidden="true" />
              حریم داده‌های دانش‌آموزان
            </h3>
            <p className="text-muted-foreground text-xs leading-6">
              این برنامه بدون حساب کاربری، شماره‌ی تلفن و اینترنت کار می‌کند. هیچ اطلاعاتی به سرور
              فرستاده نمی‌شود و نسخه‌ی اصلی برنامه برای استفاده‌ی آفلاین در مرورگر ذخیره می‌شود.
            </p>
          </section>

          <section
            className="border-border flex flex-col gap-3 border-t pt-5"
            aria-labelledby="settings-reset-title"
          >
            <h3 id="settings-reset-title" className="text-sm font-bold">
              پاک کردن داده‌های این دستگاه
            </h3>
            {confirmReset ? (
              <div className="border-destructive/40 bg-destructive/10 flex flex-col gap-2 rounded-2xl border p-3 text-xs leading-6">
                <p>
                  همه‌ی دانش‌آموزان، حضور و غیاب‌ها، ارزشیابی‌ها، کارها و طرح‌درس‌ها حذف می‌شوند.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    onClick={handleConfirmReset}
                  >
                    تأیید پاک کردن
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => setConfirmReset(false)}
                  >
                    انصراف
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                type="button"
                variant="destructive"
                size="sm"
                className="self-start"
                onClick={() => setConfirmReset(true)}
              >
                <Trash2 className="size-4" aria-hidden="true" />
                پاک کردن همه‌ی داده‌ها
              </Button>
            )}
          </section>
        </div>

        <ResponsiveDialogFooter>
          <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
            بستن
          </Button>
        </ResponsiveDialogFooter>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
