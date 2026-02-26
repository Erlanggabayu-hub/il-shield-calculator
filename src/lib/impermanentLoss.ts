/**
 * Impermanent Loss Calculation Engine
 *
 * IL Formula (for a 50/50 constant-product AMM):
 *   IL = 2 * sqrt(priceRatio) / (1 + priceRatio) - 1
 *
 * Where priceRatio = (finalPrice_A / initialPrice_A) / (finalPrice_B / initialPrice_B)
 *
 * This measures the divergence between the two assets. If both move proportionally,
 * priceRatio = 1 and IL = 0.
 */

export interface ILResult {
  /** The relative price change ratio between token A and token B */
  priceRatio: number;
  /** Impermanent loss as a decimal (e.g., -0.05 = 5% loss) */
  ilPercentage: number;
  /** Absolute IL percentage (always positive, for display) */
  ilAbsolute: number;
  /** Dollar value of the LP position */
  lpValue: number;
  /** Dollar value if you had simply held both tokens */
  holdValue: number;
  /** Dollar difference (LP - Hold), negative means IL cost you money */
  ilDollar: number;
}

/**
 * Calculates the impermanent loss percentage for a given price ratio.
 * Returns a value between -1 and 0 (0 = no loss, -1 = total loss).
 */
export function calculateILFromRatio(priceRatio: number): number {
  if (priceRatio <= 0) return 0;
  return (2 * Math.sqrt(priceRatio)) / (1 + priceRatio) - 1;
}

/**
 * Full IL calculation given initial/final prices and liquidity.
 */
export function calculateImpermanentLoss(
  initialPriceA: number,
  initialPriceB: number,
  finalPriceA: number,
  finalPriceB: number,
  liquidityUSD: number
): ILResult {
  const changeA = finalPriceA / initialPriceA;
  const changeB = finalPriceB / initialPriceB;

  // Price ratio is the relative change of A vs B
  const priceRatio = changeA / changeB;

  // IL as a fraction (negative number)
  const ilPercentage = calculateILFromRatio(priceRatio);

  // Hold value: if you just held the tokens
  // In a 50/50 pool, you start with half in A and half in B
  const halfLiquidity = liquidityUSD / 2;
  const tokensA = halfLiquidity / initialPriceA;
  const tokensB = halfLiquidity / initialPriceB;
  const holdValue = tokensA * finalPriceA + tokensB * finalPriceB;

  // LP value: holdValue * (1 + IL)
  // More precisely, LP value = holdValue * (2*sqrt(r)) / (1+r) where r = priceRatio
  // But we can derive it from: lpValue = holdValue + holdValue * ilPercentage
  // Actually the correct formula is:
  // LP_value = initialLiquidity * sqrt(changeA * changeB) * 2 / (sqrt(changeA/changeB) + sqrt(changeB/changeA)) ... simplified:
  // LP_value = liquidityUSD * (2 * sqrt(priceRatio)) / (1 + priceRatio) * (changeA + changeB) / 2
  // Simplest correct approach:
  const lpValue = holdValue * (1 + ilPercentage);

  const ilDollar = lpValue - holdValue;

  return {
    priceRatio,
    ilPercentage,
    ilAbsolute: Math.abs(ilPercentage),
    lpValue,
    holdValue,
    ilDollar,
  };
}

/**
 * Generates chart data points showing IL across a range of price ratios.
 */
export interface ChartPoint {
  ratio: number;
  ratioLabel: string;
  ilPercent: number;
  lpValue: number;
  holdValue: number;
}

export function generateILCurveData(
  liquidityUSD: number,
  currentRatio: number,
  points: number = 100
): ChartPoint[] {
  // Generate points from 0.1x to 10x ratio
  const minRatio = 0.05;
  const maxRatio = 10;
  const data: ChartPoint[] = [];

  for (let i = 0; i <= points; i++) {
    const t = i / points;
    // Use logarithmic scale for better distribution
    const ratio = minRatio * Math.pow(maxRatio / minRatio, t);

    const il = calculateILFromRatio(ratio);
    const ilPercent = Math.abs(il) * 100;

    // For the chart, we simulate hold vs LP at this ratio
    const halfLiq = liquidityUSD / 2;
    // Assume token B stays constant, token A changes by `ratio`
    const holdVal = halfLiq * ratio + halfLiq;
    const lpVal = holdVal * (1 + il);

    data.push({
      ratio: Math.round(ratio * 1000) / 1000,
      ratioLabel: `${ratio.toFixed(2)}x`,
      ilPercent: Math.round(ilPercent * 100) / 100,
      lpValue: Math.round(lpVal * 100) / 100,
      holdValue: Math.round(holdVal * 100) / 100,
    });
  }

  // Ensure the current ratio is included as a data point
  const il = calculateILFromRatio(currentRatio);
  const halfLiq = liquidityUSD / 2;
  const holdVal = halfLiq * currentRatio + halfLiq;
  const lpVal = holdVal * (1 + il);

  const currentPoint: ChartPoint = {
    ratio: Math.round(currentRatio * 1000) / 1000,
    ratioLabel: `${currentRatio.toFixed(2)}x`,
    ilPercent: Math.round(Math.abs(il) * 100 * 100) / 100,
    lpValue: Math.round(lpVal * 100) / 100,
    holdValue: Math.round(holdVal * 100) / 100,
  };

  // Insert and sort
  data.push(currentPoint);
  data.sort((a, b) => a.ratio - b.ratio);

  return data;
}

/**
 * Formats a number as USD currency.
 */
export function formatUSD(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

/**
 * Formats a percentage.
 */
export function formatPercent(value: number, decimals: number = 2): string {
  return `${value.toFixed(decimals)}%`;
}