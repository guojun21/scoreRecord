import React, { useState, useEffect } from 'react';
import { api } from './api';
import {
  // Layout
  Navbar,
  Footer,
  PageContainer,
  Dashboard,
  // Leader
  ScoreDisplay,
  LeaderListCard,
  LeaderActions,
  AddLeaderModal,
  // Record
  RecordForm,
  RecordList,
  // Chart
  ScoreChart,
  // Stats
  StatsCard,
  TipsCard,
} from './components';
import './App.css';


// localStorage key
const LAYOUT_STORAGE_KEY = 'scoreRecord_gridLayout';

function App() {
  // State
  const [leaders, setLeaders] = useState([]);
  const [activeLeaderId, setActiveLeaderId] = useState(null);
  const [records, setRecords] = useState([]);
  const [currentTotal, setCurrentTotal] = useState(0);
  const [isAddingLeader, setIsAddingLeader] = useState(false);
  const [savedLayout, setSavedLayout] = useState(null);

  // 从 localStorage 加载布局
  useEffect(() => {
    try {
      const stored = localStorage.getItem(LAYOUT_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSavedLayout(parsed);
        }
      }
    } catch (e) {
      console.warn('Failed to load layout from localStorage:', e);
    }
  }, []);

  // Effects
  useEffect(() => {
    fetchLeaders();
  }, []);

  useEffect(() => {
    if (activeLeaderId) {
      fetchRecords(activeLeaderId);
    } else {
      setRecords([]);
      setCurrentTotal(0);
    }
  }, [activeLeaderId]);

  // API Calls
  const fetchLeaders = async () => {
    try {
      const data = await api.getLeaders();
      setLeaders(data || []);
      if (!activeLeaderId && data && data.length > 0) {
        setActiveLeaderId(data[0].id);
      } else if (data && data.length === 0) {
        setActiveLeaderId(null);
      }
    } catch (err) {
      console.error('Failed to fetch leaders', err);
    }
  };

  const fetchRecords = async (leaderId) => {
    try {
      const data = await api.getRecords(leaderId);
      setRecords(data.records || []);
      setCurrentTotal(data.current_total_score || 0);
    } catch (err) {
      console.error('Failed to fetch records', err);
    }
  };

  // Handlers
  const handleCreateLeader = async ({ name, position }) => {
    try {
      const data = await api.createLeader(name, position);
      fetchLeaders();
      setActiveLeaderId(data.id);
      setIsAddingLeader(false);
    } catch (err) {
      console.error('Failed to create leader', err);
    }
  };

  const handleDeleteLeader = async () => {
    if (!activeLeaderId) return;
    if (!confirm('确定要移除该领导吗？(数据将保留)')) return;

    try {
      await api.deleteLeader(activeLeaderId);
      const remaining = leaders.filter((l) => l.id !== activeLeaderId);
      setLeaders(remaining);
      setActiveLeaderId(remaining.length > 0 ? remaining[0].id : null);
    } catch (err) {
      console.error('Failed to delete leader', err);
    }
  };

  const handleAddRecord = async ({ date, content, score, images = [] }) => {
    if (!activeLeaderId) return;
    
    try {
      await api.createRecord({
        leaderId: activeLeaderId,
        date,
        content,
        score,
        images,
      });
      fetchRecords(activeLeaderId);
    } catch (err) {
      console.error('Failed to add record', err);
    }
  };

  const handleUpdateRecord = async (recordId, updates) => {
    if (!activeLeaderId) return;
    
    try {
      await api.updateRecord(recordId, updates);
      fetchRecords(activeLeaderId);
    } catch (err) {
      console.error('Failed to update record', err);
      alert('更新记录失败，请重试');
    }
  };

  // 布局变化处理
  const handleLayoutChange = (newLayout) => {
    try {
      localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(newLayout));
      setSavedLayout(newLayout);
    } catch (e) {
      console.warn('Failed to save layout to localStorage:', e);
    }
  };

  // Computed
  const activeLeader = leaders.find((l) => l.id === activeLeaderId);

  // Dashboard items 配置 - 直接定义，不使用 useMemo
  const dashboardItems = [
    {
      id: 'score-display',
      x: 0, y: 0, w: 3, h: 2, minW: 2, minH: 2,
      content: (
        <ScoreDisplay
          score={currentTotal}
          leaderName={activeLeader?.name}
        />
      ),
    },
    {
      id: 'leader-list',
      x: 0, y: 2, w: 3, h: 4, minW: 2, minH: 3,
      content: (
        <LeaderListCard
          leaders={leaders}
          activeLeaderId={activeLeaderId}
          onSelectLeader={setActiveLeaderId}
          onAddLeader={() => setIsAddingLeader(true)}
        />
      ),
    },
    ...(activeLeaderId ? [{
      id: 'leader-actions',
      x: 0, y: 6, w: 3, h: 1, minW: 2, minH: 1,
      content: <LeaderActions onDelete={handleDeleteLeader} />,
    }] : []),
    {
      id: 'record-form',
      x: 3, y: 0, w: 5, h: 3, minW: 3, minH: 2,
      content: (
        <RecordForm
          onSubmit={handleAddRecord}
          disabled={!activeLeaderId}
        />
      ),
    },
    {
      id: 'record-list',
      x: 3, y: 3, w: 5, h: 5, minW: 3, minH: 3,
      content: (
        <RecordList
          records={records}
          hasActiveLeader={!!activeLeaderId}
          onUpdateRecord={handleUpdateRecord}
        />
      ),
    },
    {
      id: 'score-chart',
      x: 8, y: 0, w: 4, h: 3, minW: 3, minH: 2,
      content: <ScoreChart records={records} />,
    },
    {
      id: 'stats-card',
      x: 8, y: 3, w: 4, h: 3, minW: 2, minH: 2,
      content: <StatsCard records={records} />,
    },
    {
      id: 'tips-card',
      x: 8, y: 6, w: 4, h: 2, minW: 2, minH: 1,
      content: <TipsCard />,
    },
  ];

  return (
    <div className="app">
      <Navbar />

      <PageContainer>
        <Dashboard
          items={dashboardItems}
          onLayoutChange={handleLayoutChange}
          savedLayout={savedLayout}
        />
      </PageContainer>

      <Footer />

      <AddLeaderModal
        isOpen={isAddingLeader}
        onClose={() => setIsAddingLeader(false)}
        onSubmit={handleCreateLeader}
      />
    </div>
  );
}

export default App;
