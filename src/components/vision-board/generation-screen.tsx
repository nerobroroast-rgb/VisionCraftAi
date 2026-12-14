"use client";

import Link from "next/link";
import { ArrowLeft, Check, CircleAlert, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { assetToDataUrl, clearDraft, putAsset, readDraft, saveBoard } from "@/lib/storage/client";
import { makeId } from "@/lib/utils";
import { defaultPreferences, demoImages, type BoardImage, type VisualPreferences, type VisionBoard } from "@/types/vision";
import { Button } from "@/components/ui/button";

type Draft = { answers?: Record<string, string>; affirmations?: string[]; preferences?: VisualPreferences };
const messages = ["Gathering the details that matter to you…", "Finding visual ideas for your next chapter…", "Putting your vision into a thoughtful composition…", "Almost ready to make it yours…"];

export function GenerationScreen() {
  const router = useRouter();
  const [messageIndex, setMessageIndex] = useState(0);
  const [error, setError] = useState("");
  const [mode, setMode] = useState<"working" | "demo">("working");

  useEffect(() => {
    const interval = window.setInterval(() => setMessageIndex((index) => (index + 1) % messages.length), 2300);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const build = async () => {
      const draft = readDraft<Draft>({});
      if (!draft.answers) {
        router.replace("/questionnaire");
        return;
      }
      const preferences = draft.preferences || defaultPreferences;
      let images: BoardImage[];
      let generationMode: "ai" | "demo" = "ai";
      try {
        const references = preferences.useReferencePhoto
          ? await Promise.all(preferences.referencePhotoIds.map(async (id) => {
              const dataUrl = await assetToDataUrl(id);
              if (!dataUrl) throw new Error("A saved reference photo could not be found. Re-add it and try again.");
              const [header, base64] = dataUrl.split(",");
              const mimeType = header.match(/data:([^;]+)/)?.[1];
              if (!mimeType || !base64) throw new Error("A reference photo could not be read.");
              return { mimeType, base64 };
            }))
          : [];
        const response = await fetch("/api/ai/generate-image", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ answers: draft.answers, preferences, references }),
        });
        const result = await response.json() as { images?: { category: string; label: string; base64: string; mimeType: string }[]; error?: string };
        if (!response.ok || !result.images?.length) throw new Error(result.error || "Image generation is unavailable.");
        images = await Promise.all(result.images.map(async (image) => {
          const binary = atob(image.base64);
          const bytes = new Uint8Array(binary.length);
          for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
          const assetId = await putAsset(new Blob([bytes], { type: image.mimeType }));
          return { id: makeId(), category: image.category, label: image.label, assetId };
        }));
      } catch (caught) {
        generationMode = "demo";
        images = demoImages.map((image) => ({ ...image, id: makeId() }));
        const message = caught instanceof Error ? caught.message : "The image service is unavailable.";
        if (!cancelled) {
          setError(message);
          setMode("demo");
          toast.info("Showing clearly labelled sample imagery in demo mode.");
        }
      }

      const board: VisionBoard = {
        id: makeId(),
        name: (draft.answers.biggestDream || "My vision board").trim().slice(0, 70) || "My vision board",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        answers: draft.answers,
        preferences: { ...preferences },
        affirmations: draft.affirmations?.filter(Boolean).slice(0, 3) || [],
        images,
      };
      if (generationMode === "demo" && !board.affirmations.length) board.affirmations = ["I can begin where I am.", "Small steps still move me forward.", "My future can grow with me."];
      if (cancelled) return;
      try {
        saveBoard(board);
        clearDraft();
        setTimeout(() => { if (!cancelled) router.replace(`/preview?id=${board.id}`); }, 500);
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "Could not save your vision board.");
        setMode("demo");
      }
    };
    void build();
    return () => { cancelled = true; };
  }, [router]);

  return (
    <div className="generation-page"><Link className="back-link" href="/preferences"><ArrowLeft size={14} /> Back to preferences</Link><div className="generation-art"><div className="generation-ring ring-a" /><div className="generation-ring ring-b" /><div className="generation-core"><Sparkles size={27} strokeWidth={1.2} /></div><span className="generation-leaf leaf-a">✳</span><span className="generation-leaf leaf-b">✧</span><span className="generation-leaf leaf-c">✿</span><span className="generation-orbit-dot dot-a" /><span className="generation-orbit-dot dot-b" /></div><div className="generation-kicker">A little vision, coming together</div><h1>{mode === "working" ? "Making room for what matters." : "A sample board is ready."}</h1><p className="generation-message">{mode === "working" ? messages[messageIndex] : "This board uses sample imagery. Add an OpenAI key to generate visuals from your own goals."}</p><div className="generation-status"><span className="generation-status-icon">{mode === "working" ? <span className="loading-spinner" /> : error ? <CircleAlert size={15} /> : <Check size={15} />}</span><span>{mode === "working" ? "This can take a little while" : "Demo mode · no AI images were generated"}</span></div>{error && <div className="generation-error" role="status">{error}</div>}<div className="generation-foot"><span>Keep it gentle. Your vision can change.</span><span>No exact timing promised</span></div>{mode === "demo" && <Button size="sm" variant="secondary" onClick={() => router.push("/saved")}>Open saved boards</Button>}</div>
  );
}
