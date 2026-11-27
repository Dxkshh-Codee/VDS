"use client";

import { useState } from "react";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Circle,
  Clock3,
  RefreshCcw,
  RotateCcw,
  ShieldCheck,
  Swords,
  Target,
  TriangleAlert,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DemoNotice } from "@/components/shared/demo-notice";
import { PageHeader } from "@/components/shared/page-header";
import { RelativeTime } from "@/components/shared/relative-time";
import { simulatorDisclaimer, simulatorScenarios } from "@/data/simulator";
import { useAppStore } from "@/store/app-store";
import { DynamicIcon } from "@/components/layout/icon-map";
import { cn } from "@/lib/utils";

const difficultyStyles = {
  Beginner: "success",
  Intermediate: "warning",
  Advanced: "danger",
} as const;

const maxPoints = simulatorScenarios.length * 100;

export function SimulatorView() {
  const answers = useAppStore((state) => state.simulatorAnswers);
  const recordAnswer = useAppStore((state) => state.recordSimulatorAnswer);
  const removeAnswer = useAppStore((state) => state.removeSimulatorAnswer);
  const resetSimulator = useAppStore((state) => state.resetSimulator);

  const firstUnanswered =
    simulatorScenarios.find(
      (scenario) =>
        !answers.some((answer) => answer.scenarioId === scenario.id),
    ) ?? simulatorScenarios[0];

  const [selectedId, setSelectedId] = useState(firstUnanswered.id);
  const [resetOpen, setResetOpen] = useState(false);

  const scenario =
    simulatorScenarios.find((item) => item.id === selectedId) ??
    simulatorScenarios[0];
  const answer = answers.find((item) => item.scenarioId === scenario.id);
  const selectedChoice = scenario.choices.find(
    (choice) => choice.id === answer?.choiceId,
  );
  const correctChoice = scenario.choices.find((choice) => choice.correct)!;

  const completed = answers.length;
  const points = answers.reduce((total, item) => total + item.points, 0);
  const correctCount = answers.filter((item) => item.correct).length;
  const completion = (completed / simulatorScenarios.length) * 100;
  const currentIndex = simulatorScenarios.findIndex(
    (item) => item.id === scenario.id,
  );

  function choose(choiceId: string) {
    if (answer) return;
    const choice = scenario.choices.find((item) => item.id === choiceId);
    if (!choice) return;
    recordAnswer({
      scenarioId: scenario.id,
      choiceId,
      correct: choice.correct,
      points: choice.correct ? 100 : 25,
      answeredAt: new Date().toISOString(),
    });
    if (choice.correct) {
      toast.success("Defensive choice recorded", {
        description: `+100 demo learning points. ${scenario.title} complete.`,
      });
    } else {
      toast.warning("This choice leaves the risk open", {
        description: "Review the outcome and the defensive response below.",
      });
    }
  }

  function nextScenario() {
    const next = simulatorScenarios[(currentIndex + 1) % simulatorScenarios.length];
    setSelectedId(next.id);
    window.setTimeout(() => {
      document
        .getElementById("simulator-stage")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 30);
  }

  function continueLearning() {
    const target =
      simulatorScenarios.find(
        (item) => !answers.some((answer) => answer.scenarioId === item.id),
      ) ?? simulatorScenarios[0];
    setSelectedId(target.id);
    document
      .getElementById("simulator-stage")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Cyber Attack Simulator"
        title="Practice the pause."
        description="Work through six fictional situations and see how one defensive decision can interrupt an attack chain. Educational only — no operational instructions."
        sample
        actions={
          answers.length > 0 ? (
            <Button variant="outline" onClick={() => setResetOpen(true)}>
              <RotateCcw />
              Reset progress
            </Button>
          ) : undefined
        }
      />

      <section className="relative overflow-hidden rounded-2xl bg-[#0c1424] text-white">
        <div className="subtle-grid pointer-events-none absolute inset-0 opacity-30" />
        <div className="pointer-events-none absolute -right-20 -top-24 size-[320px] rounded-full bg-[radial-gradient(circle,rgba(245,158,11,0.16),transparent_65%)]" />
        <div className="relative grid gap-6 p-6 sm:p-8 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="navy" className="gap-1.5">
                <Swords className="size-3 text-amber-300" />
                Interactive learning
              </Badge>
              <span className="text-[10px] text-slate-500">
                Fictional scenarios · local progress
              </span>
            </div>
            <h2 className="mt-4 max-w-xl text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">
              {completed === simulatorScenarios.length
                ? "Course complete. Keep practicing the pause."
                : completed === 0
                  ? "One safer decision at a time."
                  : `${completed} of ${simulatorScenarios.length} scenarios practiced.`}
            </h2>
            <p className="mt-2 max-w-xl text-xs leading-5 text-slate-400">
              Learn to recognize pressure, reused credentials, permission creep, and
              verification gaps — then see how a defensive action breaks the chain.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Button
                variant="secondary"
                size="sm"
                className="bg-white text-slate-900 hover:bg-amber-50"
                onClick={continueLearning}
              >
                {completed === simulatorScenarios.length
                  ? "Review a scenario"
                  : "Continue learning"}
                <ArrowRight />
              </Button>
              <div className="flex items-center gap-2 text-[10px] text-slate-500">
                <Award className="size-3.5 text-amber-300" />
                {points} / {maxPoints} learning points
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 lg:w-[330px]">
            {[
              { label: "Completed", value: `${completed}/6`, icon: Target },
              { label: "Defensive picks", value: `${correctCount}`, icon: ShieldCheck },
              { label: "Points", value: points, icon: Award },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="bg-[#0c1424]/90 p-4">
                  <Icon className="size-3.5 text-slate-500" />
                  <p className="mt-2 font-tabular text-xl font-semibold">{stat.value}</p>
                  <p className="mt-0.5 text-[9px] text-slate-500">{stat.label}</p>
                </div>
              );
            })}
          </div>
        </div>
        <div className="relative h-1 bg-white/[0.04]">
          <div
            className="h-full bg-gradient-to-r from-blue-500 via-violet-500 to-amber-400 transition-all duration-700"
            style={{ width: `${completion}%` }}
          />
        </div>
      </section>

      {completed === simulatorScenarios.length && (
        <DemoNotice
          title={`All six scenarios reviewed · ${correctCount} defensive choice${correctCount === 1 ? "" : "s"}`}
          variant="simulation"
          icon={<Award />}
        >
          Your progress is saved in this browser. Revisit any scenario, try another
          choice, or reset progress to start from a blank demo state.
        </DemoNotice>
      )}

      <div className="grid gap-5 lg:grid-cols-[340px_minmax(0,1fr)]">
        <aside className="min-w-0">
          <Card className="lg:sticky lg:top-[94px]">
            <CardHeader className="flex-row items-center justify-between gap-2 pb-3">
              <div>
                <CardTitle className="text-sm">Learning path</CardTitle>
                <p className="mt-1 text-[10px] text-muted-foreground">
                  6 fictional scenarios
                </p>
              </div>
              <Badge variant="secondary">{Math.round(completion)}%</Badge>
            </CardHeader>
            <CardContent className="pt-0">
              <Progress value={completion} className="mb-3 h-1.5" indicatorClassName="bg-amber-500" />
              <div className="space-y-1">
                {simulatorScenarios.map((item, index) => {
                  const itemAnswer = answers.find(
                    (entry) => entry.scenarioId === item.id,
                  );
                  const active = item.id === scenario.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedId(item.id)}
                      className={cn(
                        "group flex w-full items-start gap-2.5 rounded-lg border p-2.5 text-left transition-all",
                        active
                          ? "border-primary/30 bg-primary/[0.04]"
                          : "border-transparent hover:border-border hover:bg-muted/40",
                      )}
                    >
                      <span
                        className={cn(
                          "mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg [&_svg]:size-3.5",
                          active
                            ? "bg-primary text-primary-foreground"
                            : "border border-border bg-card text-muted-foreground",
                        )}
                      >
                        <DynamicIcon name={item.icon} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-1.5">
                          <span className="text-[9px] font-medium text-muted-foreground">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <span
                            className={cn(
                              "truncate text-[11px] font-medium",
                              active && "text-primary",
                            )}
                          >
                            {item.title}
                          </span>
                        </span>
                        <span className="mt-0.5 block truncate text-[9px] text-muted-foreground">
                          {item.category} · {item.minutes} min
                        </span>
                      </span>
                      <span className="mt-0.5 shrink-0">
                        {itemAnswer ? (
                          itemAnswer.correct ? (
                            <CheckCircle2 className="size-3.5 text-emerald-500" />
                          ) : (
                            <XCircle className="size-3.5 text-amber-500" />
                          )
                        ) : (
                          <Circle className="size-3.5 text-muted-foreground/30" />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-[9px] text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Clock3 className="size-3" /> About 26 min total
                </span>
                <span>{answers.length} answered</span>
              </div>
            </CardContent>
          </Card>
        </aside>

        <div id="simulator-stage" className="min-w-0 scroll-mt-24">
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-muted/20 px-5 py-3.5 sm:px-6">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={difficultyStyles[scenario.difficulty]}>
                  {scenario.difficulty}
                </Badge>
                <Badge variant="secondary">{scenario.category}</Badge>
                <span className="text-[9px] text-muted-foreground">
                  Scenario {currentIndex + 1} of {simulatorScenarios.length}
                </span>
              </div>
              {answer && (
                <Badge variant={answer.correct ? "success" : "warning"}>
                  {answer.correct ? "Defensive choice" : "Risk left open"}
                  <span className="ml-1 opacity-70">+{answer.points} pts</span>
                </Badge>
              )}
            </div>
            <CardContent className="p-5 sm:p-6">
              <div className="flex items-start gap-3.5">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-300 [&_svg]:size-5">
                  <DynamicIcon name={scenario.icon} />
                </span>
                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    Fictional situation
                  </p>
                  <h2 className="mt-1 text-xl font-semibold tracking-[-0.025em]">
                    {scenario.title}
                  </h2>
                  <p className="mt-2 text-xs leading-6 text-muted-foreground">
                    {scenario.situation}
                  </p>
                </div>
              </div>

              <div className="mt-6 rounded-xl border border-border bg-muted/20 p-4">
                <p className="text-sm font-medium">{scenario.prompt}</p>
                <div className="mt-3 space-y-2">
                  {scenario.choices.map((choice, index) => {
                    const isSelected = answer?.choiceId === choice.id;
                    const isCorrectChoice = choice.correct;
                    const reveal = Boolean(answer);
                    return (
                      <button
                        key={choice.id}
                        type="button"
                        onClick={() => choose(choice.id)}
                        disabled={reveal}
                        className={cn(
                          "group flex w-full items-start gap-3 rounded-lg border p-3 text-left text-xs leading-5 transition-all",
                          !reveal &&
                            "border-border bg-card hover:border-primary/40 hover:bg-primary/[0.02]",
                          reveal &&
                            isCorrectChoice &&
                            "border-emerald-300 bg-emerald-50/60 dark:border-emerald-900 dark:bg-emerald-950/20",
                          reveal &&
                            isSelected &&
                            !isCorrectChoice &&
                            "border-rose-300 bg-rose-50/60 dark:border-rose-900 dark:bg-rose-950/20",
                          reveal &&
                            !isSelected &&
                            !isCorrectChoice &&
                            "border-border bg-card opacity-55",
                        )}
                      >
                        <span
                          className={cn(
                            "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border text-[9px] font-semibold",
                            !reveal &&
                              "border-border bg-muted/40 text-muted-foreground group-hover:border-primary/30 group-hover:text-primary",
                            reveal &&
                              isCorrectChoice &&
                              "border-emerald-300 bg-emerald-100 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200",
                            reveal &&
                              isSelected &&
                              !isCorrectChoice &&
                              "border-rose-300 bg-rose-100 text-rose-700 dark:border-rose-800 dark:bg-rose-900/50 dark:text-rose-200",
                            reveal &&
                              !isSelected &&
                              !isCorrectChoice &&
                              "border-border text-muted-foreground",
                          )}
                        >
                          {String.fromCharCode(65 + index)}
                        </span>
                        <span className="flex-1">{choice.label}</span>
                        {reveal && isCorrectChoice && (
                          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-500" />
                        )}
                        {reveal && isSelected && !isCorrectChoice && (
                          <XCircle className="mt-0.5 size-4 shrink-0 text-rose-500" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {answer && selectedChoice && (
                <div
                  className={cn(
                    "mt-4 rounded-xl border p-4",
                    answer.correct
                      ? "border-emerald-200/80 bg-emerald-50/50 dark:border-emerald-900/60 dark:bg-emerald-950/20"
                      : "border-amber-200/80 bg-amber-50/50 dark:border-amber-900/60 dark:bg-amber-950/20",
                  )}
                >
                  <div className="flex items-start gap-2.5">
                    <span
                      className={cn(
                        "mt-0.5 grid size-6 shrink-0 place-items-center rounded-md",
                        answer.correct
                          ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/60 dark:text-emerald-300"
                          : "bg-amber-100 text-amber-600 dark:bg-amber-900/60 dark:text-amber-300",
                      )}
                    >
                      {answer.correct ? (
                        <ShieldCheck className="size-3.5" />
                      ) : (
                        <TriangleAlert className="size-3.5" />
                      )}
                    </span>
                    <div>
                      <p className="text-xs font-semibold">
                        {answer.correct ? "Safer decision" : "What happens next"}
                      </p>
                      <p className="mt-1 text-xs leading-5 text-muted-foreground">
                        {selectedChoice.outcome}
                      </p>
                      <p className="mt-2 text-[11px] leading-5 text-muted-foreground">
                        {selectedChoice.explanation}
                      </p>
                    </div>
                  </div>
                  {!answer.correct && (
                    <div className="mt-3 rounded-lg border border-emerald-200/70 bg-emerald-50/60 p-2.5 text-[10px] leading-4 text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200">
                      <span className="font-semibold">Safer response: </span>
                      {correctChoice.label}
                    </div>
                  )}
                </div>
              )}

              <div className="mt-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    How the defense interrupts this fictional chain
                  </h3>
                  <Badge variant="outline" className="border-dashed">
                    Educational diagram
                  </Badge>
                </div>
                <div className="flex flex-col gap-2 md:flex-row md:items-stretch">
                  {scenario.chain.map((step, index) => (
                    <div key={step.id} className="flex flex-1 items-center gap-2">
                      <div
                        className={cn(
                          "flex min-h-[96px] flex-1 flex-col rounded-lg border p-3",
                          step.defensive
                            ? "border-emerald-200 bg-emerald-50/60 dark:border-emerald-900/60 dark:bg-emerald-950/20"
                            : "border-border bg-muted/20",
                        )}
                      >
                        <div className="flex items-center gap-1.5">
                          {step.defensive ? (
                            <ShieldCheck className="size-3.5 text-emerald-500" />
                          ) : (
                            <span className="grid size-4 place-items-center rounded-full bg-muted text-[8px] font-semibold text-muted-foreground">
                              {index + 1}
                            </span>
                          )}
                          <p
                            className={cn(
                              "text-[9px] font-semibold uppercase tracking-[0.06em]",
                              step.defensive
                                ? "text-emerald-700 dark:text-emerald-300"
                                : "text-muted-foreground",
                            )}
                          >
                            {step.defensive ? "Defense" : "Attack step"}
                          </p>
                        </div>
                        <p className="mt-1.5 text-[10px] font-medium leading-4">
                          {step.label}
                        </p>
                        <p className="mt-0.5 text-[9px] leading-4 text-muted-foreground">
                          {step.description}
                        </p>
                      </div>
                      {index < scenario.chain.length - 1 && (
                        <ArrowRight className="hidden size-3 shrink-0 text-muted-foreground/40 md:block" />
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 rounded-xl border border-blue-200/70 bg-blue-50/40 p-4 dark:border-blue-900/50 dark:bg-blue-950/20">
                <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-blue-900 dark:text-blue-200">
                  <ShieldCheck className="size-3.5" />
                  Defensive response
                </p>
                <p className="mt-1.5 text-xs leading-5 text-blue-900/80 dark:text-blue-100/80">
                  {scenario.defense}
                </p>
              </div>

              <div className="mt-5 flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[9px] text-muted-foreground">
                  {answer ? (
                    <>
                      Recorded <RelativeTime date={answer.answeredAt} /> · Saved
                      locally
                    </>
                  ) : (
                    "Choose one response to see the outcome."
                  )}
                </p>
                <div className="flex gap-2">
                  {answer && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        removeAnswer(scenario.id);
                        toast.info("Scenario reset. Try another response.");
                      }}
                    >
                      <RefreshCcw />
                      Try again
                    </Button>
                  )}
                  <Button
                    type="button"
                    size="sm"
                    onClick={nextScenario}
                    disabled={!answer}
                  >
                    Next scenario
                    <ArrowRight />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <DemoNotice title="Educational simulation only" variant="simulation">
        {simulatorDisclaimer}
      </DemoNotice>

      <Dialog open={resetOpen} onOpenChange={setResetOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset simulator progress?</DialogTitle>
            <DialogDescription>
              This clears all six answers and learning points from this browser. The
              dashboard learning score will return to its demo baseline. This cannot
              be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setResetOpen(false)}>
              Keep progress
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                resetSimulator();
                setSelectedId(simulatorScenarios[0].id);
                setResetOpen(false);
                toast.success("Simulator progress reset");
              }}
            >
              <RotateCcw />
              Reset progress
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
