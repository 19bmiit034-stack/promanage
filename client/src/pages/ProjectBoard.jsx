import { io } from 'socket.io-client';
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import api from '../api/axios';
import CreateTaskDialog from '../components/CreateTaskDialog';
import CreateSprintDialog from '../components/CreateSprintDialog';
import TaskDetailDialog from '../components/TaskDetailDialog';
import ProjectSettingsDialog from '../components/ProjectSettingsDialog';
import BurndownChart from '../components/BurndownChart';

import {
    makeStyles,
    Button,
    Card,
    Text,
    Title3,
    Avatar,
    Spinner,
    shorthands,
    tokens,
    Dropdown,
    Option,
    Badge,
    Dialog,
    DialogSurface,
    DialogBody,
    DialogContent,
    DialogActions
} from '@fluentui/react-components';

import {
    AddRegular,
    CalendarLtrRegular,
    PlayRegular,
    CheckmarkCircleRegular,
    SettingsRegular,
    DataUsageRegular,
    BookOpenRegular,       // For Story
    BugRegular,            // For Bug
    ClipboardTaskRegular   // For Task
} from '@fluentui/react-icons';

const useStyles = makeStyles({
    container: {
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
        overflow: 'hidden',
    },
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingRight: '10px',
        flexWrap: 'wrap',
        gap: '10px',
        backgroundColor: '#fff',
        ...shorthands.padding('10px'),
        borderBottom: '1px solid #e0e0e0'
    },
    controls: {
        display: 'flex',
        gap: '10px',
        alignItems: 'center'
    },
    board: {
        display: 'flex',
        gap: '20px',
        flexGrow: 1,
        minHeight: 0,
        overflowX: 'auto',
        overflowY: 'hidden',
        paddingBottom: '20px',
        paddingLeft: '10px'
    },
    column: {
        minWidth: '280px',
        maxWidth: '280px',
        backgroundColor: '#f4f5f7',
        borderRadius: '4px',
        display: 'flex',
        flexDirection: 'column',
        ...shorthands.padding('10px'),
        maxHeight: '100%',
    },
    columnHeader: {
        marginBottom: '10px',
        fontWeight: '600',
        paddingLeft: '10px',
        textTransform: 'uppercase',
        color: tokens.colorNeutralForeground2,
        fontSize: '12px',
    },
    taskList: {
        flexGrow: 1,
        minHeight: '100px',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        overflowY: 'auto',
        paddingRight: '5px'
    },
    taskCard: {
        backgroundColor: 'white',
        ...shorthands.padding('10px'),
        cursor: 'grab',
        ':active': { cursor: 'grabbing' }
    },
    taskTitle: {
        fontWeight: '600',
        marginBottom: '5px',
        display: 'block',
    }
});

const COLUMNS = {
    BACKLOG: 'Backlog',
    TODO: 'To Do',
    IN_PROGRESS: 'In Progress',
    CODE_REVIEW: 'Review',
    QA: 'QA',
    DONE: 'Done'
};

const ProjectBoard = () => {
    const styles = useStyles();
    const { id: projectId } = useParams();

    const [allTasks, setAllTasks] = useState([]);
    const [sprints, setSprints] = useState([]);
    const [loading, setLoading] = useState(true);

    const [selectedSprintId, setSelectedSprintId] = useState('BACKLOG');
    const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
    const [isSprintDialogOpen, setIsSprintDialogOpen] = useState(false);

    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const [selectedTaskId, setSelectedTaskId] = useState(null);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);

    const [isAnalyticsOpen, setIsAnalyticsOpen] = useState(false);

    const [socket, setSocket] = useState(null);

    useEffect(() => {
        // 1. Connect
        const newSocket = io('http://localhost:5000');
        setSocket(newSocket);

        // 2. Join this Project's Room
        newSocket.emit('join_project', projectId);

        // 3. Listen for Updates
        newSocket.on('task_updated', (updatedTask) => {
            console.log("Real-time update received:", updatedTask);
            fetchData();
        });

        // Cleanup
        return () => newSocket.disconnect();
    }, [projectId]);

    useEffect(() => {
        fetchData();
    }, [projectId]);

    const fetchData = async () => {
        try {
            const [tasksRes, sprintsRes] = await Promise.all([
                api.get(`/projects/${projectId}/tasks`),
                api.get(`/projects/${projectId}/sprints`)
            ]);

            const flatTasks = Object.values(tasksRes.data).flat();
            setAllTasks(flatTasks);
            setSprints(sprintsRes.data);

            const activeSprint = sprintsRes.data.find(s => s.status === 'ACTIVE');
            if (activeSprint && selectedSprintId === 'BACKLOG') {
                setSelectedSprintId(activeSprint.id);
            }
        } catch (err) {
            console.error('Failed to fetch board data', err);
        } finally {
            setLoading(false);
        }
    };

    const getFilteredTasks = () => {
        const grouped = {
            BACKLOG: [], TODO: [], IN_PROGRESS: [], CODE_REVIEW: [], QA: [], DONE: []
        };

        allTasks.forEach(task => {
            const matchesSprint = selectedSprintId === 'BACKLOG'
                ? task.sprintId === null
                : task.sprintId === selectedSprintId;

            if (matchesSprint && grouped[task.status]) {
                grouped[task.status].push(task);
            }
        });

        return grouped;
    };

    const tasksToDisplay = getFilteredTasks();

    const onDragEnd = async (result) => {
        const { source, destination, draggableId } = result;
        if (!destination) return;
        if (source.droppableId === destination.droppableId && source.index === destination.index) return;

        const updatedTasks = allTasks.map(t => {
            if (t.id.toString() === draggableId) {
                return { ...t, status: destination.droppableId };
            }
            return t;
        });
        setAllTasks(updatedTasks);

        try {
            await api.patch(`/projects/tasks/${draggableId}/status`, {
                status: destination.droppableId
            });
        } catch (err) {
            console.error('Update failed', err);
            fetchData();
        }
    };

    const handleStartSprint = async () => {
        if (!window.confirm("Are you sure you want to start this sprint?")) return;
        try {
            await api.patch(`/projects/sprints/${selectedSprintId}/start`);
            fetchData();
        } catch (err) {
            alert(err.response?.data?.message || "Failed to start sprint");
        }
    };

    const handleCompleteSprint = async () => {
        if (!window.confirm("Complete this sprint? All unfinished tasks will remain.")) return;
        try {
            await api.patch(`/projects/sprints/${selectedSprintId}/complete`);
            fetchData();
        } catch (err) {
            alert(err.response?.data?.message || "Failed to complete sprint");
        }
    };

    const handleTaskCreated = (newTask) => setAllTasks([newTask, ...allTasks]);
    const handleSprintCreated = (newSprint) => {
        setSprints([newSprint, ...sprints]);
        setSelectedSprintId(newSprint.id);
    };

    const getSprintName = (id) => {
        if (id === 'BACKLOG') return 'Backlog (Unplanned)';
        const s = sprints.find(sp => sp.id === id);
        return s ? `${s.name} (${s.status})` : 'Unknown Sprint';
    };

    const currentSprint = sprints.find(s => s.id === selectedSprintId);

    // 🟢 Helper to determine Badge Icon and Color
    const getTaskBadge = (type) => {
        switch (type) {
            case 'BUG':
                return { icon: <BugRegular />, color: 'danger', text: 'Bug' };
            case 'TASK':
                return { icon: <ClipboardTaskRegular />, color: 'warning', text: 'Task' };
            case 'STORY':
            default:
                return { icon: <BookOpenRegular />, color: 'brand', text: 'Story' };
        }
    };

    if (loading) return <Spinner label="Loading board..." />;

    return (
        <div className={styles.container}>
            {/* HEADER */}
            <div className={styles.header}>
                <div className={styles.controls}>
                    <Title3>Board</Title3>

                    <Dropdown
                        placeholder="Select Sprint"
                        value={getSprintName(selectedSprintId)}
                        selectedOptions={[selectedSprintId]}
                        onOptionSelect={(e, data) => setSelectedSprintId(data.optionValue)}
                        style={{ minWidth: '220px' }}
                    >
                        <Option value="BACKLOG">Backlog (Unplanned)</Option>
                        {sprints.map(sprint => (
                            <Option key={sprint.id} value={sprint.id} text={sprint.name}>
                                {sprint.name} {sprint.status === 'ACTIVE' && '(Active)'}
                            </Option>
                        ))}
                    </Dropdown>

                    {/* SPRINT ACTIONS */}
                    {selectedSprintId !== 'BACKLOG' && currentSprint && (
                        <>
                            {currentSprint.status === 'PLANNED' && (
                                <Button
                                    icon={<PlayRegular />}
                                    onClick={handleStartSprint}
                                    style={{ color: '#107c10' }}
                                >
                                    Start Sprint
                                </Button>
                            )}
                            {currentSprint.status === 'ACTIVE' && (
                                <Button
                                    icon={<CheckmarkCircleRegular />}
                                    onClick={handleCompleteSprint}
                                    appearance="primary"
                                >
                                    Complete Sprint
                                </Button>

                            )}
                            {currentSprint.status === 'COMPLETED' && (
                                <Badge color="success" shape="rounded" appearance="tint">
                                    Sprint Completed
                                </Badge>
                            )}
                            <Button
                                icon={<DataUsageRegular />}
                                onClick={() => setIsAnalyticsOpen(true)}
                                appearance="subtle"
                            >
                                Analytics
                            </Button>
                        </>
                    )}
                </div>

                {/* RIGHT SIDE CONTROLS */}
                <div className={styles.controls}>
                    <Button icon={<SettingsRegular />} onClick={() => setIsSettingsOpen(true)}>
                        Settings
                    </Button>
                    <Button icon={<CalendarLtrRegular />} onClick={() => setIsSprintDialogOpen(true)}>
                        Create Sprint
                    </Button>
                    <Button appearance="primary" icon={<AddRegular />} onClick={() => setIsTaskDialogOpen(true)}>
                        New Task
                    </Button>
                </div>
            </div>

            {/* KANBAN BOARD */}
            <DragDropContext onDragEnd={onDragEnd}>
                <div className={styles.board}>
                    {Object.entries(COLUMNS).map(([columnId, columnName]) => (
                        <div key={columnId} className={styles.column}>
                            <div className={styles.columnHeader}>
                                {columnName} <span style={{ color: '#999' }}>({tasksToDisplay[columnId]?.length || 0})</span>
                            </div>

                            <Droppable droppableId={columnId}>
                                {(provided) => (
                                    <div
                                        className={styles.taskList}
                                        ref={provided.innerRef}
                                        {...provided.droppableProps}
                                    >
                                        {tasksToDisplay[columnId]?.map((task, index) => {
                                            const badgeInfo = getTaskBadge(task.type);
                                            return (
                                                <Draggable key={task.id} draggableId={task.id.toString()} index={index}>
                                                    {(provided) => (
                                                        <Card
                                                            className={styles.taskCard}
                                                            ref={provided.innerRef}
                                                            {...provided.draggableProps}
                                                            {...provided.dragHandleProps}
                                                            onClick={() => {
                                                                setSelectedTaskId(task.id);
                                                                setIsDetailOpen(true);
                                                            }}
                                                        >
                                                            {/*  Card Header: Type Icon & Points */}
                                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                                                                <Badge 
                                                                    appearance="outline" 
                                                                    color={badgeInfo.color} 
                                                                    icon={badgeInfo.icon}
                                                                >
                                                                    {task.type || 'STORY'}
                                                                </Badge>

                                                                {task.storyPoints > 0 && (
                                                                    <Badge appearance="tint" color="informative">{task.storyPoints} pts</Badge>
                                                                )}
                                                            </div>
                                                            
                                                            <Text className={styles.taskTitle}>{task.title}</Text>
                                                            
                                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '10px' }}>
                                                                <Text size={200} style={{ color: '#666' }}>#{task.id}</Text>
                                                                <Avatar name="Unassigned" color="colorful" size={24} />
                                                            </div>
                                                            <div style={{ marginTop: '5px', display: 'flex', gap: '5px' }}>
                                                                <Badge color={task.priority === 'HIGH' ? 'danger' : 'secondary'} shape="rounded" appearance="tint">
                                                                    {task.priority}
                                                                </Badge>
                                                            </div>
                                                        </Card>
                                                    )}
                                                </Draggable>
                                            );
                                        })}
                                        {provided.placeholder}
                                    </div>
                                )}
                            </Droppable>
                        </div>
                    ))}
                </div>
            </DragDropContext>

            {/* DIALOGS */}
            <CreateTaskDialog
                open={isTaskDialogOpen}
                setOpen={setIsTaskDialogOpen}
                projectId={projectId}
                onTaskCreated={handleTaskCreated}
                activeSprintId={selectedSprintId}
            />

            <CreateSprintDialog
                open={isSprintDialogOpen}
                setOpen={setIsSprintDialogOpen}
                projectId={projectId}
                onSprintCreated={handleSprintCreated}
            />

            <ProjectSettingsDialog
                open={isSettingsOpen}
                setOpen={setIsSettingsOpen}
                projectId={projectId}
            />

            <TaskDetailDialog
                open={isDetailOpen}
                setOpen={setIsDetailOpen}
                taskId={selectedTaskId}
                onTaskUpdated={fetchData}
            />

            <Dialog open={isAnalyticsOpen} onOpenChange={(e, data) => setIsAnalyticsOpen(data.open)}>
                <DialogSurface style={{ minWidth: '700px' }}>
                    <DialogBody>
                        <DialogContent>
                            <BurndownChart sprintId={selectedSprintId} />
                        </DialogContent>
                        <DialogActions>
                            <Button appearance="secondary" onClick={() => setIsAnalyticsOpen(false)}>Close</Button>
                        </DialogActions>
                    </DialogBody>
                </DialogSurface>
            </Dialog>
        </div>
    );
};

export default ProjectBoard;