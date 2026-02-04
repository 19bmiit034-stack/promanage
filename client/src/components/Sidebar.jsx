import React from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom'; // <--- Add useParams
import {
  makeStyles,
  TabList,
  Tab,
  tokens
} from '@fluentui/react-components';
import {
  HomeRegular,
  BoardRegular, // Use this for "Board"
  BranchRegular,
  SettingsRegular,
  SignOutRegular
} from '@fluentui/react-icons';
import { useAuth } from '../context/AuthContext';

const useStyles = makeStyles({
  container: {
    display: 'flex',
    flexDirection: 'column',
    width: '240px',
    backgroundColor: tokens.colorNeutralBackground2, 
    height: '100%',
    borderRight: `1px solid ${tokens.colorNeutralStroke1}`,
    paddingTop: '10px',
  },
  bottomSection: {
    marginTop: 'auto',
    paddingBottom: '20px',
  }
});

const Sidebar = () => {
  const styles = useStyles();
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();
  
  // 1. Get Project ID from URL (if we are inside a project)
  // Note: useParams works here because Sidebar is inside the Router context
  // But strictly speaking, useParams matches the Route path. 
  // If Sidebar is rendered in MainLayout, we need to extract logic differently or rely on path parsing.
  // A safe way is to parse the pathname.
  
  const pathParts = location.pathname.split('/');
  const projectIndex = pathParts.indexOf('projects');
  const projectId = projectIndex !== -1 ? pathParts[projectIndex + 1] : null;

  // 2. Determine Routes dynamically
  const dashboardRoute = projectId ? `/projects/${projectId}` : '/';
  const reposRoute = projectId ? `/projects/${projectId}/repos` : '/repos';
  
  // 3. Determine active tab value for highlighting
  const getSelectedValue = () => {
    if (location.pathname.includes('/repos')) return '/repos'; // Matches our dynamic key below
    if (location.pathname.includes('/settings')) return '/settings';
    if (location.pathname === '/' || location.pathname.includes('/projects')) return '/';
    return location.pathname;
  };

  const onTabSelect = (event, data) => {
    if (data.value === 'logout') {
      logout();
      navigate('/login');
    } else if (data.value === '/repos') {
       // Navigate to the dynamic repo route
       navigate(reposRoute);
    } else if (data.value === '/') {
       navigate(dashboardRoute);
    } else {
       navigate(data.value);
    }
  };

  return (
    <div className={styles.container}>
      <TabList
        vertical
        selectedValue={getSelectedValue()}
        onTabSelect={onTabSelect}
        size="large"
      >
        {/* Dynamic Label: Dashboard (Global) vs Board (Project) */}
        <Tab value="/" icon={projectId ? <BoardRegular /> : <HomeRegular />}>
            {projectId ? 'Board' : 'Dashboard'}
        </Tab>
        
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