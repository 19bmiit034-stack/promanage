import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { io } from 'socket.io-client'; // 🟢 Import Socket
import { useAuth } from '../../context/AuthContext'; // 🟢 Import Auth
import {
  makeStyles,
  Card,
  Text,
  Button,
  Spinner,
  Title3
} from '@fluentui/react-components';
import { CheckmarkCircleRegular, AlertUrgentRegular } from '@fluentui/react-icons';

const useStyles = makeStyles({
  container: { padding: '40px', maxWidth: '800px', margin: '0 auto' },
  list: { display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '20px' },
  card: { 
    display: 'flex', 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between',
    padding: '15px',
    borderLeft: '4px solid transparent'
  },
  unread: { borderLeftColor: '#0078d4', backgroundColor: '#f0f8ff' },
  meta: { color: '#666', fontSize: '12px', marginTop: '5px' }
});

const Notifications = () => {
  const styles = useStyles();
  const { user } = useAuth(); // 🟢 Get User
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  // 1. Fetch Initial Data
  useEffect(() => {
    fetchNotifications();
  }, []);

  // 2. 🟢 REAL-TIME LISTENER (Missing in your file)
  useEffect(() => {
    if (!user) return;

    // Connect
    const socket = io('http://localhost:5000');
    
    // Join Private User Room
    socket.emit('join_user', user.id);

    // Listen for new alerts
    socket.on('notification_received', (newNotif) => {
      console.log("Page received notification:", newNotif);
      // Add new notification to the TOP of the list
      setNotifications(prev => [newNotif, ...prev]);
    });

    return () => socket.disconnect();
  }, [user]);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications/notifications');
      setNotifications(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id) => {
    try {
      await api.patch(`/notifications/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => 
        n.id === id ? { ...n, isRead: true } : n
      ));
    } catch (err) {
      alert('Failed to update status');
    }
  };

  if (loading) return <div style={{textAlign:'center', marginTop:'50px'}}><Spinner /></div>;

  return (
    <div className={styles.container}>
      <Title3>Notifications</Title3>
      
      <div className={styles.list}>
        {notifications.map(notif => (
          <Card key={notif.id} className={`${styles.card} ${!notif.isRead ? styles.unread : ''}`}>
            <div style={{display:'flex', gap:'15px', alignItems:'start'}}>
              <div style={{marginTop:'3px', color: notif.isRead ? '#999' : '#0078d4'}}>
                {notif.isRead ? <CheckmarkCircleRegular /> : <AlertUrgentRegular />}
              </div>
              <div>
                <Text weight={notif.isRead ? 'regular' : 'semibold'} size={400}>
                  {notif.title}
                </Text>
                <div style={{marginTop:'5px'}}>{notif.message}</div>
                <div className={styles.meta}>{new Date(notif.createdAt).toLocaleString()}</div>
              </div>
            </div>

            {!notif.isRead && (
              <Button size="small" onClick={() => markAsRead(notif.id)}>Mark Read</Button>
            )}
          </Card>
        ))}

        {notifications.length === 0 && (
          <div style={{textAlign:'center', color:'#999', marginTop:'20px'}}>
            No notifications found.
          </div>
        )}
      </div>
    </div>
  );
};

export default Notifications;