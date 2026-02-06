import React, { useEffect, useState } from 'react';
import api from '../../../api/axios';
import {
    Dialog,
    DialogSurface,
    DialogBody,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TabList,
    Tab,
    Input,
    Avatar,
    Text,
    Persona,
    Spinner,
    Badge,
    makeStyles,
    Select,
    Link,
    tokens 
} from '@fluentui/react-components';
import {
    PeopleRegular,
    CodeRegular,
    AddRegular,
    DeleteRegular,
    SearchRegular,
    GlobeRegular
} from '@fluentui/react-icons';

import { Link as RouterLink } from 'react-router-dom';

const useStyles = makeStyles({
    container: { minHeight: '350px' },
    list: { display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '15px' },
    item: {
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '10px', 
        backgroundColor: tokens.colorNeutralBackground2, 
        borderRadius: '4px'
    },
    searchBox: { display: 'flex', gap: '10px', marginBottom: '10px' },
    repoLink: { 
        textDecoration: 'none', 
        color: tokens.colorBrandForegroundLink, 
        fontWeight: '600', 
        cursor: 'pointer' 
    },
    searchResultItem: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '8px',
        borderBottom: `1px solid ${tokens.colorNeutralStroke2}` 
    },
    webhookBox: {
        marginTop: '20px',
        padding: '15px',
        backgroundColor: tokens.colorBrandBackground2, 
        border: `1px solid ${tokens.colorBrandStroke2}`, 
        borderRadius: '4px'
    }
});

const ProjectSettingsDialog = ({ open, setOpen, projectId }) => {
    const styles = useStyles();
    const [activeTab, setActiveTab] = useState('members');

    // Data States
    const [members, setMembers] = useState([]);
    const [repos, setRepos] = useState([]);
    
    // Search & Add States
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [selectedRole, setSelectedRole] = useState('DEVELOPER');

    // Repo States
    const [newRepoName, setNewRepoName] = useState('');
    const [newRepoUrl, setNewRepoUrl] = useState('');

    useEffect(() => {
        if (open) {
            fetchMembers();
            fetchRepos();
            setSearchResults([]);
            setSearchQuery('');
            setSelectedRole('DEVELOPER');
        }
    }, [open, projectId]);

    // --- API CALLS ---
    const fetchMembers = async () => {
        try {
            const res = await api.get(`/projects/${projectId}/members`);
            setMembers(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchRepos = async () => {
        try {
            const res = await api.get(`/projects/${projectId}/repos`);
            setRepos(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleSearchUser = async () => {
        if (!searchQuery) return;
        try {
            const res = await api.get(`/auth/search?q=${searchQuery}`);
            const currentMemberIds = members.map(m => m.userId);
            const filteredUsers = res.data.filter(u => !currentMemberIds.includes(u.id));
            setSearchResults(filteredUsers);
        } catch (err) {
            alert('Search failed');
        }
    };

    const handleAddMember = async (userId) => {
        try {
            await api.post(`/projects/${projectId}/members`, { 
                userId, 
                role: selectedRole 
            });
            setSearchQuery('');
            setSearchResults([]);
            fetchMembers();
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to add member');
        }
    };

    const handleRemoveMember = async (userId) => {
        if (!window.confirm("Remove this user?")) return;
        try {
            await api.delete(`/projects/${projectId}/members/${userId}`);
            fetchMembers();
        } catch (err) {
            alert('Failed to remove member');
        }
    };

    const handleAddRepo = async () => {
        if (!newRepoName || !newRepoUrl) return;
        try {
            await api.post(`/projects/${projectId}/repos`, { name: newRepoName, repoUrl: newRepoUrl });
            setNewRepoName('');
            setNewRepoUrl('');
            fetchRepos();
        } catch (err) {
            alert('Failed to add repo');
        }
    };

    const handleRemoveRepo = async (repoId) => {
        try {
            await api.delete(`/projects/repos/${repoId}`);
            fetchRepos();
        } catch (err) {
            alert('Failed to remove repo');
        }
    };

    return (
        <Dialog open={open} onOpenChange={(e, data) => setOpen(data.open)}>
            <DialogSurface style={{ minWidth: '600px' }}>
                <DialogBody>
                    <DialogTitle>Project Settings</DialogTitle>
                    <DialogContent className={styles.container}>

                        <TabList selectedValue={activeTab} onTabSelect={(e, data) => setActiveTab(data.value)}>
                            <Tab icon={<PeopleRegular />} value="members">Team Members</Tab>
                            <Tab icon={<CodeRegular />} value="repos">Repositories</Tab>
                        </TabList>

                        {/* --- MEMBERS TAB --- */}
                        {activeTab === 'members' && (
                            <div style={{ marginTop: '20px' }}>
                                {/* Search & Add */}
                                <div className={styles.searchBox}>
                                    <Input
                                        placeholder="Search users by email..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        contentAfter={<SearchRegular onClick={handleSearchUser} style={{ cursor: 'pointer' }} />}
                                        style={{ flex: 1 }}
                                        onKeyDown={(e) => e.key === 'Enter' && handleSearchUser()}
                                    />
                                    <Button onClick={handleSearchUser}>Search</Button>
                                </div>

                                {/* SEARCH RESULTS */}
                                {searchResults.length > 0 && (
                                    <div style={{ 
                                        border: `1px solid ${tokens.colorNeutralStroke1}`, 
                                        padding: '10px', 
                                        marginBottom: '10px', 
                                        borderRadius: '4px' 
                                    }}>
                                        <Text weight="semibold" style={{ marginBottom: '10px', display: 'block' }}>
                                            Select User & Role:
                                        </Text>
                                        
                                        {searchResults.map(user => (
                                            <div key={user.id} className={styles.searchResultItem}>
                                                <Persona 
                                                    name={user.name} 
                                                    secondaryText={user.email} 
                                                    avatar={{ color: 'colorful' }}
                                                />
                                                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                                    <Select 
                                                        value={selectedRole}
                                                        onChange={(e, data) => setSelectedRole(data.value)}
                                                        style={{ minWidth: '120px' }}
                                                    >
                                                        <option value="DEVELOPER">Developer</option>
                                                        <option value="QA">QA</option>
                                                        <option value="PROJECT_MANAGER">Manager</option>
                                                        <option value="VIEWER">Viewer</option>
                                                    </Select>
                                                    
                                                    <Button appearance="primary" size="small" onClick={() => handleAddMember(user.id)}>
                                                        Add
                                                    </Button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* Current Members List */}
                                <div className={styles.list}>
                                    <Text weight="semibold">Current Team ({members.length})</Text>
                                    {members.map(m => (
                                        <div key={m.userId} className={styles.item}>
                                            <Persona
                                                name={m.User?.name}
                                                secondaryText={m.role.replace('_', ' ')}
                                                avatar={{ color: 'colorful' }}
                                            />
                                            {m.role !== 'PROJECT_MANAGER' && (
                                                <Button
                                                    icon={<DeleteRegular />}
                                                    appearance="subtle"
                                                    onClick={() => handleRemoveMember(m.userId)}
                                                />
                                            )}
                                            {m.role === 'PROJECT_MANAGER' && (
                                                <Badge appearance="tint">Owner</Badge>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* --- REPOSITORIES TAB --- */}
                        {activeTab === 'repos' && (
                            <div style={{ marginTop: '20px' }}>
                                
                                {/* 1. Webhook Instructions */}
                                <div className={styles.webhookBox}>
                                    <div style={{display:'flex', gap:'10px', alignItems:'center', marginBottom:'5px'}}>
                                        {/* Fixed Icon Color */}
                                        <GlobeRegular style={{color: tokens.colorBrandForeground1}}/>
                                        <Text weight="semibold">Enable Auto-Updates (Webhooks)</Text>
                                    </div>
                                    <Text size={200}>
                                        Add this URL to your GitHub Repository settings (Settings &gt; Webhooks &gt; Add webhook). 
                                        Select content type <b>application/json</b>.
                                    </Text>
                                    <div style={{
                                        marginTop:'10px', 
                                        padding:'8px', 
                                        // Fixed Background and Border
                                        backgroundColor: tokens.colorNeutralBackground1, 
                                        border: `1px dashed ${tokens.colorNeutralStroke2}`, 
                                        borderRadius:'4px',
                                        fontFamily:'monospace',
                                        fontSize:'12px',
                                        wordBreak:'break-all'
                                    }}>
                                        http://localhost:5000/api/webhooks/github
                                    </div>
                                    <Text size={100} style={{color: tokens.colorNeutralForeground3, marginTop:'5px', display:'block'}}>
                                        (Note: For local development, use <b>ngrok</b> to make this URL public.)
                                    </Text>
                                </div>

                                <div className={styles.searchBox} style={{marginTop:'20px'}}>
                                    <Input
                                        placeholder="Repo Name (e.g. Backend)"
                                        value={newRepoName}
                                        onChange={(e) => setNewRepoName(e.target.value)}
                                    />
                                    <Input
                                        placeholder="Git URL"
                                        value={newRepoUrl}
                                        onChange={(e) => setNewRepoUrl(e.target.value)}
                                        style={{ flex: 1 }}
                                    />
                                    <Button icon={<AddRegular />} onClick={handleAddRepo}>Link</Button>
                                </div>

                                <div className={styles.list}>
                                    {repos.map(repo => (
                                        <div key={repo.id} className={styles.item}>
                                            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                                <CodeRegular />
                                                <div>
                                                    <RouterLink 
                                                        to={`/projects/${projectId}/repos/${repo.id}`}
                                                        className={styles.repoLink}
                                                    >
                                                        {repo.name}
                                                    </RouterLink>
                                                    <div style={{ fontSize: '11px' }}>
                                                        <a 
                                                            href={repo.repoUrl} 
                                                            target="_blank" 
                                                            rel="noreferrer" 
                                                            style={{color: tokens.colorNeutralForeground3, textDecoration:'none'}}
                                                        >
                                                            {repo.repoUrl}
                                                        </a>
                                                    </div>
                                                </div>
                                            </div>
                                            <Button
                                                icon={<DeleteRegular />}
                                                appearance="subtle"
                                                onClick={() => handleRemoveRepo(repo.id)}
                                            />
                                        </div>
                                    ))}
                                    {repos.length === 0 && <Text style={{ color: tokens.colorNeutralForeground3 }}>No repositories linked.</Text>}
                                </div>
                            </div>
                        )}

                    </DialogContent>
                    <DialogActions>
                        <Button appearance="secondary" onClick={() => setOpen(false)}>Close</Button>
                    </DialogActions>
                </DialogBody>
            </DialogSurface>
        </Dialog>
    );
};

export default ProjectSettingsDialog;