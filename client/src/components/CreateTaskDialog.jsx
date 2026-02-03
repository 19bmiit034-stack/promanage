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
    Select, // Kept for Priority/Assignee
    Label,
    makeStyles,
    Spinner,
    Dropdown, // 🟢 NEW: Rich Dropdown
    Option,   // 🟢 NEW: Option component
    shorthands
} from '@fluentui/react-components';

// 🟢 NEW: Import Icons
import { 
    BookOpenRegular, 
    BugRegular, 
    ClipboardTaskRegular 
} from '@fluentui/react-icons';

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
    },
    optionItem: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px'
    }
});

const CreateTaskDialog = ({ open, setOpen, projectId, onTaskCreated, activeSprintId }) => {
    const styles = useStyles();
    
    // Form State
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [priority, setPriority] = useState('MEDIUM');
    const [assigneeId, setAssigneeId] = useState('');
    
    // 🟢 Work Item Type State
    const [type, setType] = useState('STORY'); 
    const [storyPoints, setStoryPoints] = useState(1);
    
    // Data State
    const [members, setMembers] = useState([]);
    const [loadingMembers, setLoadingMembers] = useState(false);
    const [creating, setCreating] = useState(false);

    useEffect(() => {
        if (open) {
            fetchMembers();
            setTitle('');
            setDescription('');
            setPriority('MEDIUM');
            setAssigneeId('');
            setType('STORY');
            setStoryPoints(1);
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
            const payload = {
                title,
                description,
                priority,
                type,
                storyPoints: parseInt(storyPoints, 10) || 0, 
                assigneeId: assigneeId || null,
                sprintId: activeSprintId === 'BACKLOG' ? null : activeSprintId
            };

            const res = await api.post(`/projects/${projectId}/tasks`, payload);
            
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

    // Helper to get display text for the Dropdown input
    const getTypeLabel = (t) => {
        switch(t) {
            case 'STORY': return 'User Story';
            case 'BUG': return 'Bug';
            case 'TASK': return 'Task';
            default: return t;
        }
    };

    return (
        <Dialog open={open} onOpenChange={(e, data) => setOpen(data.open)}>
            <DialogSurface style={{ minWidth: '500px' }}>
                <DialogBody>
                    <DialogTitle>Create New Work Item</DialogTitle>
                    <DialogContent className={styles.content}>
                        
                        {/* Title Input */}
                        <div>
                            <Label required>Title</Label>
                            <Input 
                                value={title} 
                                onChange={(e) => setTitle(e.target.value)} 
                                style={{width: '100%'}}
                                placeholder="e.g. User Login Feature"
                                autoFocus
                            />
                        </div>

                        {/* 🟢 NEW ROW: Rich Dropdown & Story Points */}
                        <div className={styles.row}>
                            <div style={{flex: 1}}>
                                <Label>Work Item Type</Label>
                                <Dropdown
                                    aria-label="Work Item Type"
                                    value={getTypeLabel(type)}
                                    selectedOptions={[type]}
                                    onOptionSelect={(e, data) => setType(data.optionValue)}
                                    style={{ width: '100%', minWidth: '0' }} // minWidth fixes flex layout issues
                                >
                                    <Option value="STORY" text="User Story">
                                        <div className={styles.optionItem}>
                                            <BookOpenRegular style={{ color: '#0078d4' }} /> {/* Azure Blue */}
                                            <span>User Story</span>
                                        </div>
                                    </Option>
                                    <Option value="BUG" text="Bug">
                                        <div className={styles.optionItem}>
                                            <BugRegular style={{ color: '#d13438' }} /> {/* Red */}
                                            <span>Bug</span>
                                        </div>
                                    </Option>
                                    <Option value="TASK" text="Task">
                                        <div className={styles.optionItem}>
                                            <ClipboardTaskRegular style={{ color: '#f2c80f' }} /> {/* Yellow/Gold */}
                                            <span>Task</span>
                                        </div>
                                    </Option>
                                </Dropdown>
                            </div>
                            <div style={{flex: 1}}>
                                <Label>Story Points (Effort)</Label>
                                <Input 
                                    type="number"
                                    min="0"
                                    value={storyPoints} 
                                    onChange={(e) => setStoryPoints(e.target.value)}
                                    style={{width: '100%'}}
                                    placeholder="e.g. 1, 2, 3, 5, 8"
                                />
                            </div>
                        </div>

                        {/* Description Input */}
                        <div>
                            <Label>Description</Label>
                            <Textarea 
                                value={description} 
                                onChange={(e) => setDescription(e.target.value)} 
                                style={{width: '100%', minHeight: '80px'}} 
                                placeholder="Acceptance Criteria or Steps to Reproduce..."
                                resize="vertical"
                            />
                        </div>

                        {/* Priority & Assignee (Kept as Select for simplicity, can upgrade later) */}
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