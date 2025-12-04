import React from 'react';
import { Card, Button } from '../common';
import './LeaderActions.css';

const LeaderActions = ({ onDelete, disabled = false }) => {
  return (
    <Card className="leader-actions-card">
      <Card.Body>
        <Button
          variant="danger"
          block
          onClick={onDelete}
          disabled={disabled}
        >
          🗑️ 移除该领导
        </Button>
      </Card.Body>
    </Card>
  );
};

export default LeaderActions;

