import Link from "next/link";
import { ArrowUpRight, Heart, Leaf, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AboutPage() {
  return (
    <div className="about-page">
      <section className="about-hero"><div className="eyebrow"><span className="eyebrow-dot" /> The thought behind VisionCraft</div><h1>Make your future<br /><em>a little easier to see.</em></h1><p>VisionCraft is a quiet space to notice what matters, imagine where it could lead, and make a little room for it in your everyday.</p><div className="about-hero-image" role="img" aria-label="Sunlit, quiet landscape" /></section>
      <section className="about-story section-pad"><div><div className="section-kicker">A note on dreaming</div><h2>Clarity can begin<br />with <em>a small question.</em></h2></div><div className="about-prose"><p>We believe the future is easier to move toward when it feels personal. A vision board can help you gather the scenes, values and tiny commitments that make a hopeful idea feel close enough to touch.</p><p>VisionCraft brings a thoughtful questionnaire, AI-assisted imagery and a flexible canvas into one gentle process. You stay in charge of your words, your visuals, and what belongs in your vision.</p><p>There is no perfect version to get right. Your board can shift as you do.</p></div></section>
      <section className="about-values section-pad"><div className="section-kicker">The things we come back to</div><div className="value-grid"><article><span><Heart size={17} /></span><h3>Personal, always</h3><p>Your goals stay in your language. A meaningful vision belongs to the person living it.</p></article><article><span><Leaf size={17} /></span><h3>Gentle by design</h3><p>Skip what does not fit. Take one step at a time. Let your aspirations change.</p></article><article><span><Sparkles size={17} /></span><h3>Useful beauty</h3><p>Inspiration is lovely. A next step makes it something you can carry into the week.</p></article></div></section>
      <section className="about-cta"><h2>Ready to meet your<br /><em>next chapter?</em></h2><Button asChild size="lg"><Link href="/create">Create your board <ArrowUpRight size={16} /></Link></Button></section>
    </div>
  );
}
