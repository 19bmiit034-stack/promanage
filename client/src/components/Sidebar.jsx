import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  makeStyles, 
  TabList, 
  Tab, 
  tokens 
} from '@fluentui/react-components';
import { 
  HomeRegular, 
  BoardRegular, 
  BranchRegular, // Represents Repos
  SettingsRegular,
  SignOutRegular 
} from '@fluentui/react-icons';
import { useAuth } from '../context/AuthContext';

const useStyles = makeStyles({
  container: {
    display: 'flex',
    flexDirection: 'column',
    width: '240px',
    backgroundColor: '#f0f0f0', // Light gray sidebar
    height: '100%',
    borderRight: `1px solid ${tokens.colorNeutralStroke1}`,
    paddingTop: '10px',
  },
  bottomSection: {
    marginTop: 'auto', // Pushes logout to bottom
    paddingBottom: '20px',
  }
});

const Sidebar = () => {
  const styles = useStyles();
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();

  const onTabSelect = (event, data) => {
    if (data.value === 'logout') {
      logout();
      navigate('/login');
    } else {
      navigate(data.value);
    }
  };

  return (
    <div className={styles.container}>
      <TabList 
        vertical 
        selectedValue={location.pathname} 
        onTabSelect={onTabSelect}
        size="large"
      >
        <Tab value="/" icon={<HomeRegular />}>Overview</Tab>
        <Tab value="/projects" icon={<BoardRegular />}>Boards</Tab>
        <Tab value="/repos" icon={<BranchRegular />}>Repos</Tab>
        <Tab value="/settings" icon={<SettingsRegular />}>Settings</Tab>
      </TabList>

      <div className={styles.bottomSection}>
        <TabList vertical onTabSelect={onTabSelect} size='large'>
           <Tab value="logout" icon={<SignOutRegular />}>Sign Out</Tab>
        </TabList>
      </div>
    </div>
  );
};

export default Sidebar;