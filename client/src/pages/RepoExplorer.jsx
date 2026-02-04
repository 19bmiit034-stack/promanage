import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import {
    makeStyles,
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbDivider,
    Spinner,
    Text,
    Avatar,
    TabList,
    Tab,
    Button,
    Dropdown,
    Option,
    tokens,
    Dialog,
    DialogSurface,
    DialogBody,
    DialogTitle,
    DialogContent,
    DialogActions,
    Input,
    Label,
    Textarea
} from '@fluentui/react-components';
import {
    FolderRegular,
    DocumentRegular,
    ArrowLeftRegular,
    ClockRegular,
    BranchForkRegular,
    EditRegular,
    SaveRegular,
    DismissRegular,
    AddRegular,
    DeleteRegular
} from '@fluentui/react-icons';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vs } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { io } from 'socket.io-client';

const useStyles = makeStyles({
    container: {
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
        height: '100%',
        boxSizing: 'border-box',
        backgroundColor: tokens.colorNeutralBackground2
    },
    header: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: `1px solid ${tokens.colorNeutralStroke1}`,
        paddingBottom: '10px',
        flexWrap: 'wrap',
        gap: '10px'
    },
    controls: { display: 'flex', alignItems: 'center', gap: '15px' },
    contentArea: { display: 'flex', gap: '20px', flexGrow: 1, minHeight: 0, overflow: 'hidden' },
    fileList: { width: '100%', overflowY: 'auto', backgroundColor: tokens.colorNeutralBackground1, borderRadius: '4px' },
    codeView: { flexGrow: 1, overflowY: 'auto', backgroundColor: '#fff', border: '1px solid #e0e0e0', borderRadius: '4px', display: 'flex', flexDirection: 'column' },
    row: {
        display: 'flex', alignItems: 'center', gap: '10px', padding: '10px',
        cursor: 'pointer', borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
        ':hover': { backgroundColor: tokens.colorNeutralBackground1Hover }
    },
    commitItem: {
        display: 'flex', gap: '15px', padding: '15px', borderBottom: `1px solid ${tokens.colorNeutralStroke2}`
    },
    editor: {
        flex: 1,
        width: '100%',
        fontFamily: 'Consolas, Monaco, "Andale Mono", "Ubuntu Mono", monospace',
        fontSize: '14px',
        padding: '10px',
        border: 'none',
        resize: 'none',
        outline: 'none',
        backgroundColor: '#fafafa',
        lineHeight: '1.5'
    }
});

const RepoExplorer = () => {
    const styles = useStyles();
    const { id: projectId, repoId } = useParams();
    const navigate = useNavigate();

    // State
    const [branches, setBranches] = useState([]);
    const [currentBranch, setCurrentBranch] = useState('main');
    const [path, setPath] = useState('');
    const [contents, setContents] = useState([]);
    const [fileContent, setFileContent] = useState(null);
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('files');
    const [commits, setCommits] = useState([]);

    // Editing State
    const [isEditing, setIsEditing] = useState(false);
    const [editedCode, setEditedCode] = useState('');
    const [isCommitDialogOpen, setIsCommitDialogOpen] = useState(false);
    const [commitMessage, setCommitMessage] = useState('');
    const [committing, setCommitting] = useState(false);

    // Branch Management State
    const [isCreateBranchOpen, setIsCreateBranchOpen] = useState(false);
    const [newBranchName, setNewBranchName] = useState('');
    const [isManageBranchesOpen, setIsManageBranchesOpen] = useState(false);

    // 1. Socket Listener (Phase 2 Logic)
    useEffect(() => {
        const socket = io('http://localhost:5000');
        socket.emit('join_project', projectId);

        socket.on('repo_updated', (data) => {
            if (parseInt(data.repoId) === parseInt(repoId)) {
                // If branches changed, refresh list
                api.get(`/projects/repos/${repoId}/branches`).then(res => setBranches(res.data));

                // If viewing affected branch, refresh content
                if (data.branch === currentBranch) {
                    if (activeTab === 'files') {
                        if (!fileContent && !isEditing) fetchContents(path);
                    } else if (activeTab === 'commits') {
                        fetchCommits();
                    }
                }
            }
        });
        return () => socket.disconnect();
    }, [projectId, repoId, currentBranch, activeTab, path, fileContent, isEditing]);

    // 2. Fetch Data
    useEffect(() => {
        const fetchBranches = async () => {
            try {
                const res = await api.get(`/projects/repos/${repoId}/branches`);
                setBranches(res.data);
                if (res.data.length > 0 && !currentBranch) {
                    if (res.data.includes('main')) setCurrentBranch('main');
                    else setCurrentBranch(res.data[0]);
                } else if (res.data.length === 0) {
                    setCurrentBranch('');
                }
            } catch (err) {
                console.error("Failed to fetch branches");
            }
        };
        fetchBranches();
    }, [repoId]);

    useEffect(() => {
        if (branches.length > 0 && !currentBranch) return;

        if (activeTab === 'files') {
            if (fileContent === null) {
                fetchContents(path);
            } else {
                if (!isEditing) fetchFile(path);
            }
        } else {
            fetchCommits();
        }
    }, [path, activeTab, currentBranch, branches]);

    const fetchContents = async (currentPath) => {
        setLoading(true);
        try {
            const res = await api.get(`/projects/repos/${repoId}/contents?path=${currentPath}&ref=${currentBranch}`);
            setContents(res.data);
            setFileContent(null);
            setIsEditing(false); // Reset edit mode
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchFile = async (filePath) => {
        setLoading(true);
        try {
            const res = await api.get(`/projects/repos/${repoId}/file?path=${filePath}&ref=${currentBranch}`);
            setFileContent(res.data);
            setEditedCode(res.data.content); // Pre-fill editor
        } catch (err) {
            alert('Failed to load file');
        } finally {
            setLoading(false);
        }
    };

    const fetchCommits = async () => {
        setLoading(true);
        try {
            const res = await api.get(`/projects/repos/${repoId}/commits?sha=${currentBranch}`);
            setCommits(res.data);
        } catch (err) { console.error(err); } finally { setLoading(false); }
    };

    const handleItemClick = (item) => {
        if (item.type === 'dir') {
            setPath(path ? `${path}/${item.name}` : item.name);
        } else {
            setPath(item.path);
            fetchFile(item.path);
        }
    };

    const handleGoBack = () => {
        if (fileContent) {
            setFileContent(null);
            setIsEditing(false);
            const parts = path.split('/');
            parts.pop();
            setPath(parts.join('/'));
            return;
        }
        if (!path) { navigate(`/projects/${projectId}`); return; }
        const parts = path.split('/');
        parts.pop();
        setPath(parts.join('/'));
    };

    // --- NEW: Handle Commit ---
    const handleCommit = async () => {
        if (!commitMessage) return alert("Please enter a commit message");
        setCommitting(true);
        try {
            await api.put(`/projects/repos/${repoId}/file`, {
                path: fileContent.name, // or use 'path' state if full path needed
                content: editedCode,
                message: commitMessage,
                branch: currentBranch,
                sha: fileContent.sha // Required for update
            });

            // Success!
            setIsCommitDialogOpen(false);
            setIsEditing(false);
            setCommitMessage('');
            // Refresh file to get new SHA
            fetchFile(path);
        } catch (err) {
            alert(err.response?.data?.error || "Commit failed");
        } finally {
            setCommitting(false);
        }
    };

    const handleCreateBranch = async () => {
        if (!newBranchName) return;
        try {
            await api.post(`/projects/repos/${repoId}/branches`, {
                newBranchName: newBranchName,
                baseBranch: currentBranch // Create based on what we are currently viewing
            });
            alert("Branch created!");
            setIsCreateBranchOpen(false);
            setNewBranchName('');
            // Refresh branch list
            const res = await api.get(`/projects/repos/${repoId}/branches`);
            setBranches(res.data);
        } catch (err) {
            alert(err.response?.data?.error || "Failed to create branch");
        }
    };

    const handleDeleteBranch = async (branchToDelete) => {
        if (branchToDelete === 'main' || branchToDelete === 'master') return alert("Cannot delete default branch");
        if (!window.confirm(`Are you sure you want to delete '${branchToDelete}'? This cannot be undone.`)) return;

        try {
            await api.delete(`/projects/repos/${repoId}/branches/${encodeURIComponent(branchToDelete)}`);
            
            const res = await api.get(`/projects/repos/${repoId}/branches`);
            setBranches(res.data);
            
            if (currentBranch === branchToDelete) {
                setCurrentBranch('main');
                setPath('');
                setFileContent(null);
            }
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.error || "Failed to delete branch");
        }
    };

return (
        <div className={styles.container}>
            {/* Header */}
            <div className={styles.header}>
                <div className={styles.controls}>
                    <Button icon={<ArrowLeftRegular />} onClick={handleGoBack}>
                        {path || fileContent ? 'Back' : 'Exit'}
                    </Button>

                    {/* BRANCH AREA */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <BranchForkRegular />
                        <Dropdown
                            placeholder="Select Branch"
                            value={currentBranch}
                            selectedOptions={[currentBranch]}
                            onOptionSelect={(e, data) => {
                                setCurrentBranch(data.optionValue);
                                setPath('');
                                setFileContent(null);
                                setIsEditing(false);
                            }}
                            style={{ minWidth: '150px' }}
                        >
                            {branches.map(branch => <Option key={branch} value={branch}>{branch}</Option>)}
                        </Dropdown>
                        
                        {/* Branch Management Buttons */}
                        <Button icon={<AddRegular />} appearance="subtle" onClick={() => setIsCreateBranchOpen(true)} title="New Branch" />
                        <Button icon={<DeleteRegular />} appearance="subtle" onClick={() => setIsManageBranchesOpen(true)} title="Manage Branches" />
                    </div>

                    <Breadcrumb>
                        <BreadcrumbItem onClick={() => { setPath(''); setFileContent(null); setIsEditing(false); }}>Root</BreadcrumbItem>
                        {path.split('/').map((part, i) => part && (
                            <React.Fragment key={i}>
                                <BreadcrumbDivider />
                                <BreadcrumbItem>{part}</BreadcrumbItem>
                            </React.Fragment>
                        ))}
                    </Breadcrumb>
                </div>

                <TabList selectedValue={activeTab} onTabSelect={(e, data) => setActiveTab(data.value)}>
                    <Tab value="files" icon={<DocumentRegular />}>Files</Tab>
                    <Tab value="commits" icon={<ClockRegular />}>Commits</Tab>
                </TabList>
            </div>

            {/* Content Area */}
            <div className={styles.contentArea}>
                {loading && <div style={{ padding: '20px' }}><Spinner label="Loading..." /></div>}

                {/* FILES LIST */}
                {!loading && activeTab === 'files' && !fileContent && (
                    <div className={styles.fileList}>
                        {contents.map(item => (
                            <div key={item.sha} className={styles.row} onClick={() => handleItemClick(item)}>
                                {item.type === 'dir' ?
                                    <FolderRegular style={{ color: '#dcb67a' }} /> :
                                    <DocumentRegular style={{ color: tokens.colorBrandForeground1 }} />
                                }
                                <Text weight={item.type === 'dir' ? 'semibold' : 'regular'}>{item.name}</Text>
                            </div>
                        ))}
                        {contents.length === 0 && <Text style={{ padding: '20px' }}>Empty folder.</Text>}
                    </div>
                )}

                {/* FILE VIEWER / EDITOR */}
                {!loading && activeTab === 'files' && fileContent && (
                    <div className={styles.codeView}>
                        <div style={{
                            padding: '10px',
                            background: tokens.colorNeutralBackground2,
                            borderBottom: `1px solid ${tokens.colorNeutralStroke1}`,
                            display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                        }}>
                            <div>
                                <Text weight="semibold">{fileContent.name}</Text>
                                <Text size={200} style={{ marginLeft: '10px', color: tokens.colorNeutralForeground3 }}>{fileContent.size} bytes</Text>
                            </div>

                            {/* Edit Controls */}
                            <div>
                                {!isEditing ? (
                                    <Button icon={<EditRegular />} onClick={() => setIsEditing(true)}>Edit</Button>
                                ) : (
                                    <div style={{ display: 'flex', gap: '5px' }}>
                                        <Button icon={<DismissRegular />} onClick={() => setIsEditing(false)}>Cancel</Button>
                                        <Button appearance="primary" icon={<SaveRegular />} onClick={() => setIsCommitDialogOpen(true)}>Commit</Button>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* View vs Edit Mode */}
                        {!isEditing ? (
                            <SyntaxHighlighter language="javascript" style={vs} showLineNumbers={true} customStyle={{ margin: 0, minHeight: '100%' }}>
                                {fileContent.content}
                            </SyntaxHighlighter>
                        ) : (
                            <textarea
                                className={styles.editor}
                                value={editedCode}
                                onChange={(e) => setEditedCode(e.target.value)}
                                spellCheck="false"
                            />
                        )}
                    </div>
                )}

                {/* COMMITS LIST */}
                {!loading && activeTab === 'commits' && (
                    <div className={styles.fileList}>
                        {commits.map(commit => (
                            <div key={commit.sha} className={styles.commitItem}>
                                <Avatar name={commit.author} image={{ src: commit.avatar }} />
                                <div>
                                    <Text weight="semibold" style={{ display: 'block' }}>{commit.message}</Text>
                                    <div style={{ display: 'flex', gap: '10px', color: tokens.colorNeutralForeground3, fontSize: '12px', marginTop: '5px' }}>
                                        <Text>{commit.author}</Text>
                                        <Text>{new Date(commit.date).toLocaleString()}</Text>
                                        <Text style={{ fontFamily: 'monospace', background: tokens.colorNeutralBackground3, padding: '2px 4px', borderRadius: '3px' }}>
                                            {commit.sha.substring(0, 7)}
                                        </Text>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* --- DIALOGS (These were missing in your code) --- */}

            {/* 1. Commit Dialog */}
            <Dialog open={isCommitDialogOpen} onOpenChange={(e, data) => setIsCommitDialogOpen(data.open)}>
                <DialogSurface>
                    <DialogBody>
                        <DialogTitle>Commit Changes</DialogTitle>
                        <DialogContent style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '10px' }}>
                            <Label required>Commit Message</Label>
                            <Input
                                value={commitMessage}
                                onChange={(e) => setCommitMessage(e.target.value)}
                                placeholder="Update file..."
                            />
                            <Text size={200} style={{ color: tokens.colorNeutralForeground3 }}>
                                Committing to branch: <strong>{currentBranch}</strong>
                            </Text>
                        </DialogContent>
                        <DialogActions>
                            <Button appearance="secondary" onClick={() => setIsCommitDialogOpen(false)}>Cancel</Button>
                            <Button appearance="primary" onClick={handleCommit} disabled={committing}>
                                {committing ? 'Committing...' : 'Commit'}
                            </Button>
                        </DialogActions>
                    </DialogBody>
                </DialogSurface>
            </Dialog>

            {/* 2. Create Branch Dialog */}
            <Dialog open={isCreateBranchOpen} onOpenChange={(e, data) => setIsCreateBranchOpen(data.open)}>
                <DialogSurface>
                    <DialogBody>
                        <DialogTitle>Create New Branch</DialogTitle>
                        <DialogContent style={{display:'flex', flexDirection:'column', gap:'10px'}}>
                            <Label>Source Branch: <strong>{currentBranch}</strong></Label>
                            <Label required>New Branch Name</Label>
                            <Input 
                                placeholder="e.g. feature/login-page"
                                value={newBranchName}
                                onChange={(e) => setNewBranchName(e.target.value)}
                            />
                        </DialogContent>
                        <DialogActions>
                            <Button appearance="secondary" onClick={() => setIsCreateBranchOpen(false)}>Cancel</Button>
                            <Button appearance="primary" onClick={handleCreateBranch}>Create</Button>
                        </DialogActions>
                    </DialogBody>
                </DialogSurface>
            </Dialog>

            {/* 3. Manage Branches Dialog */}
            <Dialog open={isManageBranchesOpen} onOpenChange={(e, data) => setIsManageBranchesOpen(data.open)}>
                <DialogSurface>
                    <DialogBody>
                        <DialogTitle>Manage Branches</DialogTitle>
                        <DialogContent>
                            <div style={{display:'flex', flexDirection:'column', gap:'5px', maxHeight:'300px', overflowY:'auto'}}>
                                {branches.map(b => (
                                    <div key={b} style={{display:'flex', justifyContent:'space-between', padding:'8px', borderBottom:'1px solid #eee'}}>
                                        <Text weight={b === currentBranch ? 'semibold' : 'regular'}>{b}</Text>
                                        {(b !== 'main' && b !== 'master') && (
                                            <Button 
                                                icon={<DeleteRegular />} 
                                                appearance="subtle" 
                                                style={{color: tokens.colorPaletteRedForeground1}}
                                                onClick={() => handleDeleteBranch(b)}
                                            />
                                        )}
                                    </div>
                                ))}
                            </div>
                        </DialogContent>
                        <DialogActions>
                            <Button appearance="secondary" onClick={() => setIsManageBranchesOpen(false)}>Close</Button>
                        </DialogActions>
                    </DialogBody>
                </DialogSurface>
            </Dialog>
        </div>
    );
};

export default RepoExplorer;