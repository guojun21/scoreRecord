import React, { useMemo } from 'react';
import { Card } from '../common';
import './TipsCard.css';

const tips = [
  '记录领导的日常表现，帮助你更好地了解和应对职场关系。',
  '定期回顾记录，发现领导的行为模式和偏好。',
  '保持客观记录，避免主观情绪影响判断。',
  '正负分平衡看待，全面评估领导风格。',
  '及时记录，避免遗忘重要细节。',
];

const TipsCard = () => {
  // Random tip (memoized to prevent re-renders)
  const randomTip = useMemo(() => {
    return tips[Math.floor(Math.random() * tips.length)];
  }, []);

  return (
    <Card className="tips-card" variant="card-accent">
      <Card.Body>
        <p className="tips-card-title">💡 小提示</p>
        <p className="tips-card-content">{randomTip}</p>
      </Card.Body>
    </Card>
  );
};

export default TipsCard;

