import React from 'react';
import { Card, EmptyState } from '../common';
import RecordCard from './RecordCard';
import './RecordList.css';

const RecordList = ({ records, hasActiveLeader, onUpdateRecord }) => {
  // Sort by date DESC (newest first)
  const sortedRecords = [...records].sort((a, b) => {
    // 解析时间，支持多种格式
    const dateA = new Date(a.event_date.replace('T', ' ').replace(/-/g, '/'));
    const dateB = new Date(b.event_date.replace('T', ' ').replace(/-/g, '/'));
    return dateB - dateA;
  });

  if (!hasActiveLeader) {
    return (
      <Card className="record-list-empty">
        <EmptyState
          icon="👈"
          title="请选择领导"
          description="请先从左侧选择或添加一位领导"
        />
      </Card>
    );
  }

  if (sortedRecords.length === 0) {
    return (
      <Card className="record-list-empty">
        <EmptyState
          icon="📝"
          title="暂无记录"
          description="添加第一条记录吧！"
        />
      </Card>
    );
  }

  return (
    <div className="record-list">
      {sortedRecords.map((record, index) => (
        <RecordCard
          key={record.id}
          record={record}
          index={index}
          onUpdateRecord={onUpdateRecord}
        />
      ))}
    </div>
  );
};

export default RecordList;

