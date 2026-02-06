import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../api/axios';
import { io } from 'socket.io-client';
import {
    makeStyles,
    tokens,
    Title3,
    Text,
    Spinner,
    Badge,
    Avatar,
    Dialog,
    DialogSurface,
    DialogBody,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button
} from '@fluentui/react-components';
import {
    CheckmarkCircleRegular,
    DismissCircleRegular,
    PlayCircleRegular,
    ClockRegular,
    CubeRegular,
    RocketRegular // <--- Added Rocket Icon
} from '@fluentui/react-icons';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

const useStyles = makeStyles({
    container: {
        padding: '20px',
        backgroundColor: tokens.colorNeutralBackground2,
        height: '100%',
        boxSizing: 'border-box',
        overflowY: 'auto'
    },
    header: {
        marginBottom: '20px',
        display: 'flex',
        alignItems: 'center',
        gap: '10px'
    },
    list: {
        display: 'flex',
        flexDirection: 'column',
        gap: '10px'
    },
    runItem: {
        backgroundColor: tokens.colorNeutralBackground1,
        padding: '15px',
        borderRadius: '8px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        cursor: 'pointer',
        border: `1px solid ${tokens.colorNeutralStroke1}`,
        ':hover': {
            backgroundColor: tokens.colorNeutralBackground1Hover
        }
    },
    status: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        minWidth: '120px'
    },
    meta: {
        display: 'flex',
        flexDirection: 'column',
        gap: '4px'
    },
    logsContainer: {
        marginTop: '10px',
        borderRadius: '4px',
        overflow: 'hidden'
    }
});

const Pipelines = () => {
    const styles = useStyles();
    const { id: projectId } = useParams();
    const [pipelines, setPipelines] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedRun, setSelectedRun] = useState(null);
    const [isLogOpen, setIsLogOpen] = useState(false);

    // Fetch History
    const fetchPipelines = async () => {
        try {
            const res = await api.get(`/projects/${projectId}/pipelines`);
            setPipelines(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPipelines();

        // Socket for Real-Time Updates
        const socket = io('http://localhost:5000');
        socket.emit('join_project', projectId);

        socket.on('pipeline_update', (data) => {
            console.log("Pipeline Update:", data);
            fetchPipelines(); // Refresh list
            
            // If viewing the active run, refresh logs too
            if (selectedRun && selectedRun.id === data.runId) {
                api.get(`/projects/pipelines/run/${data.runId}`).then(res => {
                    setSelectedRun(res.data);
                });
            }
        });

        return () => socket.disconnect();
    }, [projectId, selectedRun]);

    const handleRunClick = async (run) => {
        setSelectedRun(run); // Set partial data immediately
        setIsLogOpen(true);
        // Fetch full logs
        try {
            const res = await api.get(`/projects/pipelines/run/${run.id}`);
            setSelectedRun(res.data);
        } catch (err) {
            console.error("Failed to fetch logs");
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'SUCCESS': return <CheckmarkCircleRegular style={{ color: 'green' }} />;
            case 'FAILED': return <DismissCircleRegular style={{ color: 'red' }} />;
            case 'IN_PROGRESS': return <PlayCircleRegular style={{ color: 'blue' }} />;
            default: return <ClockRegular />;
        }
    };

    if (loading) return <Spinner />;

    // Flatten all runs from all pipelines for display
    const allRuns = pipelines.flatMap(p => p.PipelineRuns).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <CubeRegular fontSize={24} />
                <Title3>Build Pipelines</Title3>
            </div>

            {allRuns.length === 0 ? (
                <Text>No builds yet. Push code to trigger a pipeline.</Text>
            ) : (
                <div className={styles.list}>
                    {allRuns.map(run => (
                        <div key={run.id} className={styles.runItem} onClick={() => handleRunClick(run)}>
                            <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                                <div className={styles.status}>
                                    {getStatusIcon(run.status)}
                                    <Text weight="semibold">{run.status}</Text>
                                </div>
                                <div className={styles.meta}>
                                    {/* 🟢 Deployment Badge Logic */}
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <Text weight="bold">{run.message}</Text>
                                        {run.deploymentStatus === 'DEPLOYED' && (
                                            <Badge color="brand" shape="rounded" icon={<RocketRegular />}>
                                                Production
                                            </Badge>
                                        )}
                                    </div>
                                    <Text size={200} style={{ color: tokens.colorNeutralForeground3 }}>
                                        {run.branch} • {run.commitHash.substring(0, 7)} • {new Date(run.createdAt).toLocaleString()}
                                    </Text>
                                </div>
                            </div>
                            <Button appearance="subtle">View Logs</Button>
                        </div>
                    ))}
                </div>
            )}

            {/* Logs Dialog */}
            <Dialog open={isLogOpen} onOpenChange={(e, data) => setIsLogOpen(data.open)}>
                <DialogSurface style={{ minWidth: '800px', maxWidth: '90vw', height: '80vh' }}>
                    <DialogBody>
                        <DialogTitle>
                            Build Logs #{selectedRun?.id} - {selectedRun?.status}
                        </DialogTitle>
                        <DialogContent style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                            <div className={styles.logsContainer} style={{ flex: 1, overflow: 'hidden' }}>
                                <SyntaxHighlighter 
                                    language="bash" 
                                    style={vscDarkPlus} 
                                    customStyle={{ margin: 0, height: '100%', borderRadius: '4px', fontSize: '13px' }}
                                    showLineNumbers
                                >
                                    {selectedRun?.logs || 'Loading logs...'}
                                </SyntaxHighlighter>
                            </div>
                        </DialogContent>
                        <DialogActions>
                            <Button onClick={() => setIsLogOpen(false)}>Close</Button>
                        </DialogActions>
                    </DialogBody>
                </DialogSurface>
            </Dialog>
        </div>
    );
};

export default Pipelines;