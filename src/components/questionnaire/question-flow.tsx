"use client";

import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, Check, CircleHelp, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { questions } from "@/constants/questions";
import { readDraft, writeDraft } from "@/lib/storage/client";
import type { Answers } from "@/types/vision";
import { Button } from "@/components/ui/button";

const answerSchema = z.object({ answer: z.string().max(1200, "Keep your answer under 1,200 characters.") });
const starterAffirmations = ["I can take one thoughtful step at a time.", "My version of success is allowed to be personal.", "I am making room for what matters to me."];
const screenCount = questions.length + 1;

type Draft = { answers?: Answers; affirmations?: string[]; affirmationMode?: "own" | "ai"; currentStep?: number };

export function QuestionFlow() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [answers, setAnswers] = useState<Answers>({});
  const [affirmations, setAffirmations] = useState<string[]>(starterAffirmations);
  const [affirmationMode, setAffirmationMode] = useState<"own" | "ai">("own");
  const [currentStep, setCurrentStep] = useState(0);
  const [generating, setGenerating] = useState(false);
  const [demoAffirmations, setDemoAffirmations] = useState(false);
  const [savedAt, setSavedAt] = useState("");

  const questionIndex = currentStep < 12 ? currentStep : currentStep > 12 ? currentStep - 1 : -1;
  const question = questionIndex >= 0 ? questions[questionIndex] : undefined;
  const stepNumber = currentStep + 1;
  const progress = Math.round((stepNumber / screenCount) * 100);

  const {
    register,
    control,
    getValues,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<{ answer: string }>({
    resolver: zodResolver(answerSchema),
    defaultValues: { answer: "" },
  });
  const answer = useWatch({ control, name: "answer" });
  const savedLabel = savedAt ? `Saved ${savedAt}` : "Saved on this device";

  useEffect(() => {
    const draft = readDraft<Draft>({});
    queueMicrotask(() => {
      setAnswers(draft.answers || {});
      setAffirmations(draft.affirmations?.length === 3 ? draft.affirmations : starterAffirmations);
      setAffirmationMode(draft.affirmationMode || "own");
      setCurrentStep(Math.min(draft.currentStep || 0, screenCount - 1));
      setReady(true);
    });
  }, []);

  useEffect(() => {
    if (!ready) return;
    const savedAnswer = question ? answers[question.id] || "" : "";
    if (getValues("answer") !== savedAnswer) reset({ answer: savedAnswer });
  }, [answers, currentStep, getValues, ready, question, reset]);

  useEffect(() => {
    if (!ready) return;
    const timeout = window.setTimeout(() => {
      try {
        writeDraft({ ...readDraft<Draft>({}), answers, affirmations, affirmationMode, currentStep });
        setSavedAt(new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }));
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Could not save your draft.");
      }
    }, 250);
    return () => window.clearTimeout(timeout);
  }, [answers, affirmations, affirmationMode, currentStep, ready]);

  useEffect(() => {
    if (!ready || !question || answer === undefined) return;
    const timeout = window.setTimeout(() => setAnswers((current) => ({ ...current, [question.id]: answer })), 150);
    return () => window.clearTimeout(timeout);
  }, [answer, question, ready]);

  const goBack = () => setCurrentStep((step) => Math.max(0, step - 1));
  const goForward = () => {
    if (currentStep === screenCount - 1) {
      router.push("/preferences");
      return;
    }
    setCurrentStep((step) => Math.min(screenCount - 1, step + 1));
  };

  const onQuestionContinue = handleSubmit((value) => {
    if (question) setAnswers((current) => ({ ...current, [question.id]: value.answer.trim() }));
    goForward();
  });

  const generateAffirmations = async () => {
    setGenerating(true);
    setDemoAffirmations(false);
    try {
      const response = await fetch("/api/ai/affirmations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      const result = await response.json() as { affirmations?: string[]; error?: string };
      if (!response.ok || !result.affirmations) throw new Error(result.error || "Affirmations could not be generated.");
      setAffirmations(result.affirmations);
      setAffirmationMode("ai");
      toast.success("Your affirmations are ready to edit.");
    } catch (error) {
      setAffirmations([
        "I can move toward what matters in my own time.",
        "Small steps are still part of the bigger picture.",
        "I am allowed to make a future that feels like mine.",
      ]);
      setAffirmationMode("ai");
      setDemoAffirmations(true);
      toast.error(error instanceof Error ? error.message : "AI affirmations are unavailable.");
    } finally {
      setGenerating(false);
    }
  };

  const updateAffirmation = (index: number, value: string) => {
    setAffirmations((current) => current.map((item, itemIndex) => itemIndex === index ? value : item));
  };

  return (
    <div className="questionnaire-page">
      <div className="question-topline"><Link href="/create" className="back-link"><ArrowLeft size={14} /> Exit questions</Link><span className="autosave"><i /> {savedLabel}</span></div>
      <div className="question-progress-meta"><span>YOUR VISION JOURNEY</span><span>STEP {String(stepNumber).padStart(2, "0")} <b>/ {String(screenCount).padStart(2, "0")}</b></span></div>
      <div className="progress-track" role="progressbar" aria-label="Questionnaire progress" aria-valuemin={0} aria-valuemax={screenCount} aria-valuenow={stepNumber}><span style={{ width: `${progress}%` }} /></div>

      <div className="question-card" key={currentStep}>
        {question ? (
          <>
            <div className="question-section-label"><span>{question.section}</span><span>Question {question.number}</span></div>
            <h1>{question.title}</h1>
            <p className="question-hint">{question.hint}</p>
            <form onSubmit={onQuestionContinue}>
              <label className="sr-only" htmlFor={`answer-${question.id}`}>{question.title}</label>
              <textarea id={`answer-${question.id}`} className="answer-textarea" maxLength={1200} placeholder={question.placeholder} {...register("answer")} />
              <div className="answer-meta"><span>{errors.answer?.message || "A sentence or two is plenty."}</span><span>{(answer || "").length} / 1200</span></div>
              <div className="question-tip"><CircleHelp size={15} /><span>There are no wrong answers. You can always come back and edit this later.</span></div>
              <div className="question-nav">
                <Button type="button" variant="ghost" onClick={goBack}><ArrowLeft size={15} /> Previous</Button>
                <div><Button type="button" variant="secondary" onClick={() => { if (question && answer?.trim()) setAnswers((current) => ({ ...current, [question.id]: answer.trim() })); goForward(); }}>Skip for now</Button><Button type="submit">Continue <ArrowRight size={15} /></Button></div>
              </div>
            </form>
          </>
        ) : (
          <>
            <div className="question-section-label"><span>My affirmations</span><span>A reminder for the road</span></div>
            <h1>Choose or write three reminders that feel encouraging and real.</h1>
            <p className="question-hint">Pick words you can believe on an ordinary day, not only a perfect one.</p>
            <div className="affirmation-mode-tabs" role="tablist" aria-label="Affirmation writing method">
              <button type="button" role="tab" aria-selected={affirmationMode === "own"} className={affirmationMode === "own" ? "selected" : ""} onClick={() => { setAffirmationMode("own"); setDemoAffirmations(false); }}>Write my own</button>
              <button type="button" role="tab" aria-selected={affirmationMode === "ai"} className={affirmationMode === "ai" ? "selected" : ""} onClick={generateAffirmations}><Sparkles size={14} /> Generate with AI</button>
            </div>
            <div className="affirmation-fields">{affirmations.map((value, index) => <label className="affirmation-input" key={index}><span>{String(index + 1).padStart(2, "0")}</span><input value={value} maxLength={180} onChange={(event) => updateAffirmation(index, event.target.value)} placeholder={`Reminder ${index + 1}`} aria-label={`Affirmation ${index + 1}`} /></label>)}</div>
            <p className={`affirmation-disclaimer ${demoAffirmations ? "demo-disclaimer" : ""}`}>{generating ? "Finding words that fit your goals…" : demoAffirmations ? "Sample affirmations · demo mode. Add an API key to generate personalised AI affirmations." : affirmationMode === "ai" ? "AI suggestions · edit any line until it sounds like you." : "Your affirmations are yours to shape. You can edit them again on your board."}</p>
            <div className="question-nav affirmation-nav"><Button type="button" variant="ghost" onClick={goBack}><ArrowLeft size={15} /> Previous</Button><Button type="button" onClick={goForward}>Continue <ArrowRight size={15} /></Button></div>
          </>
        )}
      </div>
      <div className="question-bottom-note"><span><Check size={13} /> You’re in control</span><span>Your answers stay in this browser unless you choose AI generation.</span></div>
    </div>
  );
}
