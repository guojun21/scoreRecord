import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  // Layout
  Navbar,
  Footer,
  PageContainer,
  GridLayout,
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

const API_BASE = 'http://localhost:58231/api';

function App() {
  // State
  const [leaders, setLeaders] = useState([]);
  const [activeLeaderId, setActiveLeaderId] = useState(null);
  const [records, setRecords] = useState([]);
  const [currentTotal, setCurrentTotal] = useState(0);
  const [isAddingLeader, setIsAddingLeader] = useState(false);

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
      const res = await axios.get(`${API_BASE}/leaders`);
      setLeaders(res.data || []);
      if (!activeLeaderId && res.data && res.data.length > 0) {
        setActiveLeaderId(res.data[0].id);
      } else if (res.data && res.data.length === 0) {
        setActiveLeaderId(null);
      }
    } catch (err) {
      console.error('Failed to fetch leaders', err);
    }
  };

  const fetchRecords = async (leaderId) => {
    try {
      const res = await axios.get(`${API_BASE}/records`, {
        params: { leader_id: leaderId },
      });
      setRecords(res.data.records || []);
      setCurrentTotal(res.data.current_total_score || 0);
    } catch (err) {
      console.error('Failed to fetch records', err);
    }
  };

  // Handlers
  const handleCreateLeader = async ({ name, position }) => {
    try {
      const res = await axios.post(`${API_BASE}/leaders`, { name, position });
      fetchLeaders();
      setActiveLeaderId(res.data.id);
      setIsAddingLeader(false);
    } catch (err) {
      console.error('Failed to create leader', err);
    }
  };

  const handleDeleteLeader = async () => {
    if (!activeLeaderId) return;
    if (!confirm('确定要移除该领导吗？(数据将保留)')) return;

    try {
      await axios.delete(`${API_BASE}/leaders/${activeLeaderId}`);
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
      await axios.post(`${API_BASE}/records`, {
        leader_id: activeLeaderId,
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
      await axios.put(`${API_BASE}/records/${recordId}`, updates);
      fetchRecords(activeLeaderId);
    } catch (err) {
      console.error('Failed to update record', err);
      alert('更新记录失败，请重试');
    }
  };

  // Computed
  const activeLeader = leaders.find((l) => l.id === activeLeaderId);

  return (
    <div className="app">
      <Navbar />

      <PageContainer>
        <GridLayout>
          {/* Left Column */}
          <GridLayout.LeftColumn>
            <ScoreDisplay
              score={currentTotal}
              leaderName={activeLeader?.name}
            />
            <LeaderListCard
              leaders={leaders}
              activeLeaderId={activeLeaderId}
              onSelectLeader={setActiveLeaderId}
              onAddLeader={() => setIsAddingLeader(true)}
            />
            {activeLeaderId && (
              <LeaderActions onDelete={handleDeleteLeader} />
            )}
          </GridLayout.LeftColumn>

          {/* Middle Column */}
          <GridLayout.MiddleColumn>
            <RecordForm
              onSubmit={handleAddRecord}
              disabled={!activeLeaderId}
            />
            <RecordList
              records={records}
              hasActiveLeader={!!activeLeaderId}
              onUpdateRecord={handleUpdateRecord}
            />
          </GridLayout.MiddleColumn>

          {/* Right Column */}
          <GridLayout.RightColumn>
            <ScoreChart records={records} />
            <StatsCard records={records} />
            <TipsCard />
          </GridLayout.RightColumn>
        </GridLayout>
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
