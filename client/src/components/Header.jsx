import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client'; // 🟢 Import Socket
import api from '../api/axios';
import { 
  makeStyles, 
  Avatar, 
  Title3, 
  Text,
  Menu,
  MenuTrigger,
  MenuList,
  MenuItem,
  MenuPopover,
  Badge // FluentUI Badge
} from '@fluentui/react-components';
import { 
  PersonRegular, 
  SignOutRegular, 
  AlertRegular // 🟢 Bell Icon
} from '@fluentui/react-icons';
import { useAuth } from '../context/AuthContext';

const useStyles = makeStyles({
  container: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: '48px',
    backgroundColor: '#0078d4', 
    color: 'white',
    padding: '0 20px',
  },
  logoArea: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    cursor: 'pointer'
  },
  rightArea: { // 🟢 Container for Bell + User
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
  },
  whiteText: { color: 'white' },
  notificationWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    cursor: 'pointer'
  }
});

const Header = () => {
  const styles = useStyles();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  
  const [unreadCount, setUnreadCount] = useState(0);

  // 🟢 SOCKET LISTENER FOR BELL
  useEffect(() => {
    if (!user) return;

    // 1. Fetch Initial Count
    const fetchUnread = async () => {
      try {
        const res = await api.get('/notifications/unread-count');
        setUnreadCount(res.data.count || 0);
      } catch (err) {
        console.error("Failed to fetch notifications");
      }
    };
    fetchUnread();

    // 2. Connect Socket
    const socket = io('http://localhost:5000');
    socket.emit('join_user', user.id);

    // 3. Listen for Alerts
    socket.on('notification_received', (data) => {
      console.log("Header received alert:", data);
      setUnreadCount(prev => prev + 1);
    });

    return () => socket.disconnect();
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className={styles.container}>
      {/* Logo */}
      <div className={styles.logoArea} onClick={() => navigate('/')}>
        <Title3 className={styles.whiteText}>ProManage</Title3>
        <Text className={styles.whiteText}>| Azure Clone</Text>
      </div>

      <div className={styles.rightArea}>
        
        {/* 🟢 Notification Bell */}
        <div className={styles.notificationWrapper} onClick={() => navigate('/notifications')}>
          <AlertRegular style={{ fontSize: '24px', color: 'white' }} />
          {unreadCount > 0 && (
            <Badge 
              appearance="filled" 
              color="danger" 
              shape="circular"
              style={{ position: 'absolute', top: '-5px', right: '-5px', minWidth: '18px', height: '18px', fontSize:'10px' }}
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </Badge>
          )}
        </div>

        {/* User Menu */}
        <Menu>
          <MenuTrigger disableButtonEnhancement>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
              <Text className={styles.whiteText}>{user?.name}</Text>
              <Avatar name={user?.name} color="colorful" />
            </div>
          </MenuTrigger>

          <MenuPopover>
            <MenuList>
              <MenuItem icon={<PersonRegular />} onClick={() => navigate('/profile')}>
                My Profile
              </MenuItem>
              <MenuItem icon={<SignOutRegular />} onClick={handleLogout}>
                Logout
              </MenuItem>
            </MenuList>
          </MenuPopover>
        </Menu>
      </div>
    </div>
  );
};

export default Header;