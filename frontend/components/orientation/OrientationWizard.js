"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import ProgressBar from "@/components/orientation/ProgressBar";
import QuestionStep from "@/components/orientation/QuestionStep";
import Button from "@/components/ui/Button";
import { postOrientation } from "@/lib/api";
import { computeOrientationResults, ORIENTATION_RESULT_KEY } from "@/lib/orientation";
import { localized, t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export default function OrientationWizard({
  questionnaire,
  departments,
  programs,
  locale,
  messages,
}) {
  const router = useRouter();
  const questions = questionnaire.questions || [];
  const [started, setStarted] = useState(false);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const question = questions[step];

  const answerArray = useMemo(
    () =>
      Object.entries(answers)
        .filter(([, optionIds]) => optionIds.length > 0)
        .map(([questionId, optionIds]) => ({ questionId, optionIds })),
    [answers],
  );

  const selectOption = (optionId, multiple) => {
    setAnswers((current) => {
      const selected = current[question.id] || [];
      if (multiple) {
        return {
          ...current,
          [question.id]: selected.includes(optionId)
            ? selected.filter((id) => id !== optionId)
            : [...selected, optionId],
        };
      }
      return { ...current, [question.id]: [optionId] };
    });
  };

  const finish = async () => {
    if (answerArray.length === 0) {
      toast.error(t(messages, "orientation.noAnswersText"));
      return;
    }
    setSubmitting(true);
    try {
      let results = null;
      try {
        const remote = await postOrientation(answerArray, locale);
        if (remote?.departments?.length) {
          results = {
            departments: remote.departments.map((entry) => ({
              department:
                departments.find((item) => item.slug === entry.slug) || {
                  slug: entry.slug,
                  name: entry.name,
                  tagline: "",
                  accentColor: "#0f766e",
                },
              score: entry.score,
            })),
            programs: (remote.programs || []).map((entry) => ({
              program:
                programs.find((item) => item.slug === entry.slug) || {
                  slug: entry.slug,
                  title: entry.title,
                },
              score: entry.score,
            })),
            answered: answerArray.length,
          };
        }
      } catch {
        // Local scoring remains available if the API is unreachable.
      }
      results ||= computeOrientationResults(
        answerArray,
        questionnaire,
        departments,
        programs,
      );
      window.sessionStorage.setItem(ORIENTATION_RESULT_KEY, JSON.stringify(results));
      router.push(`/${locale}/orientation/results`);
    } catch {
      toast.error(t(messages, "orientation.submitError"));
      setSubmitting(false);
    }
  };

  if (!started) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-10">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-50 text-brand-700">
          <RotateCcw aria-hidden="true" className="size-6" />
        </span>
        <h2 className="mt-5 text-xl font-extrabold text-brand-950">
          {localized(questionnaire.title, locale)}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          {t(messages, "orientation.optionalNotice")}
        </p>
        <Button onClick={() => setStarted(true)} size="lg" className="mt-6">
          {t(messages, "orientation.start")}
          <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
        </Button>
        <p className="mt-4 text-xs text-slate-400">
          {questions.length} · {t(messages, "common.minutes")}
        </p>
      </div>
    );
  }

  const isLast = step === questions.length - 1;

  return (
    <div className="mx-auto max-w-2xl">
      <ProgressBar
        current={step + 1}
        total={questions.length}
        label={t(messages, "orientation.question", {
          current: step + 1,
          total: questions.length,
        })}
      />

      <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
        <QuestionStep
          question={question}
          selected={answers[question.id] || []}
          onChange={selectOption}
          locale={locale}
          messages={messages}
        />

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => (step === 0 ? setStarted(false) : setStep((value) => value - 1))}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100"
          >
            <ArrowLeft aria-hidden="true" className="size-4 rtl:rotate-180" />
            {t(messages, "common.back")}
          </button>

          <div className="flex items-center gap-2">
            {!isLast ? (
              <>
                <button
                  type="button"
                  onClick={() => setStep((value) => value + 1)}
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-100"
                >
                  {t(messages, "common.skip")}
                </button>
                <Button onClick={() => setStep((value) => value + 1)}>
                  {t(messages, "common.next")}
                  <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
                </Button>
              </>
            ) : (
              <Button onClick={finish} disabled={submitting} className={cn(submitting && "opacity-70")}>
                {submitting ? t(messages, "common.sending") : t(messages, "common.finish")}
              </Button>
            )}
          </div>
        </div>
      </div>

      <p className="mt-4 text-center text-xs text-slate-400">
        {t(messages, "common.optionalData")}
      </p>
    </div>
  );
}
