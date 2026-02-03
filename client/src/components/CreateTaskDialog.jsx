import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import {
    Dialog,
    DialogSurface,
    DialogBody,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Input,
    Textarea,
    Select, 
    Label,
    makeStyles,
    Spinner
} from '@fluentui/react-components';

const useStyles = makeStyles({
    content: {
        display: 'flex',
        flexDirection: 'column',
        gap: '15px',
        marginTop: '10px'
    },
    row: {
        display: 'flex',
        gap: '15px'
    }
});

const CreateTaskDialog = ({ open, setOpen, projectId, onTaskCreated, activeSprintId }) => {
    const styles = useStyles();
    
    // Form State
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [priority, setPriority] = useState('MEDIUM');
    const [assigneeId, setAssigneeId] = useState('');
    
    // Data State
    const [members, setMembers] = useState([]);
    const [loadingMembers, setLoadingMembers] = useState(false);
    const [creating, setCreating] = useState(false);

    // Fetch members when dialog opens
    useEffect(() => {
        if (open) {
            fetchMembers();
            // Reset form fields
            setTitle('');
            setDescription('');
            setPriority('MEDIUM');
            setAssigneeId('');
        }
    }, [open, projectId]);

    const fetchMembers = async () => {
        setLoadingMembers(true);
        try {
            const res = await api.get(`/projects/${projectId}/members`);
            setMembers(res.data);
        } catch (err) {
            console.error("Failed to fetch project members");
        } finally {
            setLoadingMembers(false);
        }
    };

    const handleSubmit = async () => {
        if (!title.trim()) return;

        setCreating(true);
        try {
            // Prepare payload
            const payload = {
                title,
                description,
                priority,
                assigneeId: assigneeId || null,
                // If activeSprintId is 'BACKLOG', send null. Otherwise send the ID.
                sprintId: activeSprintId === 'BACKLOG' ? null : activeSprintId
            };

            const res = await api.post(`/projects/${projectId}/tasks`, payload);
            
            // Callback to update parent state (Optimistic update)
            if (onTaskCreated) {
                onTaskCreated(res.data);
            }
            
            setOpen(false);
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to create task');
        } finally {
            setCreating(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={(e, data) => setOpen(data.open)}>
            <DialogSurface style={{ minWidth: '500px' }}>
                <DialogBody>
                    <DialogTitle>Create New Task</DialogTitle>
                    <DialogContent className={styles.content}>
                        
                        {/* Title Input */}
                        <div>
                            <Label required>Title</Label>
                            <Input 
                                value={title} 
                                onChange={(e) => setTitle(e.target.value)} 
                                style={{width: '100%'}}
                                placeholder="e.g. Fix login bug"
                                autoFocus
                            />
                        </div>

                        {/* Description Input */}
                        <div>
                            <Label>Description</Label>
                            <Textarea 
                                value={description} 
                                onChange={(e) => setDescription(e.target.value)} 
                                style={{width: '100%', minHeight: '80px'}} 
                                placeholder="Details about the task..."
                                resize="vertical"
                            />
                        </div>

                        {/* Priority & Assignee Row */}
                        <div className={styles.row}>
                            <div style={{flex: 1}}>
                                <Label>Priority</Label>
                                <Select 
                                    value={priority} 
                                    onChange={(e, data) => setPriority(data.value)}
                                    style={{width: '100%'}}
                                >
                                    <option value="LOW">Low</option>
                                    <option value="MEDIUM">Medium</option>
                                    <option value="HIGH">High</option>
                                    <option value="CRITICAL">Critical</option>
                                </Select>
                            </div>

                            <div style={{flex: 1}}>
                                <Label>Assignee</Label>
                                <Select 
                                    value={assigneeId} 
                                    onChange={(e, data) => setAssigneeId(data.value)}
                                    style={{width: '100%'}}
                                    disabled={loadingMembers}
                                >
                                    <option value="">Unassigned</option>
                                    {members.map(m => (
                                        <option key={m.userId} value={m.userId}>
                                            {m.User?.name || m.User?.email}
                                        </option>
                                    ))}
                                </Select>
                            </div>
                        </div>

                    </DialogContent>
                    <DialogActions>
                        <Button appearance="secondary" onClick={() => setOpen(false)}>Cancel</Button>
                        <Button 
                            appearance="primary" 
                            onClick={handleSubmit} 
                            disabled={creating || !title.trim()}
                        >
                            {creating ? <Spinner size="tiny" /> : 'Create'}
                        </Button>
                    </DialogActions>
                </DialogBody>
            </DialogSurface>
        </Dialog>
    );
};

export default CreateTaskDialog;