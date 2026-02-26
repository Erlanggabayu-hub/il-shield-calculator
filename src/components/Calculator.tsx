import { useState, useMemo, useCallback } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceDot,
  Area,
  ComposedChart,
  Legend,
} from "recharts";
import {
  calculateImpermanentLoss,
  generateILCurveData,
  formatUSD,
  formatPercent,
  type ILResult,
} from "../lib/impermanentLoss";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "./ui/Card";
import { Input } from "./ui/Input";
import { Slider } from "./ui/Slider";
import { Button } from "./ui/Button";

interface TokenInputs {
  initialPriceA: string;
  initialPriceB: string;
  finalPriceA: string;
  finalPriceB: string;
  liquidity: string;
}

const DEFAULT_VALUES: TokenInputs = {
  initialPriceA: "2000",
  initialPriceB: "1",
  finalPriceA: "3000",
  finalPriceB: "1",
  liquidity: "10000",
};

function parseNum(val: string): number {
  const n = parseFloat(val);
  return isNaN(n) || n <= 0 ? 0 : n;
}

function StatBlock({
  label,
  value,
  subtext,
  variant = "default",
}: {
  label: string;
  value: string;
  subtext?: string;
  variant?: "default" | "loss" | "gain" | "info";
}) {
  const colorMap = {
    default: "text-surface-100",
    loss: "text-red-400",
    gain: "text-emerald-400",
    info: "text-indigo-400",
  };

  return (
    <div className="space-y-1">
      <p className="text-xs font-medium text-surface-400 uppercase tracking-wider">
        {label}
      </p>
      <p className={`text-xl font-bold tabular-nums ${colorMap[variant]}`}>
        {value}
      </p>
      {subtext && (
        <p className="text-xs text-surface-500">{subtext}</p>
      )}
    </div>
  );
}

interface TooltipPayloadEntry {
  name: string;
  value: number;
  color: string;
  dataKey: string;
}

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipPayloadEntry[];
  label?: string;
}) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="bg-surface-800 border border-surface-600/50 rounded-lg px-4 py-3 shadow-xl">
      <p className="text-xs text-surface-400 mb-2">
        Price Ratio: <span className="text-surface-200 font-medium">{label}</span>
      </p>
      {payload.map((entry, index) => (
        <p key={index} className="text-sm" style={{ color: entry.color }}>
          {entry.name}:{" "}
          <span className="font-semibold tabular-nums">
            {entry.dataKey === "ilPercent"
              ? `${entry.value.toFixed(2)}%`
              : formatUSD(entry.value)}
          </span>
        </p>
      ))}
    </div>
  );
}

type ChartMode = "il" | "value";

export function Calculator() {
  const [inputs, setInputs] = useState<TokenInputs>(DEFAULT_VALUES);
  const [chartMode, setChartMode] = useState<ChartMode>("il");

  const updateInput = useCallback(
    (field: keyof TokenInputs) => (e: React.ChangeEvent<HTMLInputElement>) => {
      setInputs((prev) => ({ ...prev, [field]: e.target.value }));
    },
    []
  );

  const setFinalPriceAFromSlider = useCallback((val: number) => {
    setInputs((prev) => ({ ...prev, finalPriceA: String(val) }));
  }, []);

  const setFinalPriceBFromSlider = useCallback((val: number) => {
    setInputs((prev) => ({ ...prev, finalPriceB: String(val) }));
  }, []);

  const resetToDefaults = useCallback(() => {
    setInputs(DEFAULT_VALUES);
  }, []);

  const result: ILResult | null = useMemo(() => {
    const pA = parseNum(inputs.initialPriceA);
    const pB = parseNum(inputs.initialPriceB);
    const fA = parseNum(inputs.finalPriceA);
    const fB = parseNum(inputs.finalPriceB);
    const liq = parseNum(inputs.liquidity);

    if (pA === 0 || pB === 0 || fA === 0 || fB === 0 || liq === 0) return null;

    return calculateImpermanentLoss(pA, pB, fA, fB, liq);
  }, [inputs]);

  const chartData = useMemo(() => {
    const liq = parseNum(inputs.liquidity);
    if (liq === 0) return [];

    const ratio = result?.priceRatio ?? 1;
    return generateILCurveData(liq, ratio, 120);
  }, [inputs.liquidity, result?.priceRatio]);

  const currentPointIndex = useMemo(() => {
    if (!result || chartData.length === 0) return -1;
    const targetRatio = Math.round(result.priceRatio * 1000) / 1000;
    return chartData.findIndex((p) => p.ratio === targetRatio);
  }, [result, chartData]);

  // Dynamic slider ranges based on initial prices
  const sliderMaxA = Math.max(parseNum(inputs.initialPriceA) * 5, 100);
  const sliderStepA = parseNum(inputs.initialPriceA) > 100 ? 10 : 1;
  const sliderMaxB = Math.max(parseNum(inputs.initialPriceB) * 5, 10);
  const sliderStepB = parseNum(inputs.initialPriceB) >= 1 ? 0.1 : 0.01;

  return (
    <div className="space-y-6">
      {/* Input Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Token Prices Card */}
        <Card>
          <CardHeader>
            <CardTitle>
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-indigo-500" />
                Token Prices
              </span>
            </CardTitle>
            <CardDescription>
              Enter initial and final prices for both tokens in the liquidity pair
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Token A */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-xs font-bold text-white">
                  A
                </div>
                <span className="text-sm font-medium text-surface-200">
                  Token A
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Initial Price"
                  prefix="$"
                  type="number"
                  min="0"
                  step="any"
                  value={inputs.initialPriceA}
                  onChange={updateInput("initialPriceA")}
                  placeholder="0.00"
                />
                <Input
                  label="Final Price"
                  prefix="$"
                  type="number"
                  min="0"
                  step="any"
                  value={inputs.finalPriceA}
                  onChange={updateInput("finalPriceA")}
                  placeholder="0.00"
                />
              </div>
              <Slider
                label="Adjust Final Price A"
                value={parseNum(inputs.finalPriceA) || 0}
                min={0}
                max={sliderMaxA}
                step={sliderStepA}
                onChange={setFinalPriceAFromSlider}
                formatValue={(v) => `$${v.toLocaleString()}`}
              />
            </div>

            {/* Divider */}
            <div className="border-t border-surface-700/50" />

            {/* Token B */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-xs font-bold text-white">
                  B
                </div>
                <span className="text-sm font-medium text-surface-200">
                  Token B
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Initial Price"
                  prefix="$"
                  type="number"
                  min="0"
                  step="any"
                  value={inputs.initialPriceB}
                  onChange={updateInput("initialPriceB")}
                  placeholder="0.00"
                />
                <Input
                  label="Final Price"
                  prefix="$"
                  type="number"
                  min="0"
                  step="any"
                  value={inputs.finalPriceB}
                  onChange={updateInput("finalPriceB")}
                  placeholder="0.00"
                />
              </div>
              <Slider
                label="Adjust Final Price B"
                value={parseNum(inputs.finalPriceB) || 0}
                min={0}
                max={sliderMaxB}
                step={sliderStepB}
                onChange={setFinalPriceBFromSlider}
                formatValue={(v) => `$${v.toLocaleString()}`}
              />
            </div>
          </CardContent>
        </Card>

        {/* Liquidity & Results Card */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  Liquidity Position
                </span>
              </CardTitle>
              <CardDescription>
                Total USD value deposited into the liquidity pool
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                label="Initial Liquidity Provided"
                prefix="$"
                type="number"
                min="0"
                step="any"
                value={inputs.liquidity}
                onChange={updateInput("liquidity")}
                placeholder="10000"
              />
              <div className="flex gap-2">
                <Button variant="secondary" size="sm" onClick={resetToDefaults}>
                  Reset Defaults
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Results Card */}
          <Card className={result ? "ring-1 ring-surface-700/80" : ""}>
            <CardHeader>
              <CardTitle>
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  Calculation Results
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {result ? (
                <div className="grid grid-cols-2 gap-6">
                  <StatBlock
                    label="Impermanent Loss"
                    value={formatPercent(result.ilAbsolute * 100)}
                    subtext="Percentage of value lost vs holding"
                    variant="loss"
                  />
                  <StatBlock
                    label="IL Dollar Amount"
                    value={formatUSD(Math.abs(result.ilDollar))}
                    subtext="Absolute dollar cost of IL"
                    variant="loss"
                  />
                  <StatBlock
                    label="LP Position Value"
                    value={formatUSD(result.lpValue)}
                    subtext="Current value in the pool"
                    variant="info"
                  />
                  <StatBlock
                    label="HODL Value"
                    value={formatUSD(result.holdValue)}
                    subtext="Value if you just held tokens"
                    variant="gain"
                  />
                  <div className="col-span-2 pt-2 border-t border-surface-700/50">
                    <StatBlock
                      label="Price Ratio Change"
                      value={`${result.priceRatio.toFixed(4)}x`}
                      subtext={`Token A moved ${((result.priceRatio - 1) * 100).toFixed(1)}% relative to Token B`}
                      variant="default"
                    />
                  </div>
                </div>
              ) : (
                <div className="text-center py-6">
                  <p className="text-surface-500 text-sm">
                    Enter valid prices and liquidity to see results
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Chart Section */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle>
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-violet-500" />
                  {chartMode === "il"
                    ? "Impermanent Loss Curve"
                    : "LP vs HODL Value Comparison"}
                </span>
              </CardTitle>
              <CardDescription>
                {chartMode === "il"
                  ? "IL percentage as the price ratio between tokens diverges"
                  : "Compare your LP position value against simply holding the tokens"}
              </CardDescription>
            </div>
            <div className="flex gap-1 bg-surface-800 rounded-lg p-1 border border-surface-700/50">
              <button
                onClick={() => setChartMode("il")}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                  chartMode === "il"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-surface-400 hover:text-surface-200"
                }`}
              >
                IL Curve
              </button>
              <button
                onClick={() => setChartMode("value")}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                  chartMode === "value"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-surface-400 hover:text-surface-200"
                }`}
              >
                LP vs HODL
              </button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {chartData.length > 0 ? (
            <div className="h-[360px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                {chartMode === "il" ? (
                  <ComposedChart
                    data={chartData}
                    margin={{ top: 10, right: 30, left: 10, bottom: 10 }}
                  >
                    <defs>
                      <linearGradient id="ilGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#ef4444" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="#ef4444" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <XAxis
                      dataKey="ratioLabel"
                      stroke="#475569"
                      tick={{ fill: "#64748b", fontSize: 11 }}
                      tickLine={false}
                      axisLine={{ stroke: "#334155" }}
                      interval={Math.floor(chartData.length / 8)}
                      label={{
                        value: "Price Ratio",
                        position: "insideBottom",
                        offset: -5,
                        fill: "#64748b",
                        fontSize: 12,
                      }}
                    />
                    <YAxis
                      stroke="#475569"
                      tick={{ fill: "#64748b", fontSize: 11 }}
                      tickLine={false}
                      axisLine={{ stroke: "#334155" }}
                      tickFormatter={(v: number) => `${v}%`}
                      label={{
                        value: "IL %",
                        angle: -90,
                        position: "insideLeft",
                        offset: 10,
                        fill: "#64748b",
                        fontSize: 12,
                      }}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Area
                      type="monotone"
                      dataKey="ilPercent"
                      stroke="transparent"
                      fill="url(#ilGradient)"
                      name="IL %"
                    />
                    <Line
                      type="monotone"
                      dataKey="ilPercent"
                      stroke="#ef4444"
                      strokeWidth={2.5}
                      dot={false}
                      name="IL %"
                      activeDot={{
                        r: 5,
                        stroke: "#ef4444",
                        strokeWidth: 2,
                        fill: "#020617",
                      }}
                    />
                    {currentPointIndex >= 0 && result && (
                      <ReferenceDot
                        x={chartData[currentPointIndex]?.ratioLabel}
                        y={chartData[currentPointIndex]?.ilPercent}
                        r={7}
                        fill="#f59e0b"
                        stroke="#020617"
                        strokeWidth={3}
                      />
                    )}
                  </ComposedChart>
                ) : (
                  <LineChart
                    data={chartData}
                    margin={{ top: 10, right: 30, left: 10, bottom: 10 }}
                  >
                    <XAxis
                      dataKey="ratioLabel"
                      stroke="#475569"
                      tick={{ fill: "#64748b", fontSize: 11 }}
                      tickLine={false}
                      axisLine={{ stroke: "#334155" }}
                      interval={Math.floor(chartData.length / 8)}
                      label={{
                        value: "Price Ratio",
                        position: "insideBottom",
                        offset: -5,
                        fill: "#64748b",
                        fontSize: 12,
                      }}
                    />
                    <YAxis
                      stroke="#475569"
                      tick={{ fill: "#64748b", fontSize: 11 }}
                      tickLine={false}
                      axisLine={{ stroke: "#334155" }}
                      tickFormatter={(v: number) => `$${(v / 1000).toFixed(0)}k`}
                      label={{
                        value: "Value (USD)",
                        angle: -90,
                        position: "insideLeft",
                        offset: 10,
                        fill: "#64748b",
                        fontSize: 12,
                      }}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend
                      verticalAlign="top"
                      height={36}
                      iconType="line"
                      wrapperStyle={{ fontSize: "12px" }}
                    />
                    <Line
                      type="monotone"
                      dataKey="holdValue"
                      stroke="#34d399"
                      strokeWidth={2}
                      dot={false}
                      name="HODL Value"
                      activeDot={{
                        r: 4,
                        stroke: "#34d399",
                        strokeWidth: 2,
                        fill: "#020617",
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="lpValue"
                      stroke="#818cf8"
                      strokeWidth={2}
                      dot={false}
                      name="LP Value"
                      activeDot={{
                        r: 4,
                        stroke: "#818cf8",
                        strokeWidth: 2,
                        fill: "#020617",
                      }}
                    />
                    {currentPointIndex >= 0 && (
                      <>
                        <ReferenceDot
                          x={chartData[currentPointIndex]?.ratioLabel}
                          y={chartData[currentPointIndex]?.holdValue}
                          r={6}
                          fill="#34d399"
                          stroke="#020617"
                          strokeWidth={2}
                        />
                        <ReferenceDot
                          x={chartData[currentPointIndex]?.ratioLabel}
                          y={chartData[currentPointIndex]?.lpValue}
                          r={6}
                          fill="#818cf8"
                          stroke="#020617"
                          strokeWidth={2}
                        />
                      </>
                    )}
                  </LineChart>
                )}
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-[360px] flex items-center justify-center">
              <p className="text-surface-500 text-sm">
                Enter valid inputs to generate the chart
              </p>
            </div>
          )}

          {/* Chart Legend / Info */}
          {result && currentPointIndex >= 0 && (
            <div className="mt-4 flex items-center gap-3 text-xs text-surface-400">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-amber-500" />
                Your current position ({result.priceRatio.toFixed(2)}x ratio)
              </span>
              {chartMode === "il" && (
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-red-500" />
                  IL curve
                </span>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Educational Footer */}
      <Card className="border-surface-700/30 bg-surface-900/40">
        <CardContent className="py-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
            <div>
              <h4 className="font-semibold text-surface-200 mb-1">
                What is Impermanent Loss?
              </h4>
              <p className="text-surface-400 leading-relaxed">
                IL occurs when the price ratio of tokens in a liquidity pool
                changes from when you deposited. The greater the divergence, the
                more IL you experience compared to simply holding.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-surface-200 mb-1">
                The Formula
              </h4>
              <p className="text-surface-400 leading-relaxed">
                For a 50/50 pool:{" "}
                <code className="text-indigo-400 bg-surface-800 px-1.5 py-0.5 rounded text-xs">
                  IL = 2&radic;r / (1+r) - 1
                </code>{" "}
                where r is the price ratio change between tokens. IL is always 0%
                when r = 1.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-surface-200 mb-1">
                Key Insight
              </h4>
              <p className="text-surface-400 leading-relaxed">
                IL is &ldquo;impermanent&rdquo; because if prices return to the
                original ratio, the loss disappears. However, if you withdraw
                while prices are diverged, the loss becomes permanent.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}