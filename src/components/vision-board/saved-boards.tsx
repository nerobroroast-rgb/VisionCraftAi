"use client";

import Link from "next/link";
import { ArrowRight, Download, Ellipsis, Heart, Plus, Sparkles, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { assetObjectUrl, deleteBoard, getBoards, updateBoard } from "@/lib/storage/client";
import { shortDate } from "@/lib/utils";
import type { VisionBoard } from "@/types/vision";
import { Button } from "@/components/ui/button";

export function SavedBoards() {
  const [boards, setBoards] = useState<VisionBoard[]>([]);
  const [coverUrls, setCoverUrls] = useState<Record<string, string>>({});
  useEffect(() => { queueMicrotask(() => setBoards(getBoards())); }, []);
  useEffect(() => {
    let cancelled = false;
    const created: string[] = [];
    void Promise.all(boards.map(async (board) => {
      const id = board.images[0]?.assetId;
      if (!id) return [board.id, undefined] as const;
      const url = await assetObjectUrl(id);
      if (url) created.push(url);
      return [board.id, url] as const;
    })).then((entries) => {
      if (!cancelled) setCoverUrls(Object.fromEntries(entries.filter((entry): entry is readonly [string, string] => Boolean(entry[1]))));
      else created.forEach(URL.revokeObjectURL);
    });
    return () => { cancelled = true; created.forEach(URL.revokeObjectURL); };
  }, [boards]);

  const rename = (board: VisionBoard) => {
    const entered = window.prompt("Give this board a new name", board.name);
    if (entered === null) return;
    const name = entered.trim().slice(0, 80);
    if (!name) { toast.error("Add a name before saving."); return; }
    const updated = { ...board, name, updatedAt: new Date().toISOString() };
    updateBoard(updated);
    setBoards(getBoards());
    toast.success("Board renamed.");
  };

  const remove = (board: VisionBoard) => {
    if (!window.confirm(`Delete “${board.name}” from this browser? This cannot be undone.`)) return;
    void deleteBoard(board.id).then(() => {
      setBoards(getBoards());
      toast.success("Board deleted.");
    }).catch(() => toast.error("Board deleted, but some local image data could not be removed."));
  };

  return (
    <div className="saved-page"><div className="saved-heading"><div><div className="eyebrow"><span className="eyebrow-dot" /> A little archive of possibility</div><h1>Your saved <em>visions.</em></h1><p>Keep the ideas that matter close. You can return to them whenever you like.</p></div><Button asChild><Link href="/create"><Plus size={15} /> Create a new board</Link></Button></div>
      {!boards.length ? <div className="saved-empty"><div className="saved-empty-mark"><Heart size={22} /></div><span className="section-kicker">A fresh page</span><h2>Your first vision is<br /><em>waiting to take shape.</em></h2><p>Start with a few thoughts, then build a board you can revisit.</p><Button asChild><Link href="/create">Create my first board <ArrowRight size={15} /></Link></Button><div className="saved-empty-art"><span>✳</span><i /><i /><i /></div></div> : <><div className="saved-overview"><span><Sparkles size={14} /> {boards.length} saved vision{boards.length === 1 ? "" : "s"}</span><span>Stored in this browser</span></div><div className="saved-grid">{boards.map((board) => {
        const cover = board.images[0];
        return <article className="saved-card" key={board.id}><Link href={`/preview?id=${board.id}`} className="saved-cover" style={{ backgroundImage: `url(${cover?.sourceUrl || coverUrls[board.id] || ""}), linear-gradient(135deg,#d7c9dc,#d7c5ae)` }}><span>{board.images.some((image) => image.demo) ? "SAMPLE IMAGERY" : `${board.images.length} VISUALS`}</span>{cover?.category && <b>{cover.category}</b>}</Link><div className="saved-card-body"><div className="saved-card-meta"><span>{shortDate(board.updatedAt)}</span><button aria-label={`Rename ${board.name}`} onClick={() => rename(board)}><Ellipsis size={17} /></button></div><h2>{board.name}</h2><p>{board.answers.biggestDream || "A vision in progress"}</p><div className="saved-card-actions"><Button asChild size="sm"><Link href={`/preview?id=${board.id}`}>Open board <ArrowRight size={13} /></Link></Button><div><Link className="saved-download" href={`/preview?id=${board.id}&export=png`} aria-label={`Download ${board.name} as PNG`}><Download size={15} /></Link><button className="saved-delete" onClick={() => remove(board)} aria-label={`Delete ${board.name}`}><Trash2 size={15} /></button></div></div></div></article>;
      })}</div></>}
    </div>
  );
}
