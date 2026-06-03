"use client";

import {
  Activity,
  BrainCircuit,
  ChartColumn,
  Database,
  Layers3,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import type { ReactNode } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type ChartType = "bar" | "line" | "pie";

export type AnalyzeChart = {
  title: string;
  type: ChartType;
  xKey: string;
  yKey: string;
  data: Record<string, unknown>[];
};

export type AnalyzeResponse = {
  summary: string;
  columns: string[];
  rowCount: number;
  charts: AnalyzeChart[];
};

type ChartDatum = {
  id: string;
  label: string;
  value: number;
  rawValue: string;
};

type DerivedChart = {
  title: string;
  subtitle: string;
  type: ChartType;
  data: ChartDatum[];
  xKey: string;
  yKey: string;
};

type KpiMetric = {
  title: string;
  value: string;
  detail: string;
  accent: string;
  icon: ReactNode;
};

const CHART_COLORS = [
  "#0f6bff",
  "#22c7f2",
  "#6d5efc",
  "#7c3aed",
  "#0ea5a4",
  "#16a34a",
  "#f59e0b",
];

function formatValue(value: unknown) {
  if (typeof value === "number") {
    return Number.isInteger(value) ? value.toString() : value.toFixed(2);
  }

  if (typeof value === "string") {
    return value;
  }

  if (value == null) {
    return "N/A";
  }

  return String(value);
}

function getNumericValue(value: unknown) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string") {
    const cleaned = value.replace(/[$,%\s,]/g, "");
    const parsed = Number(cleaned);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  return 0;
}

function prettifyLabel(value: string) {
  return value
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function formatMetricNumber(value: number) {
  if (!Number.isFinite(value)) {
    return "N/A";
  }

  return new Intl.NumberFormat("en-US", {
    notation: value >= 10000 ? "compact" : "standard",
    maximumFractionDigits: value >= 100 ? 0 : 2,
  }).format(value);
}

function truncateLabel(label: string, max = 18) {
  if (label.length <= max) {
    return label;
  }

  return `${label.slice(0, max - 3)}...`;
}

function normalizeChartData(chart: AnalyzeChart): ChartDatum[] {
  return chart.data
    .map((item, index) => {
      const rawX = item[chart.xKey];
      const rawY = item[chart.yKey];

      return {
        id: `${chart.title}-${index}`,
        label: formatValue(rawX),
        value: getNumericValue(rawY),
        rawValue: formatValue(rawY),
      };
    })
    .filter((item) => item.label !== "N/A" || item.value !== 0);
}

function chartSubtitle(chart: AnalyzeChart) {
  return `${prettifyLabel(chart.xKey)} vs ${prettifyLabel(chart.yKey)}`;
}

function toDerivedChart(chart: AnalyzeChart): DerivedChart {
  return {
    title: prettifyLabel(chart.title),
    subtitle: chartSubtitle(chart),
    type: chart.type,
    data: normalizeChartData(chart),
    xKey: chart.xKey,
    yKey: chart.yKey,
  };
}

function deriveDonutChart(chart: AnalyzeChart): DerivedChart | null {
  const data = normalizeChartData(chart)
    .filter((item) => item.value > 0)
    .slice(0, 6);

  if (data.length < 2) {
    return null;
  }

  return {
    title: `${prettifyLabel(chart.title)} Share`,
    subtitle: `Derived distribution from ${prettifyLabel(chart.title)}`,
    type: "pie",
    data,
    xKey: chart.xKey,
    yKey: chart.yKey,
  };
}

function getDashboardCharts(charts: AnalyzeChart[]) {
  const available = charts
    .map(toDerivedChart)
    .filter((chart) => chart.data.length > 0);

  const primary =
    available.find((chart) => chart.type === "line") ??
    available.find((chart) => chart.type === "bar") ??
    available[0] ??
    null;

  const secondary =
    available.find(
      (chart) =>
        chart !== primary && (chart.type === "bar" || chart.type === "line")
    ) ??
    available.find((chart) => chart !== primary) ??
    null;

  const distribution =
    available.find((chart) => chart.type === "pie") ??
    charts.map(deriveDonutChart).find(Boolean) ??
    (secondary && secondary.type !== "pie" && secondary.data.length > 1
      ? {
          ...secondary,
          title: `${secondary.title} Share`,
          subtitle: `Derived distribution from ${secondary.title}`,
          type: "pie" as const,
        }
      : null);

  return { primary, secondary, distribution };
}

function getTopItem(chart: DerivedChart | null) {
  if (!chart || chart.data.length === 0) {
    return null;
  }

  return [...chart.data].sort((left, right) => right.value - left.value)[0];
}

function getBestAggregateChart(charts: AnalyzeChart[]) {
  return [...charts]
    .map((chart) => ({ chart, data: normalizeChartData(chart) }))
    .filter(({ data }) => data.length > 0)
    .sort((left, right) => {
      const leftTotal = left.data.reduce((sum, item) => sum + item.value, 0);
      const rightTotal = right.data.reduce((sum, item) => sum + item.value, 0);
      return rightTotal - leftTotal;
    })[0];
}

function deriveKpis(result: AnalyzeResponse, charts: AnalyzeChart[]): KpiMetric[] {
  const strongestChartSet = getBestAggregateChart(charts);
  const strongestChart = strongestChartSet ? toDerivedChart(strongestChartSet.chart) : null;
  const strongestData = strongestChartSet?.data ?? [];
  const total = strongestData.reduce((sum, item) => sum + item.value, 0);
  const average = strongestData.length > 0 ? total / strongestData.length : 0;

  const dashboardCharts = getDashboardCharts(charts);
  const topCategory = getTopItem(dashboardCharts.secondary ?? dashboardCharts.distribution);
  const strongestSegment = getTopItem(dashboardCharts.primary ?? strongestChart);

  return [
    {
      title: strongestChart
        ? `Total ${prettifyLabel(strongestChart.yKey)}`
        : "Rows analyzed",
      value: strongestChart ? formatMetricNumber(total) : formatMetricNumber(result.rowCount),
      detail: strongestChart
        ? `Across ${strongestData.length} tracked points`
        : "Uploaded dataset volume",
      accent: "from-blue-600 via-cyan-500 to-sky-400",
      icon: <TrendingUp className="size-4" />,
    },
    {
      title: "Average value",
      value: strongestChart ? formatMetricNumber(average) : "N/A",
      detail: strongestChart
        ? `Mean ${prettifyLabel(strongestChart.yKey).toLowerCase()} per record`
        : "Not enough numeric data yet",
      accent: "from-indigo-600 via-violet-500 to-purple-400",
      icon: <Activity className="size-4" />,
    },
    {
      title: "Top category",
      value: topCategory ? truncateLabel(topCategory.label, 20) : "Pending",
      detail: topCategory
        ? `${formatMetricNumber(topCategory.value)} leads the comparison`
        : "Appears when category data is available",
      accent: "from-emerald-600 via-teal-500 to-cyan-400",
      icon: <Layers3 className="size-4" />,
    },
    {
      title: "Strongest segment",
      value: strongestSegment ? truncateLabel(strongestSegment.label, 20) : "Pending",
      detail: strongestSegment
        ? `${formatMetricNumber(strongestSegment.value)} is the peak point`
        : "Appears when trend data is available",
      accent: "from-sky-700 via-blue-600 to-indigo-500",
      icon: <Sparkles className="size-4" />,
    },
  ];
}

function ResultHeader({
  rowCount,
  columnCount,
}: {
  rowCount: number;
  columnCount: number;
}) {
  return (
    <Card className="relative overflow-hidden border-slate-200/80 bg-[linear-gradient(135deg,rgba(255,255,255,0.96),rgba(239,246,255,0.94))] shadow-xl shadow-sky-950/5">
      <div className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,rgba(14,165,233,0),rgba(14,165,233,0.8),rgba(99,102,241,0.85),rgba(14,165,233,0))]" />
      <CardHeader className="gap-5 pb-5">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl">
            <Badge className="rounded-full bg-slate-950 text-white hover:bg-slate-950">
              Analysis complete
            </Badge>
            <CardTitle className="mt-4 text-3xl text-slate-950 sm:text-4xl">
              Decision dashboard generated
            </CardTitle>
            <CardDescription className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
              DataFlow AI translated your file into focused business insights.
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-2 lg:max-w-sm lg:justify-end">
            <Badge variant="secondary" className="rounded-full px-3 py-1">
              Rows analyzed: {rowCount.toLocaleString()}
            </Badge>
            <Badge variant="secondary" className="rounded-full px-3 py-1">
              Columns detected: {columnCount}
            </Badge>
            <Badge variant="outline" className="rounded-full border-sky-200 px-3 py-1 text-sky-700">
              AI-assisted analysis
            </Badge>
          </div>
        </div>
      </CardHeader>
    </Card>
  );
}

function KpiCard({ metric }: { metric: KpiMetric }) {
  return (
    <Card className="relative overflow-hidden border-slate-200/75 bg-white/95 shadow-lg shadow-sky-950/5">
      <div
        className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${metric.accent}`}
      />
      <CardContent className="pt-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
              {metric.title}
            </p>
            <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
              {metric.value}
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {metric.detail}
            </p>
          </div>
          <div className="rounded-2xl bg-slate-950 p-2.5 text-white shadow-sm">
            {metric.icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function DashboardPanel({
  title,
  subtitle,
  badge,
  children,
  className = "",
}: {
  title: string;
  subtitle: string;
  badge?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Card
      className={`min-w-0 border-slate-200/80 bg-white/95 shadow-xl shadow-sky-950/5 ${className}`}
    >
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <CardTitle className="text-lg text-slate-950">{title}</CardTitle>
            <CardDescription className="mt-2 leading-6">{subtitle}</CardDescription>
          </div>
          {badge ? (
            <Badge
              variant="outline"
              className="rounded-full border-slate-200 bg-slate-50 text-slate-700"
            >
              {badge}
            </Badge>
          ) : null}
        </div>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function DashboardTooltip() {
  return (
    <Tooltip
      cursor={{ fill: "rgba(148, 163, 184, 0.12)" }}
      contentStyle={{
        borderRadius: "16px",
        border: "1px solid rgba(203, 213, 225, 0.9)",
        boxShadow: "0 16px 40px rgba(15, 23, 42, 0.12)",
        background: "rgba(255,255,255,0.98)",
      }}
      formatter={(value: unknown) => [formatMetricNumber(getNumericValue(value)), "Value"]}
    />
  );
}

function TrendChart({ chart }: { chart: DerivedChart }) {
  return (
    <div className="h-[320px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chart.data} margin={{ top: 12, right: 16, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="rgba(148,163,184,0.22)" strokeDasharray="3 3" />
          <XAxis
            dataKey="label"
            tick={{ fill: "#64748b", fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            minTickGap={20}
          />
          <YAxis
            tick={{ fill: "#64748b", fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            width={50}
          />
          <DashboardTooltip />
          <Legend />
          <Line
            type="monotone"
            dataKey="value"
            stroke="#0f6bff"
            strokeWidth={3}
            dot={{ r: 4, strokeWidth: 0, fill: "#22c7f2" }}
            activeDot={{ r: 6, fill: "#7c3aed" }}
            name={prettifyLabel(chart.yKey)}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function ComparisonChart({ chart }: { chart: DerivedChart }) {
  const isHorizontal = chart.data.length > 4;

  return (
    <div className="h-[250px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chart.data}
          layout={isHorizontal ? "vertical" : "horizontal"}
          margin={{ top: 10, right: 16, left: 0, bottom: 0 }}
        >
          <CartesianGrid stroke="rgba(148,163,184,0.18)" strokeDasharray="3 3" />
          {isHorizontal ? (
            <>
              <XAxis
                type="number"
                tick={{ fill: "#64748b", fontSize: 12 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                type="category"
                dataKey="label"
                width={90}
                tickLine={false}
                axisLine={false}
                tick={{ fill: "#64748b", fontSize: 12 }}
              />
            </>
          ) : (
            <>
              <XAxis
                dataKey="label"
                tick={{ fill: "#64748b", fontSize: 12 }}
                tickLine={false}
                axisLine={false}
                minTickGap={20}
              />
              <YAxis
                tick={{ fill: "#64748b", fontSize: 12 }}
                tickLine={false}
                axisLine={false}
                width={46}
              />
            </>
          )}
          <DashboardTooltip />
          <Bar dataKey="value" radius={[12, 12, 12, 12]} name={prettifyLabel(chart.yKey)}>
            {chart.data.map((item, index) => (
              <Cell
                key={item.id}
                fill={CHART_COLORS[index % CHART_COLORS.length]}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function ShareChart({ chart }: { chart: DerivedChart }) {
  return (
    <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
      <div className="h-[250px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chart.data}
              dataKey="value"
              nameKey="label"
              innerRadius={62}
              outerRadius={92}
              paddingAngle={3}
            >
              {chart.data.map((item, index) => (
                <Cell
                  key={item.id}
                  fill={CHART_COLORS[index % CHART_COLORS.length]}
                />
              ))}
            </Pie>
            <DashboardTooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="space-y-3">
        {chart.data.slice(0, 5).map((item, index) => (
          <div
            key={item.id}
            className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-slate-50/70 px-4 py-3"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span
                className="size-3 rounded-full"
                style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }}
              />
              <span className="truncate font-medium text-slate-700">{item.label}</span>
            </div>
            <span className="shrink-0 text-sm font-semibold text-slate-950">
              {formatMetricNumber(item.value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ExecutiveSummaryCard({ summary }: { summary: string }) {
  return (
    <Card className="overflow-hidden border-indigo-200/80 bg-[linear-gradient(180deg,rgba(238,242,255,0.92),rgba(255,255,255,0.98))] shadow-xl shadow-indigo-950/5">
      <CardHeader className="pb-4">
        <div className="flex items-start gap-4">
          <div className="rounded-2xl bg-indigo-600 p-2.5 text-white shadow-md shadow-indigo-950/15">
            <BrainCircuit className="size-4" />
          </div>
          <div className="min-w-0">
            <CardTitle className="text-xl text-slate-950">
              AI Executive Summary
            </CardTitle>
            <CardDescription className="mt-2 text-sm leading-6 text-slate-600">
              Generated from your instruction and the uploaded dataset
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-3xl border border-white/70 bg-white/80 p-5 shadow-sm">
          <p className="text-[15px] leading-8 text-slate-700">{summary}</p>
        </div>
        <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/70 px-4 py-3 text-sm leading-6 text-emerald-900">
          Use these metrics and trends as an executive snapshot before drilling
          into the raw dataset.
        </div>
      </CardContent>
    </Card>
  );
}

function DatasetMetadata({
  rowCount,
  columns,
}: {
  rowCount: number;
  columns: string[];
}) {
  return (
    <Card className="border-slate-200/80 bg-white/90 shadow-lg shadow-sky-950/5">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-slate-100 p-2.5 text-slate-700">
            <Database className="size-4" />
          </div>
          <div>
            <CardTitle className="text-sm uppercase tracking-[0.18em] text-slate-500">
              Dataset metadata
            </CardTitle>
            <CardDescription className="mt-1">
              Supporting context for the generated dashboard
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/75 p-4">
            <p className="text-sm text-slate-500">Rows analyzed</p>
            <p className="mt-2 text-2xl font-semibold text-slate-950">
              {rowCount.toLocaleString()}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/75 p-4">
            <p className="text-sm text-slate-500">Columns detected</p>
            <p className="mt-2 text-2xl font-semibold text-slate-950">
              {columns.length}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/75 p-4">
            <p className="text-sm text-slate-500">Analysis mode</p>
            <p className="mt-2 text-2xl font-semibold text-slate-950">
              AI-assisted
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {columns.map((column) => (
            <Badge
              key={column}
              variant="secondary"
              className="rounded-full border border-slate-200/80 bg-slate-50 px-3 py-1 text-slate-600"
            >
              {prettifyLabel(column)}
            </Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function EmptyOutputState() {
  return (
    <Card className="overflow-hidden border-dashed border-slate-200/90 bg-white/82 shadow-lg shadow-sky-950/5">
      <CardContent className="flex min-h-80 flex-col items-center justify-center px-6 py-12 text-center">
        <div className="rounded-3xl bg-[linear-gradient(135deg,#e0f2fe,#eef2ff)] p-4 text-sky-700 shadow-sm">
          <ChartColumn className="size-6" />
        </div>
        <h3 className="mt-5 text-2xl font-semibold tracking-tight text-slate-950">
          Your decision dashboard will appear here
        </h3>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
          Upload a supported dataset, define the business question, and generate
          the analysis to reveal KPI cards, charts, and AI-powered insights.
        </p>
      </CardContent>
    </Card>
  );
}

export function LoadingOutputState() {
  return (
    <Card className="overflow-hidden border-slate-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(239,246,255,0.92))] shadow-xl shadow-sky-950/5">
      <CardHeader className="pb-2">
        <div className="flex items-start gap-4">
          <div className="rounded-2xl bg-sky-100 p-3 text-sky-700">
            <Sparkles className="size-5 animate-pulse" />
          </div>
          <div>
            <CardTitle className="text-2xl text-slate-950">
              Analyzing your data with AI...
            </CardTitle>
            <CardDescription className="mt-2 text-base">
              Detecting trends, comparisons and key metrics...
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="rounded-3xl border border-slate-200/70 bg-white/80 p-5"
            >
              <div className="h-3 w-24 animate-pulse rounded-full bg-slate-200" />
              <div className="mt-4 h-10 w-28 animate-pulse rounded-2xl bg-slate-200" />
              <div className="mt-4 h-3 w-full animate-pulse rounded-full bg-slate-100" />
            </div>
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-[1.35fr_0.95fr]">
          <div className="rounded-3xl border border-slate-200/70 bg-white/85 p-6">
            <div className="h-4 w-40 animate-pulse rounded-full bg-slate-200" />
            <div className="mt-5 h-[280px] animate-pulse rounded-3xl bg-[linear-gradient(180deg,#eff6ff,#f8fafc)]" />
          </div>
          <div className="grid gap-6">
            <div className="rounded-3xl border border-slate-200/70 bg-white/85 p-6">
              <div className="h-4 w-32 animate-pulse rounded-full bg-slate-200" />
              <div className="mt-5 h-[160px] animate-pulse rounded-3xl bg-[linear-gradient(180deg,#eef2ff,#f8fafc)]" />
            </div>
            <div className="rounded-3xl border border-indigo-100/80 bg-indigo-50/70 p-6">
              <div className="h-4 w-40 animate-pulse rounded-full bg-indigo-200/70" />
              <div className="mt-5 space-y-3">
                <div className="h-3 w-full animate-pulse rounded-full bg-indigo-100" />
                <div className="h-3 w-11/12 animate-pulse rounded-full bg-indigo-100" />
                <div className="h-3 w-9/12 animate-pulse rounded-full bg-indigo-100" />
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function DashboardOutput({ result }: { result: AnalyzeResponse }) {
  const charts = result.charts ?? [];
  const kpis = deriveKpis(result, charts);
  const { primary, secondary, distribution } = getDashboardCharts(charts);

  return (
    <section className="grid gap-6">
      <ResultHeader
        rowCount={result.rowCount}
        columnCount={result.columns.length}
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {kpis.map((metric) => (
          <KpiCard key={metric.title} metric={metric} />
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.35fr_0.95fr]">
        <div className="min-w-0">
          {primary ? (
            <DashboardPanel
              title={primary.title}
              subtitle={primary.subtitle}
              badge={primary.type === "line" ? "Trend view" : "Primary view"}
              className="h-full"
            >
              {primary.type === "line" ? (
                <TrendChart chart={primary} />
              ) : primary.type === "pie" ? (
                <ShareChart chart={primary} />
              ) : (
                <ComparisonChart chart={primary} />
              )}
            </DashboardPanel>
          ) : (
            <DashboardPanel
              title="Primary chart"
              subtitle="A chart will appear here when the backend returns chart-ready data."
            >
              <div className="flex h-[320px] items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-slate-50/70 text-sm text-slate-500">
                No primary chart data available yet.
              </div>
            </DashboardPanel>
          )}
        </div>

        <div className="grid min-w-0 gap-6">
          {secondary ? (
            <DashboardPanel
              title={secondary.title}
              subtitle={secondary.subtitle}
              badge="Comparison"
            >
              {secondary.type === "pie" ? (
                <ShareChart chart={secondary} />
              ) : secondary.type === "line" ? (
                <TrendChart chart={secondary} />
              ) : (
                <ComparisonChart chart={secondary} />
              )}
            </DashboardPanel>
          ) : (
            <DashboardPanel
              title="Comparison view"
              subtitle="Additional comparisons will render here when more chart data exists."
            >
              <div className="flex h-[250px] items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-slate-50/70 text-sm text-slate-500">
                Waiting for comparison data.
              </div>
            </DashboardPanel>
          )}

          <ExecutiveSummaryCard summary={result.summary} />
        </div>
      </div>

      {distribution ? (
        <DashboardPanel
          title={distribution.title}
          subtitle={distribution.subtitle}
          badge="Distribution"
        >
          <ShareChart chart={distribution} />
        </DashboardPanel>
      ) : null}

      <DatasetMetadata rowCount={result.rowCount} columns={result.columns} />
    </section>
  );
}
