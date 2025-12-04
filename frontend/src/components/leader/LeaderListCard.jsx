import React from 'react';
import { Card, Button, EmptyState } from '../common';
import LeaderItem from './LeaderItem';
import './LeaderListCard.css';

const LeaderListCard = ({
  leaders,
  activeLeaderId,
  onSelectLeader,
  onAddLeader,
}) => {
  return (
    <Card className="leader-list-card">
      <Card.Header>
        <span>领导列表</span>
        <Button
          variant="primary"
          icon
          onClick={onAddLeader}
          title="新增领导"
        >
          +
        </Button>
      </Card.Header>
      <div className="leader-list-content">
        {leaders.length > 0 ? (
          leaders.map((leader) => (
            <LeaderItem
              key={leader.id}
              leader={leader}
              isActive={activeLeaderId === leader.id}
              onClick={() => onSelectLeader(leader.id)}
            />
          ))
        ) : (
          <EmptyState
            icon="👤"
            description="暂无领导，点击 + 添加"
          />
        )}
      </div>
    </Card>
  );
};

export default LeaderListCard;

