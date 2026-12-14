"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Check, ImagePlus, LockKeyhole, Sparkles, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { assetObjectUrl, putAsset, readDraft, writeDraft } from "@/lib/storage/client";
import { defaultPreferences, type BoardFormat, type Palette, type PeoplePreference, type VisualPreferences, type VisualStyle } from "@/types/vision";
import { Button } from "@/components/ui/button";

type Draft = { answers?: Record<string, string>; affirmations?: string[]; preferences?: VisualPreferences };
const styles: VisualStyle[] = ["Luxury aesthetic", "Pinterest aesthetic", "Minimalist", "Cinematic", "Modern editorial", "Realistic photography", "Vision board collage"];
const palettes: Palette[] = ["Beige and cream", "Black and gold", "White and grey", "Pink and lavender", "Earthy tones", "Pastel", "Let AI decide"];
const formats: { value: BoardFormat; label: string; dimensions: string; ratio: string }[] = [
  { value: "a4-portrait", label: "A4 portrait", dimensions: "For your wall", ratio: "0.76 / 1" },
  { value: "a4-landscape", label: "A4 landscape", dimensions: "A little more room", ratio: "1.4 / 1" },
  { value: "mobile", label: "Mobile wallpaper", dimensions: "1080 × 1920", ratio: "9 / 16" },
  { value: "desktop", label: "Desktop wallpaper", dimensions: "1920 × 1080", ratio: "16 / 9" },
  { value: "square", label: "Square post", dimensions: "A tidy little square", ratio: "1 / 1" },
];

export function PreferencesForm() {
  const router = useRouter();
  const [preferences, setPreferences] = useState<VisualPreferences>(defaultPreferences);
  const [ready, setReady] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [photoUrls, setPhotoUrls] = useState<Record<string, string>>({});
  const [consent, setConsent] = useState(false);

  useEffect(() => {
    const draft = readDraft<Draft>({});
    queueMicrotask(() => {
      setPreferences(draft.preferences || defaultPreferences);
      setConsent(Boolean(draft.preferences?.useReferencePhoto));
      setReady(true);
    });
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all(preferences.referencePhotoIds.map(async (id) => [id, await assetObjectUrl(id)] as const)).then((entries) => {
      if (!cancelled) setPhotoUrls(Object.fromEntries(entries.filter((entry): entry is readonly [string, string] => Boolean(entry[1]))));
    });
    return () => { cancelled = true; Object.values(photoUrls).forEach(URL.revokeObjectURL); };
    // The photo ID list is stable while this effect owns the object URLs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preferences.referencePhotoIds.join("|")]);

  useEffect(() => () => Object.values(photoUrls).forEach(URL.revokeObjectURL), [photoUrls]);

  useEffect(() => {
    if (!ready) return;
    try { writeDraft({ ...readDraft<Draft>({}), preferences }); }
    catch (error) { toast.error(error instanceof Error ? error.message : "Could not save preferences."); }
  }, [preferences, ready]);

  const uploadPhotos = async (files: FileList | null) => {
    if (!files?.length) return;
    const room = Math.max(0, 2 - preferences.referencePhotoIds.length);
    if (!room) { toast.error("You can add up to two reference photos."); return; }
    setUploading(true);
    try {
      const accepted = Array.from(files).slice(0, room);
      const nextIds: string[] = [];
      for (const file of accepted) {
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) throw new Error("Choose a JPG, PNG or WebP image.");
        if (file.size > 1_200_000) throw new Error("Each reference photo must be smaller than 1.2 MB.");
        nextIds.push(await putAsset(file));
      }
      setPreferences((current) => ({ ...current, referencePhotoIds: [...current.referencePhotoIds, ...nextIds] }));
      toast.success(`${nextIds.length} reference photo${nextIds.length === 1 ? "" : "s"} added.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save this photo.");
    } finally {
      setUploading(false);
    }
  };

  const removePhoto = (id: string) => {
    const url = photoUrls[id];
    if (url) URL.revokeObjectURL(url);
    setPhotoUrls((current) => { const copy = { ...current }; delete copy[id]; return copy; });
    setPreferences((current) => ({ ...current, referencePhotoIds: current.referencePhotoIds.filter((item) => item !== id) }));
  };

  const continueToGeneration = () => {
    if (preferences.people === "reference" && preferences.referencePhotoIds.length === 0) {
      toast.error("Add a reference photo, or choose lifestyle photos instead.");
      return;
    }
    if (preferences.people === "reference" && !consent) {
      toast.error("Please confirm that you have permission to use this photo.");
      return;
    }
    const updated = { ...preferences, useReferencePhoto: preferences.people === "reference" && consent };
    setPreferences(updated);
    writeDraft({ ...readDraft<Draft>({}), preferences: updated });
    router.push("/generating");
  };

  return (
    <div className="preferences-page">
      <div className="preferences-top"><Link href="/questionnaire" className="back-link"><ArrowLeft size={14} /> Back to your answers</Link><span><LockKeyhole size={13} /> Your photos stay in this browser until you generate</span></div>
      <div className="preferences-heading"><div className="eyebrow"><span className="eyebrow-dot" /> A few finishing touches</div><h1>Let’s make it <em>feel like you.</em></h1><p>Choose a look, a palette and a place for your board to live.</p></div>
      <div className="preference-block"><div className="preference-title"><span>01</span><div><h2>What design style do you prefer?</h2><p>Choose the visual mood that feels closest.</p></div></div><div className="choice-grid style-grid">{styles.map((style, index) => <button type="button" className={`choice-card style-choice style-choice-${index} ${preferences.style === style ? "choice-selected" : ""}`} key={style} onClick={() => setPreferences((current) => ({ ...current, style }))}><span className={`style-swatch swatch-${index}`} /><span>{style}</span>{preferences.style === style && <Check size={14} />}</button>)}</div></div>
      <div className="preference-block"><div className="preference-title"><span>02</span><div><h2>Which colour palette feels right?</h2><p>It’s easy to change this again later.</p></div></div><div className="choice-grid palette-grid">{palettes.map((palette, index) => <button type="button" className={`palette-choice ${preferences.palette === palette ? "choice-selected" : ""}`} key={palette} onClick={() => setPreferences((current) => ({ ...current, palette }))}><span className={`palette-swatches palette-${index}`}><i /><i /><i /><i /></span><span>{palette}</span>{preferences.palette === palette && <Check size={14} />}</button>)}</div></div>
      <div className="preference-block"><div className="preference-title"><span>03</span><div><h2>Where will you keep this vision?</h2><p>Pick the shape that suits the place you’ll see it most.</p></div></div><div className="format-grid">{formats.map((format) => <button type="button" key={format.value} className={`format-choice ${preferences.format === format.value ? "choice-selected" : ""}`} onClick={() => setPreferences((current) => ({ ...current, format: format.value }))}><span className="format-paper" style={{ aspectRatio: format.ratio }} /><strong>{format.label}</strong><small>{format.dimensions}</small>{preferences.format === format.value && <Check size={14} />}</button>)}</div></div>
      <div className="preference-block"><div className="preference-title"><span>04</span><div><h2>Should your board include people?</h2><p>Choose what feels comfortable. You can always change your mind.</p></div></div><div className="people-options"><label className={`people-option ${preferences.people === "lifestyle" ? "people-selected" : ""}`}><input type="radio" name="people" checked={preferences.people === "lifestyle"} onChange={() => { setPreferences((current) => ({ ...current, people: "lifestyle" as PeoplePreference, useReferencePhoto: false })); setConsent(false); }} /><span><strong>Yes, general lifestyle photos</strong><small>Natural scenes with people, without using your photo.</small></span><span className="radio-dot" /></label><label className={`people-option ${preferences.people === "reference" ? "people-selected" : ""}`}><input type="radio" name="people" checked={preferences.people === "reference"} onChange={() => setPreferences((current) => ({ ...current, people: "reference" as PeoplePreference }))} /><span><strong>Yes, use my uploaded reference photo</strong><small>Choose up to two photos you have permission to use.</small></span><span className="radio-dot" /></label><label className={`people-option ${preferences.people === "none" ? "people-selected" : ""}`}><input type="radio" name="people" checked={preferences.people === "none"} onChange={() => { setPreferences((current) => ({ ...current, people: "none" as PeoplePreference, useReferencePhoto: false })); setConsent(false); }} /><span><strong>No people, only places and objects</strong><small>Keep the focus on settings, details and things.</small></span><span className="radio-dot" /></label></div>
        {preferences.people === "reference" && <div className="reference-upload-panel"><div className="upload-header"><span><ImagePlus size={16} /> Add a reference photo</span><small>JPG, PNG or WebP · up to 1.2 MB each</small></div><div className="uploaded-photos">{preferences.referencePhotoIds.map((id) => <div className="uploaded-photo" key={id}>{photoUrls[id] ? <Image src={photoUrls[id]} width={164} height={152} unoptimized alt="Your uploaded reference" /> : <span className="upload-placeholder">Photo</span>}<button type="button" aria-label="Remove reference photo" onClick={() => removePhoto(id)}><Trash2 size={13} /></button></div>)}{preferences.referencePhotoIds.length < 2 && <label className="upload-trigger"><input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(event) => { void uploadPhotos(event.target.files); event.currentTarget.value = ""; }} /><ImagePlus size={17} /><span>{uploading ? "Saving…" : "Choose photo"}</span></label>}</div><label className="consent-check"><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} /><span>I have permission to use these photos, and I consent to sending them to my configured AI provider for this image generation.</span></label><p className="upload-privacy"><LockKeyhole size={12} /> Stored on this device. Photos are sent only after you choose to generate the board.</p></div>}
      </div>
      <div className="preferences-bottom"><span><Sparkles size={14} /> Your board can be edited after it’s made.</span><Button size="lg" onClick={continueToGeneration}>Create my vision board <ArrowRight size={16} /></Button></div>
    </div>
  );
}
