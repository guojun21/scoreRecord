import React from 'react';
import { Card } from '../common';
import './ScoreDisplay.css';

const ScoreDisplay = ({ score, leaderName }) => {
  const isPositive = score >= 0;

  return (
    <Card className="score-display-card">
      <Card.Body className="text-center">
        <h4 className="score-display-title">当前印象分</h4>
        <div className={`score-display-value ${isPositive ? 'positive' : 'negative'}`}>
          {isPositive ? '+' : ''}{score}
        </div>
        {leaderName && (
          <p className="score-display-leader">{leaderName}</p>
        )}
      </Card.Body>
    </Card>
  );
};

export default ScoreDisplay;

