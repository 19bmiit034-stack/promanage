import React, { useState } from 'react';
import api from '../api/axios';
import {
    makeStyles,
    Card,
    Input,
    Button,
    Text,
    Title3,
    Label,
    Avatar,
    TabList,
    Tab,
    Badge
} from '@fluentui/react-components';
import { PersonRegular, LockClosedRegular } from '@fluentui/react-icons';

const useStyles = makeStyles({
    container: {
        padding: '40px',
        maxWidth: '700px',
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column' 
    },

    header: {
        display: 'flex',
        alignItems: 'center',
        gap: '20px',
        marginBottom: '20px',
        justifyContent: 'center'
    },

    tabContainer: {
        display: 'flex',
        justifyContent: 'center',
        marginBottom: '20px'
    },

    tabContentSlot: {
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
    },

    fixedCard: {
        width: '420px',       
        height: '100%',      
        padding: '24px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: '15px' 
    }
});

const Profile = () => {
    const styles = useStyles();
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    const [activeTab, setActiveTab] = useState('details');

    const [newPassword, setNewPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChangePassword = async () => {
        if (newPassword.length < 6) return alert("Password too short");
        setLoading(true);
        try {
            await api.post('/auth/change-password', { newPassword });
            alert("Password updated successfully!");
            setNewPassword('');
        } catch (err) {
            alert('Failed to update password');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <Avatar name={user.name} size={96} color="colorful" />
                <div>
                    <Title3>{user.name}</Title3>
                    <div style={{marginTop: '5px'}}>
                        <Badge appearance="outline">{user.role}</Badge>
                    </div>
                </div>
            </div>

            <div className={styles.tabContainer}>
                <TabList selectedValue={activeTab} onTabSelect={(e, data) => setActiveTab(data.value)}>
                    <Tab value="details" icon={<PersonRegular />}>Account Details</Tab>
                    <Tab value="security" icon={<LockClosedRegular />}>Security</Tab>
                </TabList>
            </div>

            <div className={styles.tabContentSlot}>
                {activeTab === 'details' && (
                    <Card className={styles.fixedCard}>
                        <div>
                            <Label>Email Address</Label>
                            <Input value={user.email} disabled style={{ width: '100%' }} />
                            <Text size={200} style={{ color: '#777', display: 'block', marginTop: '5px' }}>
                                Email cannot be changed.
                            </Text>
                        </div>

                        <div>
                            <Label>User ID</Label>
                            <Input value={`#${user.id}`} disabled style={{ width: '100%' }} />
                        </div>
                    </Card>
                )}

                {activeTab === 'security' && (
                    <Card className={styles.fixedCard}>
                        <div>
                            <Text weight="semibold" size={400}>Change Password</Text>
                        </div>

                        <div>
                            <Label>New Password</Label>
                            <Input
                                type="password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                placeholder="Enter new password"
                                style={{ width: '100%' }}
                            />
                        </div>

                        <Button
                            appearance="primary"
                            onClick={handleChangePassword}
                            disabled={loading}
                            style={{ marginTop: '10px' }}
                        >
                            {loading ? 'Updating...' : 'Update Password'}
                        </Button>
                    </Card>
                )}
            </div>

        </div>
    );
};

export default Profile;