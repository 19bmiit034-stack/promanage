import React from 'react';
import { 
  makeStyles, 
  Avatar, 
  Title3, 
  Text,
  tokens 
} from '@fluentui/react-components';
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
  },
  userArea: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  whiteText: {
    color: 'white', // Force white text for header
  }
});

const Header = () => {
  const styles = useStyles();
  const { user } = useAuth();

  return (
    <div className={styles.container}>
      <div className={styles.logoArea}>
        <Title3 className={styles.whiteText}>ProManage</Title3>
        <Text className={styles.whiteText}>| Azure Clone</Text>
      </div>

      <div className={styles.userArea}>
        <Text className={styles.whiteText}>{user?.name}</Text>
        <Avatar name={user?.name} color="colorful" />
      </div>
    </div>
  );
};

export default Header;