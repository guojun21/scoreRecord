import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Card } from '../common';
import ChartTooltip from './ChartTooltip';
import ChartDot from './ChartDot';
import ChartLegend from './ChartLegend';
import ChartEmpty from './ChartEmpty';
import './ScoreChart.css';

const ScoreChart = ({ records }) => {
  // Prepare chart data
  const chartData = records.map((r) => ({
    date: r.event_date,
    score: r.total_score,
    content: r.content,
  }));

  return (
    <Card className="score-chart-card">
      <div className="score-chart-header">
        <h3 className="score-chart-title">📈 印象分走势</h3>
        <ChartLegend />
      </div>

      <div className="score-chart-wrapper">
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart
              data={chartData}
              margin={{ top: 20, right: 30, left: 0, bottom: 10 }}
            >
              <defs>
                <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#607d8b" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#607d8b" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#4477AA" />
                  <stop offset="50%" stopColor="#66CCEE" />
                  <stop offset="100%" stopColor="#228833" />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#e0e0e0"
                vertical={false}
              />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11, fill: '#90a4ae' }}
                axisLine={{ stroke: '#e0e0e0' }}
                tickLine={false}
                dy={10}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#90a4ae' }}
                axisLine={false}
                tickLine={false}
                dx={-10}
              />
              <Tooltip content={<ChartTooltip />} />
              <Area
                type="monotone"
                dataKey="score"
                stroke="url(#lineGradient)"
                strokeWidth={3}
                fill="url(#colorScore)"
                dot={<ChartDot />}
                activeDot={{
                  r: 8,
                  fill: '#607d8b',
                  stroke: '#fff',
                  strokeWidth: 3,
                }}
                animationDuration={800}
                animationEasing="ease-out"
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <ChartEmpty message="暂无数据，添加记录后显示图表" />
        )}
      </div>
    </Card>
  );
};

export default ScoreChart;

