import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Check, Clock3, LockKeyhole, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function CreatePage() {
  return (
    <div className="create-page">
      <Link href="/" className="back-link"><ArrowLeft size={15} /> Back to home</Link>
      <div className="create-layout"><div className="create-copy"><div className="eyebrow"><span className="eyebrow-dot" /> Your space to imagine</div><h1>Let’s make your<br /><em>vision feel closer.</em></h1><p>Start with what you hope for. There are no wrong answers, and you can skip anything that does not feel right.</p><Button asChild size="lg"><Link href="/questionnaire">Begin with a few questions <ArrowUpRight size={17} /></Link></Button><div className="create-details"><span><Clock3 size={15} /> About 5 minutes</span><span><LockKeyhole size={15} /> Saved in this browser</span><span><Check size={15} /> Easy to edit later</span></div></div><aside className="create-aside"><div className="create-aside-image" /><div className="create-aside-note"><span><Sparkles size={14} /> A note to self</span><p>“I can make a little space for the life I want.”</p><small>your vision, taking shape</small></div><div className="create-step-count"><span>01 / 04</span><div><i /><i /><i /><i /></div><span>Start wherever you are</span></div></aside></div>
    </div>
  );
}
