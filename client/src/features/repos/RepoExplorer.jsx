import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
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
    Textarea,
    Badge,
    Persona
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
    DeleteRegular,
    BranchRequestRegular,
    CheckmarkCircleRegular,
    DismissCircleRegular
} from '@fluentui/react-icons';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vs } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { io } from 'socket.io-client';

// --- STYLES ---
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
        display: 'flex', gap: '15px', padding: '15px', borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
        cursor: 'pointer',
        ':hover': { backgroundColor: tokens.colorNeutralBackground1Hover }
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
    },
    // Diff Viewer Styles
    diffContainer: { display: 'flex', flexDirection: 'column', gap: '15px', maxHeight: '60vh', overflowY: 'auto' },
    diffFile: { border: `1px solid ${tokens.colorNeutralStroke1}`, borderRadius: '4px', overflow: 'hidden' },
    diffHeader: {
        padding: '8px', backgroundColor: tokens.colorNeutralBackground3, borderBottom: `1px solid ${tokens.colorNeutralStroke1}`,
        fontWeight: 'bold', display: 'flex', justifyContent: 'space-between'
    },
    diffLine: { fontFamily: 'monospace', fontSize: '12px', padding: '2px 8px', whiteSpace: 'pre-wrap' },
    diffAdded: { backgroundColor: '#e6ffec', color: '#1a7f37' },
    diffRemoved: { backgroundColor: '#ffebe9', color: '#cf222e' },
    diffContext: { color: tokens.colorNeutralForeground3 },
    // PR Styles
    prItem: {
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '15px',
        borderBottom: `1px solid ${tokens.colorNeutralStroke1}`, cursor: 'pointer',
        ':hover': { backgroundColor: tokens.colorNeutralBackground1Hover }
    },
    prStatusOpen: { color: 'green', display: 'flex', alignItems: 'center', gap: '5px' },
    prStatusClosed: { color: 'purple', display: 'flex', alignItems: 'center', gap: '5px' }
});

const RepoExplorer = () => {
    const styles = useStyles();
    const { id: projectId, repoId } = useParams();
    const navigate = useNavigate();

    // --- STATE ---
    // Core Data
    const [branches, setBranches] = useState([]);
    const [currentBranch, setCurrentBranch] = useState('main');
    const [path, setPath] = useState('');
    const [contents, setContents] = useState([]);
    const [fileContent, setFileContent] = useState(null);
    const [commits, setCommits] = useState([]);
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('files'); // 'files', 'commits', 'pulls'

    // Editing
    const [isEditing, setIsEditing] = useState(false);
    const [editedCode, setEditedCode] = useState('');
    const [isCommitDialogOpen, setIsCommitDialogOpen] = useState(false);
    const [commitMessage, setCommitMessage] = useState('');
    const [committing, setCommitting] = useState(false);

    // Branch Management
    const [isCreateBranchOpen, setIsCreateBranchOpen] = useState(false);
    const [newBranchName, setNewBranchName] = useState('');
    const [isManageBranchesOpen, setIsManageBranchesOpen] = useState(false);

    // Commit Detail (Diffs)
    const [selectedCommit, setSelectedCommit] = useState(null);
    const [isCommitDetailOpen, setIsCommitDetailOpen] = useState(false);

    // Pull Requests
    const [pullRequests, setPullRequests] = useState([]);
    const [isCreatePROpen, setIsCreatePROpen] = useState(false);
    const [prForm, setPrForm] = useState({ title: '', body: '', head: '', base: 'main' });
    const [selectedPR, setSelectedPR] = useState(null);
    const [isPRDetailOpen, setIsPRDetailOpen] = useState(false);
    const [merging, setMerging] = useState(false);

    // --- EFFECTS ---

    // 1. Socket.io for Real-Time Updates
    useEffect(() => {
        const socket = io('http://localhost:5000');
        socket.emit('join_project', projectId);

        socket.on('repo_updated', (data) => {
            if (parseInt(data.repoId) === parseInt(repoId)) {
                // Refresh branch list just in case
                api.get(`/projects/repos/${repoId}/branches`).then(res => setBranches(res.data));
                
                // Refresh current view if relevant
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

    // 2. Fetch Initial Branches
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

    // 3. Tab Switching Logic
    useEffect(() => {
        if (branches.length > 0 && !currentBranch) return;

        if (activeTab === 'files') {
            if (fileContent === null) {
                fetchContents(path);
            } else {
                if (!isEditing) fetchFile(path);
            }
        } else if (activeTab === 'commits') {
            fetchCommits();
        } else if (activeTab === 'pulls') {
            fetchPullRequests();
        }
    }, [path, activeTab, currentBranch, branches]);

    // --- API CALLS ---
    const fetchContents = async (currentPath) => {
        setLoading(true);
        try {
            const res = await api.get(`/projects/repos/${repoId}/contents?path=${currentPath}&ref=${currentBranch}`);
            setContents(res.data);
            setFileContent(null);
            setIsEditing(false);
        } catch (err) { console.error(err); } finally { setLoading(false); }
    };

    const fetchFile = async (filePath) => {
        setLoading(true);
        try {
            const res = await api.get(`/projects/repos/${repoId}/file?path=${filePath}&ref=${currentBranch}`);
            setFileContent(res.data);
            setEditedCode(res.data.content);
        } catch (err) { alert('Failed to load file'); } finally { setLoading(false); }
    };

    const fetchCommits = async () => {
        setLoading(true);
        try {
            const res = await api.get(`/projects/repos/${repoId}/commits?sha=${currentBranch}`);
            setCommits(res.data);
        } catch (err) { console.error(err); } finally { setLoading(false); }
    };

    const fetchPullRequests = async () => {
        setLoading(true);
        try {
            const res = await api.get(`/projects/repos/${repoId}/pulls`);
            setPullRequests(res.data);
        } catch (err) { console.error(err); } finally { setLoading(false); }
    };

    // --- HANDLERS ---

    // File Navigation
    const handleItemClick = (item) => {
        if (item.type === 'dir') setPath(path ? `${path}/${item.name}` : item.name);
        else { setPath(item.path); fetchFile(item.path); }
    };

    const handleGoBack = () => {
        if (fileContent) {
            setFileContent(null); setIsEditing(false);
            const parts = path.split('/'); parts.pop(); setPath(parts.join('/'));
            return;
        }
        if (!path) { navigate(`/projects/${projectId}`); return; }
        const parts = path.split('/'); parts.pop(); setPath(parts.join('/'));
    };

    // File Commit
    const handleCommit = async () => {
        if (!commitMessage) return alert("Please enter a commit message");
        setCommitting(true);
        try {
            await api.put(`/projects/repos/${repoId}/file`, {
                path: fileContent.name, content: editedCode, message: commitMessage, branch: currentBranch, sha: fileContent.sha
            });
            setIsCommitDialogOpen(false); setIsEditing(false); setCommitMessage(''); fetchFile(path);
        } catch (err) { alert(err.response?.data?.error || "Commit failed"); } finally { setCommitting(false); }
    };

    // Branch Handlers
    const handleCreateBranch = async () => {
        if (!newBranchName) return;
        try {
            await api.post(`/projects/repos/${repoId}/branches`, { newBranchName, baseBranch: currentBranch });
            alert("Branch created!"); setIsCreateBranchOpen(false); setNewBranchName('');
            const res = await api.get(`/projects/repos/${repoId}/branches`); setBranches(res.data);
        } catch (err) { alert(err.response?.data?.error || "Failed to create branch"); }
    };

    const handleDeleteBranch = async (branchToDelete) => {
        if (branchToDelete === 'main' || branchToDelete === 'master') return alert("Cannot delete default branch");
        if (!window.confirm(`Are you sure you want to delete '${branchToDelete}'?`)) return;
        try {
            await api.delete(`/projects/repos/${repoId}/branches/${encodeURIComponent(branchToDelete)}`);
            const res = await api.get(`/projects/repos/${repoId}/branches`); setBranches(res.data);
            if (currentBranch === branchToDelete) { setCurrentBranch('main'); setPath(''); setFileContent(null); }
        } catch (err) { alert(err.response?.data?.error || "Failed to delete branch"); }
    };

    // Commit Detail (Diff)
    const handleCommitClick = async (sha) => {
        try {
            const res = await api.get(`/projects/repos/${repoId}/commits/${sha}`);
            setSelectedCommit(res.data);
            setIsCommitDetailOpen(true);
        } catch (err) { alert("Failed to fetch commit details"); }
    };

    // Pull Request Handlers
    const handleCreatePR = async () => {
        try {
            await api.post(`/projects/repos/${repoId}/pulls`, prForm);
            alert("PR Created!"); setIsCreatePROpen(false); setPrForm({ title: '', body: '', head: '', base: 'main' });
            fetchPullRequests();
        } catch (err) { alert(err.response?.data?.error || "Failed"); }
    };

    const handleOpenPR = async (number) => {
        try {
            const res = await api.get(`/projects/repos/${repoId}/pulls/${number}`);
            setSelectedPR(res.data);
            setIsPRDetailOpen(true);
        } catch (err) { alert("Failed to load PR"); }
    };

    const handleMergePR = async () => {
        if (!window.confirm("Merge this Pull Request?")) return;
        setMerging(true);
        try {
            await api.put(`/projects/repos/${repoId}/pulls/${selectedPR.number}/merge`, { commit_title: `Merge PR #${selectedPR.number}` });
            alert("Merged!"); setIsPRDetailOpen(false); fetchPullRequests();
        } catch (err) { alert(err.response?.data?.error || "Merge Failed"); } finally { setMerging(false); }
    };

    // --- RENDER HELPERS ---
    const renderDiff = (patch) => {
        if (!patch) return <div style={{ padding: '10px', color: '#999' }}>Binary file or no changes shown.</div>;
        return patch.split('\n').map((line, index) => {
            let style = styles.diffContext;
            if (line.startsWith('+')) style = styles.diffAdded;
            if (line.startsWith('-')) style = styles.diffRemoved;
            return <div key={index} className={`${styles.diffLine} ${style}`}>{line}</div>;
        });
    };

    return (
        <div className={styles.container}>
            {/* --- HEADER --- */}
            <div className={styles.header}>
                <div className={styles.controls}>
                    <Button icon={<ArrowLeftRegular />} onClick={handleGoBack}>{path || fileContent ? 'Back' : 'Exit'}</Button>
                    
                    {/* Branch Controls (Only show if not in PR tab) */}
                    {activeTab !== 'pulls' && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                            <BranchForkRegular />
                            <Dropdown placeholder="Select Branch" value={currentBranch} selectedOptions={[currentBranch]} onOptionSelect={(e, data) => { setCurrentBranch(data.optionValue); setPath(''); setFileContent(null); setIsEditing(false); }} style={{ minWidth: '150px' }}>
                                {branches.map(branch => <Option key={branch} value={branch}>{branch}</Option>)}
                            </Dropdown>
                            <Button icon={<AddRegular />} appearance="subtle" onClick={() => setIsCreateBranchOpen(true)} title="New Branch" />
                            <Button icon={<DeleteRegular />} appearance="subtle" onClick={() => setIsManageBranchesOpen(true)} title="Manage Branches" />
                        </div>
                    )}

                    <Breadcrumb>
                        <BreadcrumbItem onClick={() => { setPath(''); setFileContent(null); setIsEditing(false); }}>Root</BreadcrumbItem>
                        {path.split('/').map((part, i) => part && (<React.Fragment key={i}><BreadcrumbDivider /><BreadcrumbItem>{part}</BreadcrumbItem></React.Fragment>))}
                    </Breadcrumb>
                </div>
                <TabList selectedValue={activeTab} onTabSelect={(e, data) => setActiveTab(data.value)}>
                    <Tab value="files" icon={<DocumentRegular />}>Files</Tab>
                    <Tab value="commits" icon={<ClockRegular />}>Commits</Tab>
                    <Tab value="pulls" icon={<BranchRequestRegular />}>Pull Requests</Tab>
                </TabList>
            </div>

            {/* --- CONTENT AREA --- */}
            <div className={styles.contentArea}>
                {loading && <div style={{ padding: '20px' }}><Spinner label="Loading..." /></div>}

                {/* 1. FILES VIEW */}
                {!loading && activeTab === 'files' && !fileContent && (
                    <div className={styles.fileList}>
                        {contents.map(item => (
                            <div key={item.sha} className={styles.row} onClick={() => handleItemClick(item)}>
                                {item.type === 'dir' ? <FolderRegular style={{ color: '#dcb67a' }} /> : <DocumentRegular style={{ color: tokens.colorBrandForeground1 }} />}
                                <Text weight={item.type === 'dir' ? 'semibold' : 'regular'}>{item.name}</Text>
                            </div>
                        ))}
                        {contents.length === 0 && <Text style={{ padding: '20px' }}>Empty folder.</Text>}
                    </div>
                )}

                {/* 2. EDITOR / CODE VIEW */}
                {!loading && activeTab === 'files' && fileContent && (
                    <div className={styles.codeView}>
                        <div style={{ padding: '10px', background: tokens.colorNeutralBackground2, borderBottom: `1px solid ${tokens.colorNeutralStroke1}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div><Text weight="semibold">{fileContent.name}</Text><Text size={200} style={{ marginLeft: '10px', color: tokens.colorNeutralForeground3 }}>{fileContent.size} bytes</Text></div>
                            <div>{!isEditing ? <Button icon={<EditRegular />} onClick={() => setIsEditing(true)}>Edit</Button> : <div style={{ display: 'flex', gap: '5px' }}><Button icon={<DismissRegular />} onClick={() => setIsEditing(false)}>Cancel</Button><Button appearance="primary" icon={<SaveRegular />} onClick={() => setIsCommitDialogOpen(true)}>Commit</Button></div>}</div>
                        </div>
                        {!isEditing ? <SyntaxHighlighter language="javascript" style={vs} showLineNumbers={true} customStyle={{ margin: 0, minHeight: '100%' }}>{fileContent.content}</SyntaxHighlighter> : <textarea className={styles.editor} value={editedCode} onChange={(e) => setEditedCode(e.target.value)} spellCheck="false" />}
                    </div>
                )}

                {/* 3. COMMITS LIST */}
                {!loading && activeTab === 'commits' && (
                    <div className={styles.fileList}>
                        {commits.map(commit => (
                            <div key={commit.sha} className={styles.commitItem} onClick={() => handleCommitClick(commit.sha)}>
                                <Avatar name={commit.author} image={{ src: commit.avatar }} />
                                <div>
                                    <Text weight="semibold" style={{ display: 'block' }}>{commit.message}</Text>
                                    <div style={{ display: 'flex', gap: '10px', color: tokens.colorNeutralForeground3, fontSize: '12px', marginTop: '5px' }}>
                                        <Text>{commit.author}</Text>
                                        <Text>{new Date(commit.date).toLocaleString()}</Text>
                                        <Text style={{ fontFamily: 'monospace', background: tokens.colorNeutralBackground3, padding: '2px 4px', borderRadius: '3px' }}>{commit.sha.substring(0, 7)}</Text>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* 4. PULL REQUESTS LIST */}
                {!loading && activeTab === 'pulls' && (
                    <div className={styles.fileList}>
                        <div style={{ padding: '10px' }}>
                            <Button appearance="primary" icon={<AddRegular />} onClick={() => setIsCreatePROpen(true)}>New Pull Request</Button>
                        </div>
                        {pullRequests.map(pr => (
                            <div key={pr.number} className={styles.prItem} onClick={() => handleOpenPR(pr.number)}>
                                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                    {pr.state === 'open' ? <CheckmarkCircleRegular className={styles.prStatusOpen} /> : <DismissCircleRegular className={styles.prStatusClosed} />}
                                    <div>
                                        <Text weight="semibold" style={{ display: 'block' }}>{pr.title}</Text>
                                        <Text size={200} style={{ color: '#666' }}>#{pr.number} opened by {pr.user} • {pr.head} into {pr.base}</Text>
                                    </div>
                                </div>
                                <Avatar name={pr.user} image={{ src: pr.avatar }} />
                            </div>
                        ))}
                        {pullRequests.length === 0 && <Text style={{ padding: '20px' }}>No active pull requests.</Text>}
                    </div>
                )}
            </div>

            {/* --- DIALOGS --- */}

            {/* 1. Commit File Changes */}
            <Dialog open={isCommitDialogOpen} onOpenChange={(e, data) => setIsCommitDialogOpen(data.open)}>
                <DialogSurface>
                    <DialogBody>
                        <DialogTitle>Commit Changes</DialogTitle>
                        <DialogContent style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            <Label required>Commit Message</Label><Input value={commitMessage} onChange={(e) => setCommitMessage(e.target.value)} placeholder="Update file..." /><Text size={200}>Branch: <strong>{currentBranch}</strong></Text>
                        </DialogContent>
                        <DialogActions><Button appearance="secondary" onClick={() => setIsCommitDialogOpen(false)}>Cancel</Button><Button appearance="primary" onClick={handleCommit} disabled={committing}>{committing ? 'Committing...' : 'Commit'}</Button></DialogActions>
                    </DialogBody>
                </DialogSurface>
            </Dialog>

            {/* 2. Create Branch */}
            <Dialog open={isCreateBranchOpen} onOpenChange={(e, data) => setIsCreateBranchOpen(data.open)}>
                <DialogSurface>
                    <DialogBody>
                        <DialogTitle>Create New Branch</DialogTitle>
                        <DialogContent style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            <Label>Source: <strong>{currentBranch}</strong></Label><Label required>New Name</Label><Input placeholder="e.g. feature/login-page" value={newBranchName} onChange={(e) => setNewBranchName(e.target.value)} />
                        </DialogContent>
                        <DialogActions><Button appearance="secondary" onClick={() => setIsCreateBranchOpen(false)}>Cancel</Button><Button appearance="primary" onClick={handleCreateBranch}>Create</Button></DialogActions>
                    </DialogBody>
                </DialogSurface>
            </Dialog>

            {/* 3. Manage Branches */}
            <Dialog open={isManageBranchesOpen} onOpenChange={(e, data) => setIsManageBranchesOpen(data.open)}>
                <DialogSurface>
                    <DialogBody>
                        <DialogTitle>Manage Branches</DialogTitle>
                        <DialogContent><div style={{ display: 'flex', flexDirection: 'column', gap: '5px', maxHeight: '300px', overflowY: 'auto' }}>{branches.map(b => (<div key={b} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px', borderBottom: '1px solid #eee' }}><Text weight={b === currentBranch ? 'semibold' : 'regular'}>{b}</Text>{(b !== 'main' && b !== 'master') && <Button icon={<DeleteRegular />} appearance="subtle" style={{ color: tokens.colorPaletteRedForeground1 }} onClick={() => handleDeleteBranch(b)} />}</div>))}</div></DialogContent>
                        <DialogActions><Button appearance="secondary" onClick={() => setIsManageBranchesOpen(false)}>Close</Button></DialogActions>
                    </DialogBody>
                </DialogSurface>
            </Dialog>

            {/* 4. Commit Detail (Diff) */}
            <Dialog open={isCommitDetailOpen} onOpenChange={(e, data) => setIsCommitDetailOpen(data.open)}>
                <DialogSurface style={{minWidth: '70vw', maxWidth: '1000px'}}>
                    <DialogBody>
                        <DialogTitle>{selectedCommit ? <div><Text weight="bold">{selectedCommit.message}</Text><br/><Text size={200} style={{fontWeight:'normal'}}>{selectedCommit.author} • {new Date(selectedCommit.date).toLocaleString()}</Text></div> : 'Loading...'}</DialogTitle>
                        <DialogContent><div className={styles.diffContainer}>{selectedCommit?.files.map((file, idx) => (<div key={idx} className={styles.diffFile}><div className={styles.diffHeader}><span>{file.filename}</span><span>{file.status}</span></div><div>{renderDiff(file.patch)}</div></div>))}</div></DialogContent>
                        <DialogActions><Button appearance="secondary" onClick={() => setIsCommitDetailOpen(false)}>Close</Button></DialogActions>
                    </DialogBody>
                </DialogSurface>
            </Dialog>

            {/* 5. Create Pull Request */}
            <Dialog open={isCreatePROpen} onOpenChange={(e, data) => setIsCreatePROpen(data.open)}>
                <DialogSurface>
                    <DialogBody>
                        <DialogTitle>Create Pull Request</DialogTitle>
                        <DialogContent style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <div style={{ flex: 1 }}><Label>Merge From (Head)</Label><Dropdown value={prForm.head} selectedOptions={[prForm.head]} onOptionSelect={(e, d) => setPrForm({ ...prForm, head: d.optionValue })}>{branches.map(b => <Option key={b} value={b}>{b}</Option>)}</Dropdown></div>
                                <div style={{ flex: 1 }}><Label>Merge Into (Base)</Label><Dropdown value={prForm.base} selectedOptions={[prForm.base]} onOptionSelect={(e, d) => setPrForm({ ...prForm, base: d.optionValue })}>{branches.map(b => <Option key={b} value={b}>{b}</Option>)}</Dropdown></div>
                            </div>
                            <Label required>Title</Label><Input value={prForm.title} onChange={e => setPrForm({ ...prForm, title: e.target.value })} />
                            <Label>Description</Label><Textarea value={prForm.body} onChange={e => setPrForm({ ...prForm, body: e.target.value })} />
                        </DialogContent>
                        <DialogActions><Button appearance="secondary" onClick={() => setIsCreatePROpen(false)}>Cancel</Button><Button appearance="primary" onClick={handleCreatePR} disabled={!prForm.head || !prForm.title}>Create Pull Request</Button></DialogActions>
                    </DialogBody>
                </DialogSurface>
            </Dialog>

            {/* 6. PR Detail / Merge */}
            <Dialog open={isPRDetailOpen} onOpenChange={(e, data) => setIsPRDetailOpen(data.open)}>
                <DialogSurface style={{ minWidth: '70vw', maxWidth: '1000px', height: '80vh' }}>
                    <DialogBody>
                        <DialogTitle>
                            {selectedPR && (
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div><Text weight="bold" size={500}>{selectedPR.title} <span style={{ color: '#666' }}>#{selectedPR.number}</span></Text><br /><Text size={200}>{selectedPR.state.toUpperCase()} • {selectedPR.user.login} wants to merge {selectedPR.head.ref} into {selectedPR.base.ref}</Text></div>
                                    {selectedPR.state === 'open' && <Button appearance="primary" onClick={handleMergePR} disabled={merging}>{merging ? 'Merging...' : 'Merge Pull Request'}</Button>}
                                </div>
                            )}
                        </DialogTitle>
                        <DialogContent>
                            <div className={styles.diffContainer}>
                                {selectedPR?.changed_files_data?.map((f, i) => (
                                    <div key={i} className={styles.diffFile}>
                                        <div className={styles.diffHeader}><span>{f.filename}</span><span>{f.status}</span></div>
                                        <div>{renderDiff(f.patch)}</div>
                                    </div>
                                ))}
                            </div>
                        </DialogContent>
                        <DialogActions><Button appearance="secondary" onClick={() => setIsPRDetailOpen(false)}>Close</Button></DialogActions>
                    </DialogBody>
                </DialogSurface>
            </Dialog>
        </div>
    );
};

export default RepoExplorer;