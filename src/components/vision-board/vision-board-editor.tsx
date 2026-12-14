"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Download, FileText, ImagePlus, Pencil, RefreshCw, Save, Sparkles, Trash2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { questions } from "@/constants/questions";
import { assetObjectUrl, assetToDataUrl, getBoards, putAsset, removeAsset, updateBoard } from "@/lib/storage/client";
import { makeId } from "@/lib/utils";
import type { BoardFormat, BoardImage, VisionBoard } from "@/types/vision";
import { Button } from "@/components/ui/button";

const formatDetails: Record<BoardFormat, { label: string; width: number; height: number }> = {
  "a4-portrait": { label: "A4 portrait", width: 794, height: 1123 },
  "a4-landscape": { label: "A4 landscape", width: 1123, height: 794 },
  mobile: { label: "Mobile wallpaper", width: 1080, height: 1920 },
  desktop: { label: "Desktop wallpaper", width: 1920, height: 1080 },
  square: { label: "Square post", width: 1080, height: 1080 },
};

const paletteThemes: Record<string, string> = {
  "Beige and cream": "beige",
  "Black and gold": "gold",
  "White and grey": "stone",
  "Pink and lavender": "lavender",
  "Earthy tones": "earth",
  Pastel: "pastel",
  "Let AI decide": "beige",
};

interface Props { boardId: string; requestedExport?: string }

export function VisionBoardEditor({ boardId, requestedExport }: Props) {
  const router = useRouter();
  const canvasRef = useRef<HTMLDivElement>(null);
  const [board, setBoard] = useState<VisionBoard | null>(null);
  const [imageUrls, setImageUrls] = useState<Record<string, string>>({});
  const [editingAnswers, setEditingAnswers] = useState(false);
  const [busy, setBusy] = useState("");
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const boardImages = board?.images;

  useEffect(() => {
    const found = getBoards().find((item) => item.id === boardId) || getBoards()[0];
    if (!found) { router.replace("/create"); return; }
    queueMicrotask(() => setBoard(found));
  }, [boardId, router]);

  useEffect(() => {
    if (!boardImages) return;
    let cancelled = false;
    const created: string[] = [];
    void Promise.all(boardImages.map(async (image) => {
      if (image.sourceUrl) return [image.id, image.sourceUrl] as const;
      if (image.assetId) {
        const url = await assetObjectUrl(image.assetId);
        if (url) created.push(url);
        return [image.id, url] as const;
      }
      return [image.id, undefined] as const;
    })).then((entries) => {
      if (!cancelled) setImageUrls(Object.fromEntries(entries.filter((entry): entry is readonly [string, string] => Boolean(entry[1]))));
      else created.forEach(URL.revokeObjectURL);
    });
    return () => { cancelled = true; created.forEach(URL.revokeObjectURL); };
  }, [boardImages]);

  const persist = useCallback((next: VisionBoard) => {
    const updated = { ...next, updatedAt: new Date().toISOString() };
    setBoard(updated);
    try { updateBoard(updated); }
    catch { toast.error("Your changes could not be saved. Check your browser storage and try again."); }
  }, []);

  const exportCanvas = useCallback(async (type: "png" | "pdf" | "mobile" | "desktop") => {
    if (!canvasRef.current || !board) return;
    const format = type === "mobile" ? "mobile" : type === "desktop" ? "desktop" : board.preferences.format;
    const dims = formatDetails[format];
    const clone = canvasRef.current.cloneNode(true) as HTMLDivElement;
    clone.classList.add("export-clone");
    clone.style.width = `${dims.width}px`;
    clone.style.height = `${dims.height}px`;
    clone.style.maxWidth = "none";
    clone.style.aspectRatio = `${dims.width} / ${dims.height}`;
    clone.style.position = "fixed";
    clone.style.left = "-20000px";
    clone.style.top = "0";
    clone.style.zIndex = "-1";
    clone.style.overflow = "hidden";
    document.body.appendChild(clone);
    setBusy(type);
    try {
      const { toPng } = await import("html-to-image");
      await Promise.all(Array.from(clone.querySelectorAll("img")).map((image) => image.decode().catch(() => undefined)));
      const dataUrl = await toPng(clone, { pixelRatio: 2, cacheBust: true, backgroundColor: "#f7f3ed" });
      const suffix = type === "mobile" || type === "desktop" ? type : format;
      const safeName = board.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "vision-board";
      if (type === "pdf") {
        const { jsPDF } = await import("jspdf");
        const orientation = dims.width > dims.height ? "landscape" : "portrait";
        const pdf = new jsPDF({ orientation, unit: "px", format: [dims.width, dims.height], compress: true });
        pdf.addImage(dataUrl, "PNG", 0, 0, dims.width, dims.height);
        pdf.save(`${safeName}-${suffix}.pdf`);
      } else {
        const link = document.createElement("a");
        link.download = `${safeName}-${suffix}.png`;
        link.href = dataUrl;
        link.click();
      }
      toast.success(type === "pdf" ? "Your PDF is ready." : "Your high-resolution image is ready.");
    } catch {
      toast.error("Export could not finish. Check the images and try again.");
    } finally {
      clone.remove();
      setBusy("");
    }
  }, [board]);

  useEffect(() => {
    if (!requestedExport || !board) return;
    const timer = window.setTimeout(() => {
      const valid = requestedExport === "pdf" ? "pdf" : requestedExport === "mobile" ? "mobile" : requestedExport === "desktop" ? "desktop" : "png";
      void exportCanvas(valid);
    }, 700);
    return () => window.clearTimeout(timer);
  }, [requestedExport, board, exportCanvas]);

  const moveImage = (from: number, to: number) => {
    if (!board || to < 0 || to >= board.images.length || from === to) return;
    const next = [...board.images];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    persist({ ...board, images: next });
  };

  const removeImage = (id: string) => {
    if (!board) return;
    const image = board.images.find((item) => item.id === id);
    if (image?.assetId) {
      const url = imageUrls[id];
      if (url?.startsWith("blob:")) URL.revokeObjectURL(url);
      void removeAsset(image.assetId);
    }
    setImageUrls((current) => { const copy = { ...current }; delete copy[id]; return copy; });
    persist({ ...board, images: board.images.filter((item) => item.id !== id) });
  };

  const addImages = async (files: FileList | null) => {
    if (!board || !files?.length) return;
    setBusy("upload");
    try {
      const added: BoardImage[] = [];
      for (const file of Array.from(files).slice(0, 4)) {
        if (!file.type.startsWith("image/")) throw new Error("Choose an image file.");
        if (file.size > 4_000_000) throw new Error("Each image must be smaller than 4 MB.");
        const assetId = await putAsset(file);
        added.push({ id: makeId(), category: "Your image", label: file.name.replace(/\.[^.]+$/, "").slice(0, 100), assetId });
      }
      persist({ ...board, images: [...board.images, ...added] });
      toast.success(`${added.length} image${added.length === 1 ? "" : "s"} added to your board.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not add this image.");
    } finally {
      setBusy("");
    }
  };

  const regenerate = async () => {
    if (!board) return;
    setBusy("regenerate");
    try {
      const references = board.preferences.useReferencePhoto
        ? await Promise.all(board.preferences.referencePhotoIds.map(async (id) => {
            const data = await assetToDataUrl(id);
            if (!data) throw new Error("A reference photo could not be found.");
            const [header, base64] = data.split(",");
            return { mimeType: header.match(/data:([^;]+)/)?.[1], base64 };
          }))
        : [];
      const response = await fetch("/api/ai/generate-image", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ answers: board.answers, preferences: board.preferences, references }) });
      const result = await response.json() as { images?: { category: string; label: string; base64: string; mimeType: string }[]; error?: string };
      if (!response.ok || !result.images?.length) throw new Error(result.error || "Images could not be regenerated.");
      const images = await Promise.all(result.images.map(async (image) => {
        const binary = atob(image.base64);
        const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
        return { id: makeId(), category: image.category, label: image.label, assetId: await putAsset(new Blob([bytes], { type: image.mimeType })) };
      }));
      await Promise.all(board.images.flatMap((image) => image.assetId ? [removeAsset(image.assetId)] : []));
      persist({ ...board, images });
      toast.success("Your image collection has been refreshed.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "AI image generation is unavailable. Add an API key to regenerate images.");
    } finally {
      setBusy("");
    }
  };

  if (!board) return <div className="loading-page"><span className="loading-spinner" /> Opening your board…</div>;

  return (
    <div className="board-page">
      <div className="board-topbar"><Link href="/saved" className="back-link"><ArrowLeft size={14} /> My saved boards</Link><div className="board-top-actions"><span className="board-save-state"><Save size={13} /> Saved on this device</span><Button size="sm" variant="secondary" onClick={() => setEditingAnswers((value) => !value)}><Pencil size={13} /> {editingAnswers ? "Close editor" : "Edit answers"}</Button></div></div>
      <div className="board-page-heading"><div><div className="eyebrow"><span className="eyebrow-dot" /> Your vision, in one place</div><h1>Your board is <em>taking shape.</em></h1><p>Everything here can change with you. Make it yours.</p></div><div className="board-export-actions"><Button size="sm" variant="secondary" disabled={Boolean(busy)} onClick={() => void exportCanvas("png")}><Download size={14} /> {busy === "png" ? "Preparing…" : "Download PNG"}</Button><Button size="sm" variant="secondary" disabled={Boolean(busy)} onClick={() => void exportCanvas("pdf")}><FileText size={14} /> {busy === "pdf" ? "Preparing…" : "Download PDF"}</Button><div className="export-dropdown"><Button size="sm" variant="secondary" disabled={Boolean(busy)}><Download size={14} /> Wallpaper <ArrowDown size={12} /></Button><div className="export-dropdown-menu"><button onClick={() => void exportCanvas("mobile")}>Mobile wallpaper</button><button onClick={() => void exportCanvas("desktop")}>Desktop wallpaper</button></div></div></div></div>

      {editingAnswers && <section className="answer-editor"><div className="answer-editor-heading"><div><span>YOUR ANSWERS</span><h2>Keep the vision current.</h2></div><button aria-label="Close answer editor" onClick={() => setEditingAnswers(false)}><X size={17} /></button></div><div className="answer-editor-grid">{questions.map((question) => <label key={question.id}><span>{question.title}</span><textarea value={board.answers[question.id] || ""} maxLength={1200} onChange={(event) => persist({ ...board, answers: { ...board.answers, [question.id]: event.target.value } })} placeholder="Add a thought, or leave it blank…" /></label>)}</div></section>}

      <div className="board-workspace"><section className="board-canvas-area"><div ref={canvasRef} className={`vision-board theme-${paletteThemes[board.preferences.palette] || "beige"} board-format-${board.preferences.format}`} style={{ aspectRatio: `${formatDetails[board.preferences.format].width} / ${formatDetails[board.preferences.format].height}` }}>
          <div className="board-canvas-kicker"><span><Sparkles size={12} /> A vision I’m growing toward</span><span>{new Date(board.createdAt).toLocaleDateString(undefined, { month: "short", year: "numeric" })}</span></div>
          <div className="board-title-block"><span>MY NEXT CHAPTER</span><h2>{board.answers.biggestDream || "A life that feels like mine"}</h2><p>Dream it · Visualise it · Create it</p></div>
          <div className={`board-image-grid image-count-${Math.min(board.images.length, 7)}`}>
            {board.images.slice(0, 7).map((image, index) => <figure className={`board-image-tile tile-${index + 1}`} key={image.id} draggable onDragStart={() => setDraggedIndex(index)} onDragOver={(event) => event.preventDefault()} onDrop={() => { if (draggedIndex !== null) moveImage(draggedIndex, index); setDraggedIndex(null); }}>{(imageUrls[image.id] || image.sourceUrl) ? <Image src={imageUrls[image.id] || image.sourceUrl || ""} alt={image.label || image.category} width={1200} height={900} unoptimized crossOrigin={image.sourceUrl ? "anonymous" : undefined} /> : <span className="missing-image-label">Image unavailable</span>}<figcaption><span>{image.category}</span>{image.demo && <b>SAMPLE IMAGE</b>}</figcaption></figure>)}
            {!board.images.length && <div className="board-empty-image"><Sparkles size={20} /><span>Add an image to begin your collage.</span></div>}
          </div>
          <div className="board-lower"><div className="board-affirmations"><span className="board-small-label">A FEW THINGS TO REMEMBER</span>{board.affirmations.slice(0, 3).map((line, index) => <p key={index}><i>{String(index + 1).padStart(2, "0")}</i>{line}</p>)}</div><div className="board-action"><span className="board-small-label">ONE SMALL STEP</span><p>{board.answers.weeklyStep || board.answers.nextStep || "Choose one kind next step."}</p><span className="board-action-mark">✳</span></div></div>
          <div className="board-canvas-footer"><span>VISIONCRAFT AI</span>{board.images.some((image) => image.demo) && <strong>DEMO MODE · SAMPLE IMAGES</strong>}<span>Made for what matters</span></div>
        </div>
        <p className="canvas-hint"><Sparkles size={13} /> Drag images to rearrange them. Your board saves automatically.</p>
      </section>

      <aside className="board-controls"><div className="control-section"><div className="control-heading"><span>01</span><h3>Name this board</h3></div><input className="board-name-input" value={board.name} maxLength={80} aria-label="Board name" onChange={(event) => persist({ ...board, name: event.target.value })} /></div>
        <div className="control-section"><div className="control-heading"><span>02</span><h3>Make it your own</h3></div><label className="control-label">Colour theme<select value={board.preferences.palette} onChange={(event) => persist({ ...board, preferences: { ...board.preferences, palette: event.target.value as VisionBoard["preferences"]["palette"] } })}><option>Beige and cream</option><option>Black and gold</option><option>White and grey</option><option>Pink and lavender</option><option>Earthy tones</option><option>Pastel</option><option>Let AI decide</option></select></label><label className="control-label">Board dimensions<select value={board.preferences.format} onChange={(event) => persist({ ...board, preferences: { ...board.preferences, format: event.target.value as BoardFormat } })}>{Object.entries(formatDetails).map(([value, detail]) => <option key={value} value={value}>{detail.label}</option>)}</select></label></div>
        <div className="control-section"><div className="control-heading"><span>03</span><h3>Your affirmations</h3></div>{board.affirmations.map((line, index) => <textarea className="board-affirmation-edit" aria-label={`Edit affirmation ${index + 1}`} key={index} value={line} maxLength={180} onChange={(event) => persist({ ...board, affirmations: board.affirmations.map((item, itemIndex) => itemIndex === index ? event.target.value : item) })} />)}</div>
        <div className="control-section"><div className="control-heading"><span>04</span><h3>Shape your collage</h3></div><p className="control-hint">Use the arrows or drag tiles on the canvas to change their order.</p><div className="image-management">{board.images.map((image, index) => <div className="manage-image-row" key={image.id}><div className="manage-image-thumb">{imageUrls[image.id] || image.sourceUrl ? <Image src={imageUrls[image.id] || image.sourceUrl || ""} width={60} height={54} unoptimized alt="" /> : <Sparkles size={14} />}</div><span className="manage-image-name">{image.category}</span><button aria-label={`Move ${image.category} up`} disabled={index === 0} onClick={() => moveImage(index, index - 1)}><ArrowUp size={14} /></button><button aria-label={`Move ${image.category} down`} disabled={index === board.images.length - 1} onClick={() => moveImage(index, index + 1)}><ArrowDown size={14} /></button><button aria-label={`Remove ${image.category}`} onClick={() => removeImage(image.id)}><Trash2 size={14} /></button></div>)}</div><label className="add-image-button"><input type="file" accept="image/*" multiple onChange={(event) => { void addImages(event.target.files); event.currentTarget.value = ""; }} /><ImagePlus size={15} /> {busy === "upload" ? "Adding images…" : "Add your own images"}</label><button className="regenerate-button" disabled={Boolean(busy)} onClick={() => void regenerate()}><RefreshCw size={14} className={busy === "regenerate" ? "spin" : ""} /> {busy === "regenerate" ? "Finding new visuals…" : "Regenerate AI images"}</button>{board.images.some((image) => image.demo) && <p className="demo-explainer">These are sample images, not AI generated. Configure an OpenAI API key to create visuals from your answers.</p>}</div>
      </aside></div>
      <div className="board-bottom-cta"><span>Come back when your vision changes. This space is yours.</span><Button asChild variant="secondary" size="sm"><Link href="/saved">View all saved boards <ArrowRight size={14} /></Link></Button></div>
    </div>
  );
}
