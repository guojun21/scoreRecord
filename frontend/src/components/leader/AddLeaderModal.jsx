import React, { useState } from 'react';
import { Button, Input } from '../common';
import Modal from '../Modal';
import './AddLeaderModal.css';

const AddLeaderModal = ({ isOpen, onClose, onSubmit }) => {
  const [name, setName] = useState('');
  const [position, setPosition] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSubmit({ name: name.trim(), position: position.trim() });
    setName('');
    setPosition('');
  };

  const handleClose = () => {
    setName('');
    setPosition('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="新增领导">
      <form onSubmit={handleSubmit}>
        <Modal.Body>
          <Input
            label="姓名"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="请输入领导姓名"
            required
            containerClassName="form-group"
          />
          <Input
            label="职位"
            value={position}
            onChange={(e) => setPosition(e.target.value)}
            placeholder="请输入职位（可选）"
            containerClassName="form-group"
          />
        </Modal.Body>
        <Modal.Footer>
          <Button type="button" variant="secondary" onClick={handleClose}>
            取消
          </Button>
          <Button type="submit" variant="primary">
            保存
          </Button>
        </Modal.Footer>
      </form>
    </Modal>
  );
};

export default AddLeaderModal;

