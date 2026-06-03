"use client";

import { useMemo, useState } from "react";
import type { DragEvent } from "react";
import {
  AlertCircle,
  ArrowRight,
  BrainCircuit,
  ChartColumn,
  CheckCircle2,
  FileSpreadsheet,
  FolderUp,
  LoaderCircle,
  Upload,
} from "lucide-react";

import {
  DashboardOutput,
  EmptyOutputState,
  LoadingOutputState,
  type AnalyzeResponse,
} from "@/components/landing/results-dashboard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

const ACCEPTED_EXTENSIONS = [".xlsx", ".xls", ".csv", ".txt"];

const workflowSteps = [
  {
    title: "Attach file",
    description: "Upload your dataset.",
    icon: FolderUp,
  },
  {
    title: "Define goal",
    description: "Describe what you need.",
    icon: BrainCircuit,
  },
  {
    title: "Generate dashboard",
    description: "Review charts and insights.",
    icon: ChartColumn,
  },
];

const heroBars = [36, 48, 44, 66, 58, 82, 64];

function isAcceptedFile(file: File) {
  const name = file.name.toLowerCase();
  return ACCEPTED_EXTENSIONS.some((extension) => name.endsWith(extension));
}

function HeroPreview() {
  return (
    <Card className="relative overflow-hidden border-white/70 bg-white/82 shadow-2xl shadow-sky-950/10 backdrop-blur">
      <div className="absolute inset-x-0 top-0 h-24 bg-[radial-gradient(circle_at_top,rgba(56,189,248,0.28),transparent_70%)]" />
      <CardHeader className="relative pb-4">
        <div>
          <Badge className="rounded-full bg-slate-950 text-white hover:bg-slate-950">
            Live workflow
          </Badge>
          <CardTitle className="mt-4 text-xl text-slate-950">
            AI interprets the goal, backend processes the file
          </CardTitle>
          <CardDescription className="mt-2 max-w-md text-sm leading-6">
            Natural language guidance shapes the analysis plan while your
            uploaded dataset powers the real output.
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="grid gap-4 lg:grid-cols-[1.12fr_0.88fr]">
        <Card className="min-w-0 border-slate-200/80 bg-slate-50/80 shadow-none">
          <CardContent className="space-y-4 pt-6">
            <div className="flex h-36 items-end gap-2 rounded-2xl bg-[linear-gradient(180deg,rgba(240,249,255,0.95),rgba(255,255,255,0.72))] p-4">
              {heroBars.map((height, index) => (
                <div
                  key={index}
                  className="flex-1 rounded-t-2xl bg-[linear-gradient(180deg,#0ea5e9,#38bdf8_55%,#7dd3fc)]"
                  style={{ height: `${height}%` }}
                />
              ))}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200/80 bg-white p-3">
                <p className="text-slate-500">Goal</p>
                <p className="mt-1 font-semibold text-slate-900">
                  Monthly trends
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200/80 bg-white p-3">
                <p className="text-slate-500">Output</p>
                <p className="mt-1 font-semibold text-slate-900">
                  Charts + summary
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid min-w-0 gap-4">
          <Card className="border-slate-200/80 bg-slate-50/80 shadow-none">
            <CardContent className="space-y-3 pt-6">
              {[
                ["Attach", "Excel, CSV or TXT file"],
                ["Interpret", "Natural language analysis goal"],
                ["Generate", "Focused dashboard output"],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-white/80 bg-white p-3 text-sm"
                >
                  <span className="font-medium text-slate-700">{label}</span>
                  <span className="text-right text-slate-500">{value}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-slate-200/80 bg-[linear-gradient(180deg,rgba(14,165,233,0.08),rgba(255,255,255,0.94))] shadow-none">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <div className="rounded-full bg-sky-100 p-2 text-sky-700">
                  <BrainCircuit className="size-4" />
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900">AI-guided demo</p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    The page stays lightweight, but the analysis is powered by
                    the backend once you run the demo.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </CardContent>
    </Card>
  );
}

function WorkflowStepper() {
  return (
    <Card className="border-white/70 bg-white/78 shadow-lg shadow-sky-950/5 backdrop-blur">
      <CardContent className="grid gap-4 py-1 lg:grid-cols-3">
        {workflowSteps.map((step, index) => {
          const Icon = step.icon;

          return (
            <div
              key={step.title}
              className="flex items-start gap-4 rounded-2xl border border-slate-100/90 bg-white/70 p-4"
            >
              <div className="rounded-2xl bg-sky-100 p-3 text-sky-700">
                <Icon className="size-4" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium uppercase tracking-[0.18em] text-slate-400">
                    0{index + 1}
                  </span>
                  <Separator
                    orientation="vertical"
                    className="h-4 bg-slate-200"
                  />
                  <p className="font-semibold text-slate-900">{step.title}</p>
                </div>
                <p className="mt-2 text-sm text-slate-600">{step.description}</p>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

function Header() {
  return (
    <header className="relative mx-auto flex w-full max-w-7xl items-center justify-between px-6 pt-6 sm:px-8 lg:px-10">
      <div className="flex items-center gap-3">
        <div className="rounded-2xl bg-slate-950 p-2 text-white shadow-lg shadow-slate-950/10">
          <ChartColumn className="size-5" />
        </div>
        <span className="text-lg font-semibold tracking-tight text-slate-950">
          DataFlow AI
        </span>
      </div>
      <Badge
        variant="outline"
        className="rounded-full border-sky-200 bg-white/80 px-4 py-1 text-sky-700 backdrop-blur"
      >
        Product demo
      </Badge>
    </header>
  );
}

function DemoCard({
  file,
  instruction,
  isDragging,
  isLoading,
  validationMessage,
  errorMessage,
  onInstructionChange,
  onFileChange,
  onGenerate,
  onDragOver,
  onDragLeave,
  onDrop,
}: {
  file: File | null;
  instruction: string;
  isDragging: boolean;
  isLoading: boolean;
  validationMessage: string | null;
  errorMessage: string | null;
  onInstructionChange: (value: string) => void;
  onFileChange: (file: File | null) => void;
  onGenerate: () => void;
  onDragOver: (event: DragEvent<HTMLLabelElement>) => void;
  onDragLeave: () => void;
  onDrop: (event: DragEvent<HTMLLabelElement>) => void;
}) {
  return (
    <Card className="border-white/70 bg-white/88 shadow-xl shadow-sky-950/5 backdrop-blur">
      <CardHeader className="pb-4">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <Badge variant="outline" className="rounded-full">
                Functional demo
              </Badge>
              <CardTitle className="mt-4 text-2xl text-slate-950 sm:text-3xl">
                Upload a file and generate a real dashboard
              </CardTitle>
              <CardDescription className="mt-2 max-w-3xl text-base leading-7">
                AI helps define the analysis plan from your instruction. Your
                file is processed by the backend to generate real charts and
                insights.
              </CardDescription>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 px-4 py-3 text-sm text-slate-600">
              Connected to <span className="font-medium">/api/analyze</span>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {[
              "Natural language analysis goals",
              "Real file-based calculations",
              "Focused dashboard output",
            ].map((item) => (
              <div
                key={item}
                className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/75 px-4 py-3 text-sm text-slate-700"
              >
                <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </CardHeader>

      <CardContent className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="space-y-4">
          <label
            className="block"
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
          >
            <div
              className={`relative flex min-h-72 flex-col items-center justify-center overflow-hidden rounded-3xl border border-dashed p-8 text-center shadow-inner transition-colors ${
                isDragging
                  ? "border-sky-500 bg-sky-50"
                  : "border-sky-300 bg-[linear-gradient(180deg,rgba(240,249,255,0.94),rgba(255,255,255,0.98))]"
              }`}
            >
              <Input
                type="file"
                accept={ACCEPTED_EXTENSIONS.join(",")}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                onChange={(event) =>
                  onFileChange(event.target.files?.[0] ?? null)
                }
              />
              <div className="rounded-full bg-sky-100 p-3 text-sky-700">
                <Upload className="size-5" />
              </div>
              <p className="mt-5 text-xl font-semibold text-slate-900">
                Drag and drop your file
              </p>
              <p className="mt-2 max-w-sm text-sm leading-6 text-slate-600">
                Select an Excel, CSV, or TXT dataset to send to the backend for
                analysis.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {ACCEPTED_EXTENSIONS.map((format) => (
                  <Badge
                    key={format}
                    variant="secondary"
                    className="rounded-full"
                  >
                    {format}
                  </Badge>
                ))}
              </div>
            </div>
          </label>

          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/75 p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-emerald-100 p-2 text-emerald-700">
                <FileSpreadsheet className="size-4" />
              </div>
              <div className="min-w-0">
                <p className="font-medium text-slate-900">Selected file</p>
                <p className="truncate text-sm text-slate-500">
                  {file ? file.name : "No file selected yet"}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <p className="text-sm font-medium text-slate-900">
              Analysis instruction
            </p>
            <Textarea
              value={instruction}
              onChange={(event) => onInstructionChange(event.target.value)}
              placeholder="Example: Show monthly sales trends and top-performing categories."
              className="min-h-72 rounded-3xl border-slate-200 bg-white/92 px-5 py-4 text-base shadow-sm"
            />
          </div>

          {(validationMessage || errorMessage) && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50/80 px-4 py-3 text-sm text-rose-700">
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                <p>{validationMessage ?? errorMessage}</p>
              </div>
            </div>
          )}

          {isLoading && (
            <div className="rounded-2xl border border-sky-200 bg-sky-50/80 p-4">
              <div className="flex items-center gap-3 text-sm text-sky-800">
                <LoaderCircle className="size-4 animate-spin" />
                <span>Analyzing your data with AI...</span>
              </div>
              <p className="mt-2 text-sm text-sky-700">
                Detecting trends, comparisons and key metrics...
              </p>
              <Progress value={65} className="mt-3 h-2" />
            </div>
          )}

          <Button
            size="lg"
            className="w-full rounded-2xl"
            disabled={isLoading}
            onClick={onGenerate}
          >
            {isLoading ? "Analyzing your data with AI..." : "Generate dashboard"}
            {!isLoading && <ArrowRight className="size-4" />}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function HomePage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [instruction, setInstruction] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [validationMessage, setValidationMessage] = useState<string | null>(
    null
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<AnalyzeResponse | null>(null);

  const hasOutput = useMemo(() => result !== null, [result]);

  function handleFileChange(file: File | null) {
    if (!file) {
      setSelectedFile(null);
      return;
    }

    if (!isAcceptedFile(file)) {
      setValidationMessage(
        "Please upload a supported file type: .xlsx, .xls, .csv, or .txt."
      );
      setSelectedFile(null);
      return;
    }

    setValidationMessage(null);
    setErrorMessage(null);
    setSelectedFile(file);
  }

  function handleDragOver(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setIsDragging(true);
  }

  function handleDragLeave() {
    setIsDragging(false);
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setIsDragging(false);
    handleFileChange(event.dataTransfer.files?.[0] ?? null);
  }

  async function handleGenerate() {
    setValidationMessage(null);
    setErrorMessage(null);

    if (!selectedFile) {
      setValidationMessage("Please upload a file before generating a dashboard.");
      return;
    }

    if (!isAcceptedFile(selectedFile)) {
      setValidationMessage(
        "Please upload a supported file type: .xlsx, .xls, .csv, or .txt."
      );
      return;
    }

    if (!instruction.trim()) {
      setValidationMessage(
        "Please describe what you want to analyze before generating the dashboard."
      );
      return;
    }

    const formData = new FormData();
    formData.append("file", selectedFile);
    formData.append("instruction", instruction.trim());

    setIsLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/analyze`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Request failed");
      }

      const data = (await response.json()) as AnalyzeResponse;
      setResult(data);
    } catch {
      setErrorMessage(
        "We couldn't analyze this file. Please check the format and try again."
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[linear-gradient(180deg,#f8fbff_0%,#eef7ff_42%,#ffffff_100%)]">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-[-10rem] top-6 h-80 w-80 rounded-full bg-sky-200/35 blur-3xl" />
        <div className="absolute right-[-10rem] top-16 h-96 w-96 rounded-full bg-cyan-100/55 blur-3xl" />
      </div>

      <Header />

      <section className="relative mx-auto flex w-full max-w-7xl flex-col gap-8 px-6 pb-10 pt-10 sm:px-8 lg:px-10 lg:gap-10 lg:pb-16">
        <div className="grid items-center gap-8 xl:grid-cols-[0.9fr_1.1fr]">
          <div className="max-w-2xl">
            <Badge className="rounded-full bg-sky-100 px-4 py-1 text-sky-700 hover:bg-sky-100">
              Upload. Ask. Generate.
            </Badge>
            <h1 className="mt-5 text-5xl font-semibold tracking-tight text-slate-950 sm:text-6xl">
              Analyze your data without writing formulas.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">
              Upload a spreadsheet, describe your goal, and generate a focused
              dashboard with charts and insights.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button size="lg" className="rounded-2xl px-6">
                Try the demo
                <ArrowRight className="size-4" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="rounded-2xl border-slate-200 bg-white/80 px-6"
              >
                View sample
              </Button>
            </div>
          </div>

          <HeroPreview />
        </div>

        <WorkflowStepper />

        <DemoCard
          file={selectedFile}
          instruction={instruction}
          isDragging={isDragging}
          isLoading={isLoading}
          validationMessage={validationMessage}
          errorMessage={errorMessage}
          onInstructionChange={setInstruction}
          onFileChange={handleFileChange}
          onGenerate={handleGenerate}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        />

        {isLoading ? (
          <LoadingOutputState />
        ) : hasOutput && result ? (
          <DashboardOutput result={result} />
        ) : (
          <EmptyOutputState />
        )}
      </section>
    </main>
  );
}
