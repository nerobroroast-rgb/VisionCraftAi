import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, Check, Heart, Leaf, MoveUpRight, Sparkles, Stars } from "lucide-react";
import { Button } from "@/components/ui/button";

const gallery = [
  { title: "A slower kind of success", tag: "SPACE TO GROW", image: "photo-1449247709967-d4461a6a6103", size: "gallery-wide" },
  { title: "Somewhere by the sea", tag: "A LITTLE MORE WONDER", image: "photo-1490750967868-88aa4486c946", size: "" },
  { title: "Everyday, with intention", tag: "GENTLE ROUTINES", image: "photo-1506126613408-eca07ce68773", size: "" },
];

export default function HomePage() {
  return (
    <>
      <section className="hero-shell">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot" /> A little clarity for what comes next</div>
          <h1>Your dream life<br /><em>starts with a vision.</em></h1>
          <p className="hero-description">Turn your dreams, goals and aspirations into a beautiful personalised vision board with AI.</p>
          <div className="hero-actions">
            <Button asChild size="lg"><Link href="/create">Create my vision board <ArrowUpRight size={17} /></Link></Button>
            <Link className="text-link" href="#how-it-works">See how it works <ArrowDown size={15} /></Link>
          </div>
          <div className="hero-social"><div className="avatar-stack"><span>J</span><span>M</span><span>A</span><span>+</span></div><span>Make space for what matters to you.</span></div>
          <div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" />
        </div>
        <div className="hero-art" aria-label="A sample vision board collage">
          <div className="hero-art-note"><Sparkles size={14} /> A vision, in progress</div>
          <div className="collage-main-image" role="img" aria-label="Sunlit hillside view" />
          <div className="collage-slice collage-cafe" role="img" aria-label="Warm creative studio" />
          <div className="collage-slice collage-home" role="img" aria-label="Soft, welcoming home" />
          <div className="collage-caption caption-one"><span>THE BIG PICTURE</span><strong>More room to become.</strong></div>
          <div className="collage-caption caption-two"><span>ONE THING AT A TIME</span><strong>Start where you are.</strong></div>
          <div className="collage-sticker"><span>your next<br />chapter</span><Heart size={13} fill="currentColor" /></div>
          <div className="hero-art-foot"><span>01 — 04</span><span>Curated around your vision</span></div>
        </div>
        <div className="hero-bottom-line"><span>Dream it. Visualise it. Create it.</span><span>Scroll to explore <ArrowDown size={14} /></span></div>
      </section>

      <section className="intro-section section-pad">
        <div className="section-kicker">A future that feels like yours</div>
        <div className="intro-grid">
          <h2>Not just a pretty picture.<br /><em>A direction you can feel.</em></h2>
          <div><p>When your goals live somewhere you can see them, they become part of your everyday. VisionCraft helps you gather the ideas, places and small next steps that make a future feel possible.</p><Link href="/about" className="inline-arrow">Our approach <ArrowRight size={15} /></Link></div>
        </div>
      </section>

      <section className="process-section section-pad" id="how-it-works">
        <div className="process-heading"><div><div className="section-kicker">A gentle three-step reset</div><h2>From daydream<br />to <em>direction.</em></h2></div><p>Take a few quiet minutes for yourself.<br />The rest can unfold from there.</p></div>
        <div className="process-steps">
          <article className="process-card"><div className="step-top"><span>01</span><Stars size={19} /></div><div className="step-art step-art-discover"><span className="scribble-line" /><span className="step-tag">YOUR WORDS</span><span className="step-paper">what matters<br />most to me</span></div><h3>Discover</h3><p>Answer simple, thoughtful questions about the life you want to create.</p></article>
          <article className="process-card"><div className="step-top"><span>02</span><Sparkles size={19} /></div><div className="step-art step-art-visualise"><span className="step-sun" /><span className="step-land land-back" /><span className="step-land land-front" /><span className="step-tag">YOUR VISUAL LANGUAGE</span></div><h3>Visualise</h3><p>AI helps shape your aspirations into a collection of relevant visual ideas.</p></article>
          <article className="process-card"><div className="step-top"><span>03</span><MoveUpRight size={19} /></div><div className="step-art step-art-create"><span className="create-board-mini"><span /><span /><span /><span /></span><span className="step-tag">YOUR NEXT CHAPTER</span></div><h3>Create</h3><p>Bring it all together in a personal board, then keep it close wherever you go.</p></article>
        </div>
      </section>

      <section className="feature-section section-pad">
        <div className="feature-visual"><div className="feature-photo" /><div className="feature-card"><span className="feature-card-icon"><Leaf size={15} /></span><span>MY NEXT SMALL STEP</span><strong>Make time for a<br />morning walk.</strong><div className="feature-card-line" /></div><div className="feature-float">a vision with<br /><em>heart in it.</em></div></div>
        <div className="feature-copy"><div className="section-kicker">Beautiful, but grounded</div><h2>Big dreams.<br /><em>Kind next steps.</em></h2><p>Your board is made from the things you care about: the work you want to do, the people you love, a place you long to see, and the next small step that brings it closer.</p><ul className="feature-list"><li><Check size={15} /> Your goals, your words</li><li><Check size={15} /> Visuals shaped around real aspirations</li><li><Check size={15} /> Affirmations that sound like you</li></ul><Button asChild variant="secondary"><Link href="/create">Begin your board <ArrowUpRight size={16} /></Link></Button></div>
      </section>

      <section className="gallery-section section-pad" id="gallery">
        <div className="gallery-heading"><div><div className="section-kicker">A few ways forward</div><h2>Imagine what <em>feels possible.</em></h2></div><Link href="/create" className="inline-arrow">Make yours <ArrowUpRight size={16} /></Link></div>
        <div className="sample-gallery">{gallery.map((item, index) => <article key={item.title} className={`gallery-card ${item.size}`}><div className="gallery-image" style={{ backgroundImage: `url(https://images.unsplash.com/${item.image}?auto=format&fit=crop&w=1200&q=85)` }} /><span className="gallery-index">0{index + 1}</span><div className="gallery-overlay"><span>{item.tag}</span><h3>{item.title}</h3></div></article>)}</div>
        <p className="gallery-caption-note"><span className="demo-dot" /> Sample inspiration only. Your board is shaped around your own goals.</p>
      </section>

      <section className="quote-section"><div className="quote-mark">“</div><blockquote>A vision doesn’t ask you to have it all figured out.<br /><em>It gives you somewhere beautiful to begin.</em></blockquote><span>THE VISIONCRAFT PROMISE</span><div className="quote-ornament">✳</div></section>

      <section className="faq-section section-pad">
        <div className="faq-intro"><div className="section-kicker">A few things you might wonder</div><h2>Good questions<br /><em>for the journey.</em></h2><p>Make your next step feel a little simpler.</p><Link className="inline-arrow" href="/about">A little more about us <ArrowRight size={15} /></Link></div>
        <div className="faq-list">{[
          ["What is a vision board, really?", "A visual reminder of the future you want to move toward. It can hold big hopes, everyday priorities, inspiring images and practical next steps."],
          ["Do I need to know exactly what I want?", "Not at all. The questions are designed to help you explore. You can skip anything that does not feel relevant and change your vision as it grows."],
          ["How does AI help create my board?", "Your answers guide the visual concepts. If you add an OpenAI API key, the app can create original images; without one, it shows clearly labelled sample imagery."],
          ["Can I keep my board private?", "Your boards and answers are stored in this browser. If you choose to generate images with AI, relevant text and any photo you explicitly select are sent to your configured AI provider."],
          ["Can I download and revisit my board?", "Yes. Save it in My boards, then export a high-resolution PNG, PDF, mobile wallpaper or desktop wallpaper whenever you like."],
        ].map(([question, answer]) => <details className="faq-item" key={question}><summary>{question}<span>+</span></summary><p>{answer}</p></details>)}</div>
      </section>

      <section className="closing-cta"><div className="closing-sparkle"><Sparkles size={16} /></div><div className="section-kicker">A moment for your future self</div><h2>What would you like<br />to <em>make room for?</em></h2><p>Start with a thought. Let it become a picture.</p><Button asChild variant="dark" size="lg"><Link href="/create">Create my vision board <ArrowUpRight size={17} /></Link></Button><span className="closing-note">Free to begin · Made to be revisited</span></section>
    </>
  );
}
