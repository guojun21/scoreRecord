import React from 'react';
import { Card } from '../common';
import StatItem from './StatItem';
import TrendBar from './TrendBar';
import './StatsCard.css';

const StatsCard = ({ records }) => {
  const totalRecords = records.length;
  const positiveCount = records.filter((r) => r.score_change > 0).length;
  const negativeCount = records.filter((r) => r.score_change < 0).length;

  // Calculate trend (average of last 5 records)
  const recentRecords = records.slice(-5);
  const recentAvg =
    recentRecords.length > 0
      ? recentRecords.reduce((sum, r) => sum + r.score_change, 0) / recentRecords.length
      : 0;

  return (
    <Card className="stats-card">
      <Card.Body>
        <h3 className="stats-card-title">📊 统计概览</h3>

        <div className="stats-card-grid">
          <StatItem value={totalRecords} label="总记录数" />
          <StatItem value={positiveCount} label="加分次数" variant="positive" />
          <StatItem value={negativeCount} label="扣分次数" variant="negative" />
        </div>

        <TrendBar value={recentAvg} />
      </Card.Body>
    </Card>
  );
};

export default StatsCard;

