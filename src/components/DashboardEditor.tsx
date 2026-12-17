"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { LinkItem, Profile } from "@/types/database";
import { normalizeUrl, sanitizeSlug, validateSlug } from "@/lib/utils";
import { DashboardNav } from "./DashboardNav";
import { CardView, DevicePreviewMode } from "./CardView";
import { QrNfcCard } from "./QrNfcCard";
import { ColorWheelPicker } from "./ColorWheelPicker";
import { DevicePreviewFrame } from "./DevicePreviewFrame";
import {
  CURATED_COLOR_COMBOS,
  matchMonthlyTheme,
  MONTHLY_THEMES,
} from "@/lib/themes";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Calendar,
  CheckCircle2,
  ExternalLink,
  ImagePlus,
  Link2,
  Loader2,
  Monitor,
  Palette,
  Plus,
  Save,
  Smartphone,
  Sparkles,
  Tablet,
  TabletSmartphone,
  Trash2,
  Upload,
} from "lucide-react";

interface EditableLink {
  id: string;
  title: string;
  url: string;
  sort_order: number;
  clicks: number;
  isNew?: boolean;
}

interface DashboardEditorProps {
  userId: string;
  userEmail: string | null;
  initialProfile: Profile | null;
  initialLinks: LinkItem[];
  loadError?: string | null;
}

export function DashboardEditor({
  userId,
  userEmail,
  initialProfile,
  initialLinks,
  loadError = null,
}: DashboardEditorProps) {
  const router = useRouter();

  const [savedSlug, setSavedSlug] = useState<string | null>(
    initialProfile?.slug ?? null
  );
  const [slug, setSlug] = useState(initialProfile?.slug ?? "");
  const [businessName, setBusinessName] = useState(
    initialProfile?.business_name ?? ""
  );
  const [bio, setBio] = useState(initialProfile?.bio ?? "");
  const [avatarUrl, setAvatarUrl] = useState(initialProfile?.avatar_url ?? "");
  const [phone, setPhone] = useState(initialProfile?.phone ?? "");
  const [email, setEmail] = useState(initialProfile?.email ?? userEmail ?? "");
  const [themeColor, setThemeColor] = useState(
    initialProfile?.theme_color ?? "#111827"
  );
  const [bgColor, setBgColor] = useState(
    initialProfile?.bg_color ?? "#ffffff"
  );
  const [links, setLinks] = useState<EditableLink[]>(() =>
    [...initialLinks].sort((a, b) => a.sort_order - b.sort_order)
  );
  const [persistedLinkIds, setPersistedLinkIds] = useState<string[]>(() =>
    initialLinks.map((l) => l.id)
  );

  const [remoteSlugCheck, setRemoteSlugCheck] = useState<{
    slug: string;
    status: "available" | "taken" | "error";
  } | null>(null);

  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [previewToast, setPreviewToast] = useState<string | null>(null);
  const [deviceMode, setDeviceMode] = useState<DevicePreviewMode>("phone");
  const [colorTab, setColorTab] = useState<"combos" | "wheel" | "monthly">(
    "combos"
  );

  const currentMonth = new Date().getMonth() + 1;
  const activeMonthlyTheme = useMemo(
    () => matchMonthlyTheme(themeColor, bgColor),
    [themeColor, bgColor]
  );

  const cleanSlug = useMemo(() => sanitizeSlug(slug), [slug]);
  const slugValidationError = useMemo(
    () => (slug.trim() ? validateSlug(cleanSlug) : null),
    [slug, cleanSlug]
  );

  const needsRemoteSlugCheck =
    Boolean(slug.trim()) && !slugValidationError && cleanSlug !== savedSlug;

  const { slugStatus, slugMessage } = useMemo<{
    slugStatus: "idle" | "checking" | "available" | "taken" | "invalid";
    slugMessage: string | null;
  }>(() => {
    if (!slug.trim()) {
      return { slugStatus: "idle", slugMessage: null };
    }
    if (slugValidationError) {
      return { slugStatus: "invalid", slugMessage: slugValidationError };
    }
    if (cleanSlug === savedSlug) {
      return {
        slugStatus: "available",
        slugMessage: "This is your current active link.",
      };
    }
    if (remoteSlugCheck && remoteSlugCheck.slug === cleanSlug) {
      if (remoteSlugCheck.status === "taken") {
        return {
          slugStatus: "taken",
          slugMessage: "This slug is already claimed.",
        };
      }
      if (remoteSlugCheck.status === "available") {
        return { slugStatus: "available", slugMessage: "Available!" };
      }
      return { slugStatus: "idle", slugMessage: null };
    }
    return { slugStatus: "checking", slugMessage: "Checking availability..." };
  }, [slug, slugValidationError, cleanSlug, savedSlug, remoteSlugCheck]);

  // Debounced slug uniqueness check
  useEffect(() => {
    if (!needsRemoteSlugCheck) return;

    const targetSlug = cleanSlug;
    const timer = setTimeout(async () => {
      try {
        const supabase = createClient();
        const { data, error: queryError } = await supabase
          .from("profiles")
          .select("id")
          .eq("slug", targetSlug)
          .neq("id", userId)
          .maybeSingle();

        if (queryError) {
          setRemoteSlugCheck({ slug: targetSlug, status: "error" });
          return;
        }

        setRemoteSlugCheck({
          slug: targetSlug,
          status: data ? "taken" : "available",
        });
      } catch {
        setRemoteSlugCheck({ slug: targetSlug, status: "error" });
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [needsRemoteSlugCheck, cleanSlug, userId]);

  const handleSlugInput = (raw: string) => {
    const partial = raw
      .toLowerCase()
      .replace(/[^a-z0-9-\s]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-+/, "");
    setSlug(partial);
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);

    if (!file.type.startsWith("image/")) {
      setError("Please select an image file (PNG, JPG, WEBP, or SVG).");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("Avatar image must be 2 MB or smaller.");
      return;
    }

    setUploadingAvatar(true);
    try {
      const supabase = createClient();
      const ext = file.name.split(".").pop()?.toLowerCase() || "png";
      const filePath = `${userId}/${Date.now()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(filePath, file, {
          cacheControl: "3600",
          upsert: true,
        });

      if (uploadError) {
        setError(`Upload failed: ${uploadError.message}`);
        return;
      }

      const { data } = supabase.storage.from("avatars").getPublicUrl(filePath);
      setAvatarUrl(data.publicUrl);
      setSuccess("Logo uploaded! Click Save Profile to publish.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to upload avatar."
      );
    } finally {
      setUploadingAvatar(false);
      e.target.value = "";
    }
  };

  const addLink = () => {
    setLinks((prev) => [
      ...prev,
      {
        id: `temp-${crypto.randomUUID()}`,
        title: "",
        url: "",
        sort_order: prev.length,
        clicks: 0,
        isNew: true,
      },
    ]);
  };

  const updateLink = (id: string, field: "title" | "url", value: string) => {
    setLinks((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const moveLink = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= links.length) return;
    setLinks((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(targetIndex, 0, moved);
      return copy.map((item, idx) => ({ ...item, sort_order: idx }));
    });
  };

  const removeLink = (id: string) => {
    setLinks((prev) =>
      prev
        .filter((item) => item.id !== id)
        .map((item, idx) => ({ ...item, sort_order: idx }))
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const sanitized = sanitizeSlug(slug);
    setSlug(sanitized);

    const slugError = validateSlug(sanitized);
    if (slugError) {
      setError(slugError);
      return;
    }

    if (!businessName.trim()) {
      setError("Business Name is required.");
      return;
    }

    // Validate links (require both title and url for any non-empty row)
    const activeLinks = links.filter(
      (l) => l.title.trim().length > 0 || l.url.trim().length > 0
    );
    for (const item of activeLinks) {
      if (!item.title.trim() || !item.url.trim()) {
        setError("Each link must have both a title and a URL.");
        return;
      }
    }

    setSaving(true);
    try {
      const supabase = createClient();

      // Re-verify slug uniqueness right before save
      const { data: existingSlug, error: checkError } = await supabase
        .from("profiles")
        .select("id")
        .eq("slug", sanitized)
        .neq("id", userId)
        .maybeSingle();

      if (checkError) {
        setError(checkError.message);
        return;
      }

      if (existingSlug) {
        setRemoteSlugCheck({ slug: sanitized, status: "taken" });
        setError("That slug is already taken. Please choose another one.");
        return;
      }

      // Upsert profile
      const { error: profileError } = await supabase.from("profiles").upsert(
        {
          id: userId,
          slug: sanitized,
          business_name: businessName.trim(),
          bio: bio.trim() || null,
          avatar_url: avatarUrl.trim() || null,
          phone: phone.trim() || null,
          email: email.trim() || null,
          theme_color: themeColor || "#111827",
          bg_color: bgColor || "#ffffff",
        },
        { onConflict: "id" }
      );

      if (profileError) {
        setError(profileError.message);
        return;
      }

      // Sync links while preserving existing click counts
      const retainedIds = new Set(
        activeLinks.filter((l) => !l.isNew).map((l) => l.id)
      );
      const idsToDelete = persistedLinkIds.filter((id) => !retainedIds.has(id));

      if (idsToDelete.length > 0) {
        const { error: deleteError } = await supabase
          .from("links")
          .delete()
          .in("id", idsToDelete)
          .eq("profile_id", userId);

        if (deleteError) {
          setError(deleteError.message);
          return;
        }
      }

      const orderedActiveLinks = activeLinks.map((item, idx) => ({
        ...item,
        title: item.title.trim(),
        url: normalizeUrl(item.url),
        sort_order: idx,
      }));

      // Update existing links
      const existingToUpdate = orderedActiveLinks.filter((l) => !l.isNew);
      for (const linkItem of existingToUpdate) {
        const { error: updateError } = await supabase
          .from("links")
          .update({
            title: linkItem.title,
            url: linkItem.url,
            sort_order: linkItem.sort_order,
          })
          .eq("id", linkItem.id)
          .eq("profile_id", userId);

        if (updateError) {
          setError(updateError.message);
          return;
        }
      }

      // Insert new links
      const newToInsert = orderedActiveLinks.filter((l) => l.isNew);
      let insertedRows: LinkItem[] = [];
      if (newToInsert.length > 0) {
        const { data: inserted, error: insertError } = await supabase
          .from("links")
          .insert(
            newToInsert.map((l) => ({
              profile_id: userId,
              title: l.title,
              url: l.url,
              sort_order: l.sort_order,
            }))
          )
          .select();

        if (insertError) {
          setError(insertError.message);
          return;
        }
        insertedRows = (inserted as LinkItem[]) ?? [];
      }

      // Reconcile local link IDs with persisted DB IDs
      let insertCursor = 0;
      const syncedLinks: EditableLink[] = orderedActiveLinks.map((l) => {
        if (!l.isNew) return l;
        const dbRow = insertedRows[insertCursor++];
        if (!dbRow) return l;
        return {
          ...dbRow,
          isNew: false,
        };
      });

      setLinks(syncedLinks);
      setPersistedLinkIds(syncedLinks.filter((l) => !l.isNew).map((l) => l.id));
      setSavedSlug(sanitized);
      setSuccess("Profile saved and published!");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const handlePreviewAction = (message: string) => {
    setPreviewToast(message);
    setTimeout(() => {
      setPreviewToast((prev) => (prev === message ? null : prev));
    }, 2600);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <DashboardNav
        userId={userId}
        savedSlug={savedSlug}
        userEmail={userEmail}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6 py-8">
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Editor Form */}
          <form onSubmit={handleSave} className="lg:col-span-7 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                  Card Editor
                </h1>
                <p className="text-sm text-slate-500">
                  Customize your digital card details, branding, and links.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href="#mobile-preview-panel"
                  className="lg:hidden inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  Preview &amp; QR
                </a>
                <button
                  type="submit"
                  disabled={
                    Boolean(loadError) ||
                    saving ||
                    slugStatus === "taken" ||
                    slugStatus === "invalid"
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 disabled:opacity-50 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
                >
                  {saving ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  {savedSlug ? "Save Changes" : "Publish Card"}
                </button>
              </div>
            </div>

            {loadError && (
              <div
                role="alert"
                className="rounded-2xl border border-red-200 bg-red-50 p-4 text-xs text-red-800 flex items-start gap-2.5"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                <div className="space-y-1">
                  <p className="font-semibold">
                    Could not load your saved card from Supabase
                  </p>
                  <p className="text-red-700">
                    {loadError}. Saving is paused so your existing card is not
                    overwritten. Refresh the page once your connection or
                    permissions are restored.
                  </p>
                </div>
              </div>
            )}

            {!loadError && !savedSlug && (
              <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-4 sm:p-5 space-y-2.5">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <Sparkles className="w-4 h-4 text-blue-600 shrink-0" />
                  Welcome! Publish your TapCard in 3 quick steps
                </div>
                <ol className="grid sm:grid-cols-3 gap-2 text-xs text-slate-700">
                  <li className="rounded-xl bg-white/80 border border-blue-100 px-3 py-2">
                    <span className="font-semibold text-blue-700">1.</span>{" "}
                    Claim your unique <code className="font-mono">/slug</code>
                  </li>
                  <li className="rounded-xl bg-white/80 border border-blue-100 px-3 py-2">
                    <span className="font-semibold text-blue-700">2.</span>{" "}
                    Add business name, contact &amp; links
                  </li>
                  <li className="rounded-xl bg-white/80 border border-blue-100 px-3 py-2">
                    <span className="font-semibold text-blue-700">3.</span>{" "}
                    Click <strong>Publish Card</strong> to unlock QR &amp; NFC
                  </li>
                </ol>
              </div>
            )}

            {!loadError && savedSlug && (
              <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-slate-600">
                  Live card URL:{" "}
                  <code className="font-mono font-semibold text-slate-900">
                    /{savedSlug}
                  </code>
                </span>
                <div className="flex items-center gap-3">
                  <Link
                    href={`/${savedSlug}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:text-blue-700"
                  >
                    Open Card
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                  <Link
                    href="/dashboard/analytics"
                    className="font-semibold text-slate-700 hover:text-slate-900"
                  >
                    View Analytics →
                  </Link>
                </div>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700 flex items-start gap-2.5"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div
                role="status"
                aria-live="polite"
                className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-700 flex items-start gap-2.5"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{success}</span>
              </div>
            )}

            {/* Claim Slug Card */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
              <h2 className="text-sm font-bold text-slate-900">
                1. Public Profile URL
              </h2>

              <div>
                <label
                  htmlFor="slug"
                  className="block text-xs font-semibold text-slate-600 mb-1.5"
                >
                  Unique Slug
                </label>
                <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50/50 focus-within:border-slate-900 focus-within:bg-white transition-colors overflow-hidden">
                  <span className="pl-3.5 pr-1 text-xs font-mono text-slate-400 select-none">
                    tapcard/
                  </span>
                  <input
                    id="slug"
                    type="text"
                    required
                    value={slug}
                    onChange={(e) => handleSlugInput(e.target.value)}
                    onBlur={() => setSlug(sanitizeSlug(slug))}
                    placeholder="your-business"
                    aria-describedby="slug-status"
                    aria-invalid={slugStatus === "taken" || slugStatus === "invalid"}
                    className="w-full py-2.5 pr-3.5 text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none bg-transparent"
                  />
                </div>
                {slugMessage && (
                  <p
                    id="slug-status"
                    role="status"
                    aria-live="polite"
                    className={`mt-1.5 text-xs font-medium ${
                      slugStatus === "available"
                        ? "text-emerald-600"
                        : slugStatus === "taken" || slugStatus === "invalid"
                        ? "text-red-600"
                        : "text-slate-500"
                    }`}
                  >
                    {slugMessage}
                  </p>
                )}
              </div>
            </section>

            {/* Profile & Avatar */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-5">
              <h2 className="text-sm font-bold text-slate-900">
                2. Profile &amp; Contact Details
              </h2>

              {/* Avatar upload */}
              <div className="flex flex-wrap items-center gap-4">
                <div className="w-16 h-16 rounded-2xl border border-slate-200 bg-slate-100 overflow-hidden flex items-center justify-center shrink-0">
                  {avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={avatarUrl}
                      alt="Avatar preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImagePlus className="w-6 h-6 text-slate-400" />
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer">
                      {uploadingAvatar ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Upload className="w-3.5 h-3.5" />
                      )}
                      {uploadingAvatar ? "Uploading..." : "Upload Logo / Photo"}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarUpload}
                        disabled={uploadingAvatar}
                        className="sr-only"
                      />
                    </label>
                    {avatarUrl && (
                      <button
                        type="button"
                        onClick={() => setAvatarUrl("")}
                        className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:text-red-600 hover:border-red-200 transition-colors cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400">
                    PNG, JPG, WEBP or SVG up to 2 MB. Stored in Supabase{" "}
                    <code className="font-mono">avatars</code>.
                  </p>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="business_name"
                    className="block text-xs font-semibold text-slate-600 mb-1.5"
                  >
                    Business or Full Name *
                  </label>
                  <input
                    id="business_name"
                    type="text"
                    required
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="e.g. Northstar Creative"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="bio"
                    className="block text-xs font-semibold text-slate-600 mb-1.5"
                  >
                    Bio / Tagline
                  </label>
                  <textarea
                    id="bio"
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Short description of what you do..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none resize-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="phone"
                    className="block text-xs font-semibold text-slate-600 mb-1.5"
                  >
                    Phone (for vCard &amp; Tap-to-Call)
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (415) 555-0192"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact_email"
                    className="block text-xs font-semibold text-slate-600 mb-1.5"
                  >
                    Public Email (for vCard &amp; Mailto)
                  </label>
                  <input
                    id="contact_email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="hello@yourbusiness.com"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </section>

            {/* Colors & Themes */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Palette className="w-4 h-4 text-slate-700" />
                  <h2 className="text-sm font-bold text-slate-900">
                    3. Colors &amp; Seasonal Themes
                  </h2>
                </div>

                {activeMonthlyTheme && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 border border-rose-200 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700">
                    <Sparkles className="w-3 h-3" />
                    {activeMonthlyTheme.monthLabel}: {activeMonthlyTheme.name}
                  </span>
                )}
              </div>

              {/* Customization Mode Tabs */}
              <div className="grid grid-cols-3 rounded-xl bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setColorTab("combos")}
                  className={`rounded-lg py-2 px-2 text-xs font-semibold transition-all cursor-pointer ${
                    colorTab === "combos"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Color Combos
                </button>
                <button
                  type="button"
                  onClick={() => setColorTab("wheel")}
                  className={`rounded-lg py-2 px-2 text-xs font-semibold transition-all cursor-pointer ${
                    colorTab === "wheel"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Color Wheel
                </button>
                <button
                  type="button"
                  onClick={() => setColorTab("monthly")}
                  className={`inline-flex items-center justify-center gap-1 rounded-lg py-2 px-2 text-xs font-semibold transition-all cursor-pointer ${
                    colorTab === "monthly"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5 text-rose-600" />
                  Monthly Themes
                </button>
              </div>

              {colorTab === "combos" && (
                <div className="space-y-3">
                  <p className="text-xs text-slate-500">
                    One-click high-contrast color pairings designed to look
                    sharp on every screen.
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {CURATED_COLOR_COMBOS.map((combo) => {
                      const isSelected =
                        themeColor.toLowerCase() ===
                          combo.themeColor.toLowerCase() &&
                        bgColor.toLowerCase() === combo.bgColor.toLowerCase();
                      return (
                        <button
                          key={combo.id}
                          type="button"
                          onClick={() => {
                            setThemeColor(combo.themeColor);
                            setBgColor(combo.bgColor);
                          }}
                          className={`rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                            isSelected
                              ? "border-slate-900 ring-2 ring-slate-900/15 bg-slate-50"
                              : "border-slate-200 hover:border-slate-300 bg-white"
                          }`}
                        >
                          <div className="flex items-center gap-1.5 mb-2">
                            <span
                              className="w-6 h-6 rounded-lg border border-black/10 shadow-xs"
                              style={{ backgroundColor: combo.themeColor }}
                            />
                            <span
                              className="w-6 h-6 rounded-lg border border-black/10 shadow-xs"
                              style={{ backgroundColor: combo.bgColor }}
                            />
                          </div>
                          <p className="text-[11px] font-semibold text-slate-800 truncate">
                            {combo.name}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {colorTab === "wheel" && (
                <div className="grid sm:grid-cols-2 gap-4">
                  <ColorWheelPicker
                    id="theme-color"
                    label="Brand Accent Color"
                    value={themeColor}
                    onChange={setThemeColor}
                  />
                  <ColorWheelPicker
                    id="bg-color"
                    label="Card Background Color"
                    value={bgColor}
                    onChange={setBgColor}
                  />
                </div>
              )}

              {colorTab === "monthly" && (
                <div className="space-y-3">
                  <p className="text-xs text-slate-500">
                    Pick any famous monthly theme to apply its palette and
                    matching seasonal card header artwork.
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {MONTHLY_THEMES.map((item) => {
                      const isCurrentMonth = item.month === currentMonth;
                      const isSelected = activeMonthlyTheme?.id === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setThemeColor(item.themeColor);
                            setBgColor(item.bgColor);
                          }}
                          className={`relative rounded-xl border p-3 text-left transition-all cursor-pointer ${
                            isSelected
                              ? "border-slate-900 ring-2 ring-slate-900/15 bg-slate-50"
                              : isCurrentMonth
                              ? "border-rose-300 bg-rose-50/40 hover:border-rose-400"
                              : "border-slate-200 hover:border-slate-300 bg-white"
                          }`}
                        >
                          {isCurrentMonth && (
                            <span className="absolute top-2 right-2 rounded-full bg-rose-600 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                              This Month
                            </span>
                          )}
                          <div className="flex items-center gap-1.5 mb-2">
                            <span
                              className="w-5 h-5 rounded-md border border-black/10"
                              style={{ backgroundColor: item.themeColor }}
                            />
                            <span
                              className="w-5 h-5 rounded-md border border-black/10"
                              style={{ backgroundColor: item.bgColor }}
                            />
                          </div>
                          <p className="text-[11px] font-bold text-slate-900">
                            {item.monthLabel} · {item.badge}
                          </p>
                          <p className="text-[10px] text-slate-500 truncate">
                            {item.name}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>

            {/* Custom Links */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Link2 className="w-4 h-4 text-slate-700" />
                  <h2 className="text-sm font-bold text-slate-900">
                    4. Custom Links
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={addLink}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Link
                </button>
              </div>

              {links.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
                  No custom links yet. Click <strong>Add Link</strong> to add
                  your website, booking link, menu, or social profiles.
                </div>
              ) : (
                <div className="space-y-3">
                  {links.map((item, idx) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                          Link #{idx + 1}
                          {!item.isNew && (
                            <span className="ml-2 font-mono lowercase text-slate-500">
                              ({item.clicks} clicks)
                            </span>
                          )}
                        </span>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => moveLink(idx, -1)}
                            disabled={idx === 0}
                            aria-label="Move link up"
                            className="p-1.5 rounded-lg text-slate-500 hover:bg-white hover:text-slate-900 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveLink(idx, 1)}
                            disabled={idx === links.length - 1}
                            aria-label="Move link down"
                            className="p-1.5 rounded-lg text-slate-500 hover:bg-white hover:text-slate-900 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeLink(item.id)}
                            aria-label="Delete link"
                            className="p-1.5 rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-2.5">
                        <input
                          id={`link-title-${idx}`}
                          type="text"
                          value={item.title}
                          onChange={(e) =>
                            updateLink(item.id, "title", e.target.value)
                          }
                          aria-label={`Link ${idx + 1} title`}
                          placeholder="Title (e.g. Book a Call)"
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
                        />
                        <input
                          id={`link-url-${idx}`}
                          type="text"
                          value={item.url}
                          onChange={(e) =>
                            updateLink(item.id, "url", e.target.value)
                          }
                          aria-label={`Link ${idx + 1} URL`}
                          placeholder="https://example.com"
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </form>

          {/* Right Column: Live Mobile Preview + QR/NFC Export */}
          <div
            id="mobile-preview-panel"
            className="lg:col-span-5 lg:sticky lg:top-24 space-y-6 scroll-mt-24"
          >
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col items-center">
              <div className="w-full flex flex-wrap items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-slate-700" />
                  <h2 className="text-sm font-bold text-slate-900">
                    Live Preview
                  </h2>
                </div>

                {/* Multi-Device View Switcher */}
                <div
                  role="group"
                  aria-label="Preview device size"
                  className="inline-flex items-center gap-1 rounded-xl bg-slate-100 p-1"
                >
                  {(
                    [
                      { id: "phone", label: "Phone", icon: Smartphone },
                      {
                        id: "foldable",
                        label: "Foldable",
                        icon: TabletSmartphone,
                      },
                      { id: "tablet", label: "Tablet", icon: Tablet },
                      { id: "desktop", label: "PC", icon: Monitor },
                    ] as const
                  ).map((item) => {
                    const Icon = item.icon;
                    const active = deviceMode === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setDeviceMode(item.id)}
                        aria-pressed={active}
                        className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold transition-all cursor-pointer ${
                          active
                            ? "bg-white text-slate-900 shadow-xs"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <DevicePreviewFrame
                deviceMode={deviceMode}
                slug={cleanSlug || undefined}
                bgColor={bgColor}
                toast={previewToast}
              >
                <CardView
                  businessName={businessName}
                  bio={bio}
                  avatarUrl={avatarUrl}
                  phone={phone}
                  email={email}
                  themeColor={themeColor}
                  bgColor={bgColor}
                  slug={cleanSlug || undefined}
                  links={links
                    .filter((l) => l.title.trim() || l.url.trim())
                    .map((l) => ({
                      id: l.id,
                      title: l.title || l.url,
                      url: l.url,
                    }))}
                  mode="preview"
                  deviceMode={deviceMode}
                  onDemoAction={handlePreviewAction}
                />
              </DevicePreviewFrame>
            </div>

            <QrNfcCard
              slug={cleanSlug}
              savedSlug={savedSlug}
              themeColor={themeColor}
              hasUnsavedSlugChanges={Boolean(savedSlug && cleanSlug !== savedSlug)}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
