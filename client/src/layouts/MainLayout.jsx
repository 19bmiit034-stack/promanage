import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { makeStyles } from '@fluentui/react-components';

const useStyles = makeStyles({
  root: {
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    width: '100vw',
    overflow: 'hidden', 
  },
  contentWrapper: {
    display: 'flex',
    flex: 1, 
    overflow: 'hidden',
  },
  mainContent: {
    flex: 1,
    padding: '20px',
    overflow: 'hidden', 
    backgroundColor: '#ffffff',
    display: 'flex',    
    flexDirection: 'column' 
  }
});

const MainLayout = () => {
  const styles = useStyles();

  return (
    <div className={styles.root}>
      {/* Top Header */}
      <Header />
      
      <div className={styles.contentWrapper}>
        {/* Left Sidebar */}
        <Sidebar />

        {/* Dynamic Page Content */}
        <main className={styles.mainContent}>
          <Outlet /> {/* This is where the specific page renders */}
        </main>
      </div>
    </div>
  );
};

export default MainLayout;