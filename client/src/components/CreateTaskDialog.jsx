import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import {
  Dialog,
  DialogTrigger,
  DialogSurface,
  DialogTitle,
  DialogBody,
  DialogActions,
  DialogContent,
  Button,
  Input,
  Label,
  Textarea,
  makeStyles,
  Spinner,
  Dropdown,
  Option,
} from '@fluentui/react-components';

const useStyles = makeStyles({
  content: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px',
    marginTop: '10px',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '5px',
  },
});

// 🟢 UPDATE: Accept 'activeSprintId' prop
const CreateTaskDialog = ({ open, setOpen, projectId, onTaskCreated, activeSprintId }) => {
  const styles = useStyles();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!title) return;

    setLoading(true);
    try {
      const payload = {
        title,
        description,
        priority,
        // 🟢 SEND SPRINT ID (If not 'BACKLOG', send the ID)
        sprintId: activeSprintId === 'BACKLOG' ? null : activeSprintId
      };

      const response = await api.post(`/projects/${projectId}/tasks`, payload);
      
      onTaskCreated(response.data); 
      setOpen(false); 
      
      setTitle('');
      setDescription('');
      setPriority('MEDIUM');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create task');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(event, data) => setOpen(data.open)}>
      <DialogSurface>
        <DialogBody>
          <DialogTitle>Create New Task {activeSprintId !== 'BACKLOG' ? '(In Current Sprint)' : '(In Backlog)'}</DialogTitle>
          <DialogContent className={styles.content}>
            
            <div className={styles.field}>
              <Label required>Task Title</Label>
              <Input 
                value={title} 
                onChange={(e) => setTitle(e.target.value)} 
                placeholder="e.g. Fix Login Bug"
              />
            </div>

            <div className={styles.field}>
              <Label>Description</Label>
              <Textarea 
                value={description} 
                onChange={(e) => setDescription(e.target.value)} 
                placeholder="Details about the task..."
                rows={4}
              />
            </div>

            <div className={styles.field}>
              <Label>Priority</Label>
              <Dropdown
                value={priority}
                selectedOptions={[priority]}
                onOptionSelect={(e, data) => setPriority(data.optionValue)}
              >
                <Option value="LOW">Low</Option>
                <Option value="MEDIUM">Medium</Option>
                <Option value="HIGH">High</Option>
              </Dropdown>
            </div>

          </DialogContent>
          <DialogActions>
            <DialogTrigger disableButtonEnhancement>
              <Button appearance="secondary">Cancel</Button>
            </DialogTrigger>
            <Button 
              appearance="primary" 
              onClick={handleSubmit}
              disabled={loading || !title}
            >
              {loading ? <Spinner size="tiny" /> : 'Create Task'}
            </Button>
          </DialogActions>
        </DialogBody>
      </DialogSurface>
    </Dialog>
  );
};

export default CreateTaskDialog;