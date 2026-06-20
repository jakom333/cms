import { LineChart, Line } from 'recharts';
import { useMemo } from 'react';

interface SparklineChartProps {
  prices: number[];
  width?: number;
  height?: number;
  positive: boolean;
}

export default function SparklineChart({
  prices,
  width = 120,
  height = 36,
  positive,
}: SparklineChartProps) {
  const data = useMemo(
    () => prices.map((p) => ({ v: p })),
    [prices]
  );

  if (!prices || prices.length === 0) {
    return (
      <div
        className="skeleton-shimmer"
        style={{ width, height }}
      />
    );
  }

  return (
    <LineChart width={width} height={height} data={data}>
      <Line
        type="monotone"
        dataKey="v"
        stroke={positive ? '#00E5FF' : '#FF4444'}
        strokeWidth={1.5}
        dot={false}
        isAnimationActive
      />
    </LineChart>
  );
}
