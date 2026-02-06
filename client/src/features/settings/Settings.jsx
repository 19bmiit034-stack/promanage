import React, { useState } from 'react';
import api from '../../api/axios';
import { 
    makeStyles, 
    Title2,
    Title3, 
    Subtitle2, 
    Text,
    Switch, 
    Button, 
    Input, 
    Label, 
    Avatar,
    Card,
    Divider,
    TabList,
    Tab,
    Badge,
    Spinner,
    shorthands,
    tokens 
} from '@fluentui/react-components';
import { 
    PersonRegular, 
    AlertRegular, 
    ColorRegular,
    SaveRegular,
    LockClosedRegular
} from '@fluentui/react-icons';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

const useStyles = makeStyles({
    container: { 
        padding: '20px 40px', 
        width: '100%', 
        height: '100%', 
        overflowY: 'auto',
        boxSizing: 'border-box',
        backgroundColor: tokens.colorNeutralBackground2, 
    },
    header: { marginBottom: '30px' },
    layout: { 
        display: 'flex', 
        gap: '30px',
        '@media (max-width: 768px)': { flexDirection: 'column' }
    },
    sidebar: { 
        width: '250px', 
        display: 'flex', 
        flexDirection: 'column', 
        gap: '10px' 
    },
    content: { 
        flex: 1, 
        maxWidth: '800px', 
        display: 'flex', 
        flexDirection: 'column', 
        gap: '20px' 
    },
    card: { 
        ...shorthands.padding('25px'), 
        display: 'flex', 
        flexDirection: 'column', 
        gap: '20px',
        boxShadow: tokens.shadow4,
        backgroundColor: tokens.colorNeutralBackground1, 
    },
    row: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
    inputGroup: { display: 'flex', flexDirection: 'column', gap: '8px' },
    subText: { color: tokens.colorNeutralForeground3 } 
});

const Settings = () => {
    const styles = useStyles();
    const { user } = useAuth();
    
    // 1. Use the correct property from your ThemeContext
    const { currentThemeName, toggleTheme } = useTheme();
    const isDarkMode = currentThemeName === 'dark' || currentThemeName === 'teamsDark';
    
    const [activeTab, setActiveTab] = useState('account');
    
    // States
    const [passwordData, setPasswordData] = useState({ current: '', new: '' });
    const [loading, setLoading] = useState(false);
    
    // Notification States
    const [notifs, setNotifs] = useState({
        emailAssignment: true,
        projectInvites: true,
        marketing: false
    });

    // --- HANDLERS ---
    
    const handlePasswordChange = async () => {
        if (!passwordData.new || passwordData.new.length < 6) return alert("Password must be at least 6 characters.");
        setLoading(true);
        try {
            await api.post('/auth/change-password', { newPassword: passwordData.new });
            alert("Password updated successfully!");
            setPasswordData({ current: '', new: '' });
        } catch (err) {
            alert('Failed to update password');
        } finally {
            setLoading(false);
        }
    };

    const handleNotifToggle = (key) => {
        setNotifs(prev => ({ ...prev, [key]: !prev[key] }));
    };

    return (
        <div className={styles.container}> 
            
            <div className={styles.header}>
                <Title2>Settings</Title2>
                <Subtitle2 style={{display:'block', color: tokens.colorNeutralForeground3}}>
                    Manage your account, preferences, and security
                </Subtitle2>
            </div>

            <div className={styles.layout}>
                {/* Left Sidebar Navigation */}
                <div className={styles.sidebar}>
                    <TabList 
                        vertical 
                        selectedValue={activeTab} 
                        onTabSelect={(e, data) => setActiveTab(data.value)}
                        size="large"
                    >
                        <Tab value="account" icon={<PersonRegular />}>Account</Tab>
                        <Tab value="security" icon={<LockClosedRegular />}>Login & Security</Tab>
                        <Tab value="notifications" icon={<AlertRegular />}>Notifications</Tab>
                        <Tab value="appearance" icon={<ColorRegular />}>Appearance</Tab>
                    </TabList>
                </div>

                {/* Right Content Area */}
                <div className={styles.content}>
                    
                    {/* --- ACCOUNT TAB --- */}
                    {activeTab === 'account' && (
                        <Card className={styles.card}>
                            <div style={{display:'flex', alignItems:'center', gap:'20px'}}>
                                <Avatar color="colorful" name={user?.name} size={96} />
                                <div>
                                    <Title3>{user?.name}</Title3>
                                    <Text className={styles.subText} style={{display:'block'}}>
                                        {user?.email}
                                    </Text>
                                    <Badge appearance="outline" color={user?.role === 'ADMIN' ? 'danger' : 'brand'}>
                                        {user?.role}
                                    </Badge>
                                </div>
                            </div>
                            <Divider />
                            <div className={styles.inputGroup}>
                                <Label>Display Name</Label>
                                <Input defaultValue={user?.name} />
                            </div>
                            <div className={styles.inputGroup}>
                                <Label>Email Address</Label>
                                <Input defaultValue={user?.email} disabled />
                                <Text size={200} className={styles.subText}>
                                    Email cannot be changed manually.
                                </Text>
                            </div>
                            <div>
                                <Button appearance="primary" icon={<SaveRegular />}>Save Profile</Button>
                            </div>
                        </Card>
                    )}

                    {/* --- SECURITY TAB --- */}
                    {activeTab === 'security' && (
                        <Card className={styles.card}>
                            <Text weight="semibold" size={500}>Change Password</Text>
                            <Divider />
                            <div className={styles.inputGroup}>
                                <Label>New Password</Label>
                                <Input 
                                    type="password" 
                                    value={passwordData.new}
                                    onChange={(e) => setPasswordData({...passwordData, new: e.target.value})}
                                    placeholder="Enter new password (min 6 chars)"
                                />
                            </div>
                            <div>
                                <Button 
                                    appearance="primary" 
                                    onClick={handlePasswordChange}
                                    disabled={loading || !passwordData.new}
                                >
                                    {loading ? <Spinner size="tiny" /> : 'Update Password'}
                                </Button>
                            </div>
                        </Card>
                    )}

                    {/* --- NOTIFICATIONS TAB --- */}
                    {activeTab === 'notifications' && (
                        <Card className={styles.card}>
                            <Text weight="semibold" size={500}>Email Preferences</Text>
                            <Divider />
                            
                            <div className={styles.row}>
                                <div>
                                    <Text block weight="semibold">Task Assignments</Text>
                                    <Text size={200} className={styles.subText}>
                                        Get notified when you are assigned a task
                                    </Text>
                                </div>
                                <Switch checked={notifs.emailAssignment} onChange={() => handleNotifToggle('emailAssignment')} />
                            </div>

                            <div className={styles.row}>
                                <div>
                                    <Text block weight="semibold">Project Invitations</Text>
                                    <Text size={200} className={styles.subText}>
                                        Get notified when invited to a new project
                                    </Text>
                                </div>
                                <Switch checked={notifs.projectInvites} onChange={() => handleNotifToggle('projectInvites')} />
                            </div>

                            <div className={styles.row}>
                                <div>
                                    <Text block weight="semibold">Marketing Emails</Text>
                                    <Text size={200} className={styles.subText}>
                                        Receive news and updates about ProManage
                                    </Text>
                                </div>
                                <Switch checked={notifs.marketing} onChange={() => handleNotifToggle('marketing')} />
                            </div>
                        </Card>
                    )}

                    {/* --- APPEARANCE TAB --- */}
                    {activeTab === 'appearance' && (
                        <Card className={styles.card}>
                            <Text weight="semibold" size={500}>Theme Settings</Text>
                            <Divider />
                            <div className={styles.row}>
                                <div style={{display:'flex', alignItems:'center', gap:'10px'}}>
                                    <div style={{
                                        width:'30px', 
                                        height:'30px', 
                                        background: tokens.colorNeutralBackground1, 
                                        borderRadius:'50%', 
                                        border: `1px solid ${tokens.colorNeutralStroke1}`
                                    }}></div> 
                                    <div>
                                        <Text block weight="semibold">Dark Mode</Text>
                                        <Text size={200} className={styles.subText}>
                                            {isDarkMode ? 'Dark mode is active' : 'Switch to Dark Mode'}
                                        </Text>
                                    </div>
                                </div>
                                <Switch checked={isDarkMode} onChange={toggleTheme} />
                            </div>
                        </Card>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Settings;