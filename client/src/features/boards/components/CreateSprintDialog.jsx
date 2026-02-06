import React, { useState } from 'react';
import api from '../../../api/axios';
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
  row: {
    display: 'flex',
    gap: '10px'
  }
});

const CreateSprintDialog = ({ open, setOpen, projectId, onSprintCreated }) => {
  const styles = useStyles();
  const [name, setName] = useState('Sprint 1');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [goal, setGoal] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!name || !startDate || !endDate) return;

    setLoading(true);
    try {
      // POST /api/projects/:id/sprints
      const response = await api.post(`/projects/${projectId}/sprints`, {
        name,
        startDate,
        endDate,
        goal
      });
      onSprintCreated(response.data);
      setOpen(false);
      // Reset defaults
      setName('');
      setStartDate('');
      setEndDate('');
      setGoal('');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create sprint');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(event, data) => setOpen(data.open)}>
      <DialogSurface>
        <DialogBody>
          <DialogTitle>Create New Sprint</DialogTitle>
          <DialogContent className={styles.content}>
            
            <div className={styles.field}>
              <Label required>Sprint Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </div>

            <div className={styles.row}>
              <div className={styles.field} style={{flex: 1}}>
                <Label required>Start Date</Label>
                <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              </div>
              <div className={styles.field} style={{flex: 1}}>
                <Label required>End Date</Label>
                <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
              </div>
            </div>

            <div className={styles.field}>
              <Label>Sprint Goal</Label>
              <Textarea 
                value={goal} 
                onChange={(e) => setGoal(e.target.value)} 
                placeholder="What do we want to achieve?"
              />
            </div>

          </DialogContent>
          <DialogActions>
            <DialogTrigger disableButtonEnhancement>
              <Button appearance="secondary">Cancel</Button>
            </DialogTrigger>
            <Button 
              appearance="primary" 
              onClick={handleSubmit}
              disabled={loading || !name || !startDate || !endDate}
            >
              {loading ? <Spinner size="tiny" /> : 'Create Sprint'}
            </Button>
          </DialogActions>
        </DialogBody>
      </DialogSurface>
    </Dialog>
  );
};

export default CreateSprintDialog;