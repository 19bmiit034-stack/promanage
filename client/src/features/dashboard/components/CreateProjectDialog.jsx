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
});

const CreateProjectDialog = ({ open, setOpen, onProjectCreated }) => {
  const styles = useStyles();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!name) return;
    
    setLoading(true);
    try {
      const response = await api.post('/projects', { name, description });
      onProjectCreated(response.data); 
      setOpen(false); // Close dialog
      setName('');
      setDescription('');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create project');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(event, data) => setOpen(data.open)}>
      <DialogSurface>
        <DialogBody>
          <DialogTitle>Create New Project</DialogTitle>
          <DialogContent className={styles.content}>
            
            <div className={styles.field}>
              <Label htmlFor="p-name" required>Project Name</Label>
              <Input 
                id="p-name" 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                placeholder="e.g. Mobile App Redesign"
              />
            </div>

            <div className={styles.field}>
              <Label htmlFor="p-desc">Description</Label>
              <Textarea 
                id="p-desc" 
                value={description} 
                onChange={(e) => setDescription(e.target.value)} 
                placeholder="What is this project about?"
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
              disabled={loading || !name}
            >
              {loading ? <Spinner size="tiny" /> : 'Create Project'}
            </Button>
          </DialogActions>
        </DialogBody>
      </DialogSurface>
    </Dialog>
  );
};

export default CreateProjectDialog;