import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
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
  Badge,
  tokens,
  mergeClasses 
} from '@fluentui/react-components';
import { 
  PersonRegular, 
  SignOutRegular, 
  AlertRegular
} from '@fluentui/react-icons';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext'; 

const useStyles = makeStyles({
  container: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: '48px',
    padding: '0 20px',
    transition: 'background-color 0.3s ease, color 0.3s ease'
  },

  lightTheme: {
    backgroundColor: tokens.colorBrandBackground, // Blue (#0078d4)
    color: tokens.colorNeutralForegroundOnBrand, 
    borderBottom: 'none'
  },

  darkTheme: {
    backgroundColor: tokens.colorNeutralBackground1,
    color: tokens.colorNeutralForeground1, 
    borderBottom: `1px solid ${tokens.colorNeutralStroke1}`
  },

  logoArea: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    cursor: 'pointer'
  },
  rightArea: {
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
  },
  
  // Icon Wrapper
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
  const { currentThemeName } = useTheme(); 
  
  const [unreadCount, setUnreadCount] = useState(0);

  const isDarkMode = currentThemeName === 'dark' || currentThemeName === 'teamsDark';

  useEffect(() => {
    if (!user) return;

    const fetchUnread = async () => {
      try {
        const res = await api.get('/notifications/unread-count');
        setUnreadCount(res.data.count || 0);
      } catch (err) {
        console.error("Failed to fetch notifications");
      }
    };
    fetchUnread();

    const socket = io('http://localhost:5000');
    socket.emit('join_user', user.id);

    socket.on('notification_received', (data) => {
      setUnreadCount(prev => prev + 1);
    });

    return () => socket.disconnect();
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div 
      className={mergeClasses(
        styles.container, 
        isDarkMode ? styles.darkTheme : styles.lightTheme
      )}
    >
      {/* Logo Area */}
      <div className={styles.logoArea} onClick={() => navigate('/')}>
        <Title3 
          style={{ 
            color: isDarkMode ? tokens.colorBrandForeground1 : 'white' 
          }}
        >
          ProManage
        </Title3>
        <Text 
          style={{ 
             color: isDarkMode ? tokens.colorNeutralForeground2 : 'white',
             opacity: isDarkMode ? 1 : 0.8
          }}
        >
          | Azure Clone
        </Text>
      </div>

      <div className={styles.rightArea}>
        
        {/* Notification Bell */}
        <div className={styles.notificationWrapper} onClick={() => navigate('/notifications')}>
          <AlertRegular 
            style={{ 
              fontSize: '24px',
              color: 'inherit' 
            }} 
          />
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
              <Text style={{ color: 'inherit', fontWeight: 600 }}>{user?.name}</Text>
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