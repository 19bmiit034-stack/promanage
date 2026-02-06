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
  BranchRegular,
  SettingsRegular,
  SignOutRegular,
  RocketRegular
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
  const pathParts = location.pathname.split('/');
  const projectIndex = pathParts.indexOf('projects');
  const projectId = projectIndex !== -1 ? pathParts[projectIndex + 1] : null;

  // 2. Determine Routes dynamically
  const dashboardRoute = projectId ? `/projects/${projectId}` : '/';
  const reposRoute = projectId ? `/projects/${projectId}/repos` : '/repos';
  const pipelinesRoute = projectId ? `/projects/${projectId}/pipelines` : null;
  
  // 3. Determine active tab value for highlighting
  const getSelectedValue = () => {
    if (location.pathname.includes('/repos')) return '/repos'; 
    if (location.pathname.includes('/pipelines')) return '/pipelines';
    if (location.pathname.includes('/settings')) return '/settings';
    if (location.pathname === '/' || location.pathname.includes('/projects')) return '/';
    return location.pathname;
  };

  const onTabSelect = (event, data) => {
    if (data.value === 'logout') {
      logout();
      navigate('/login');
    } else if (data.value === '/repos') {
       navigate(reposRoute);
    } else if (data.value === '/pipelines') {
       if (pipelinesRoute) navigate(pipelinesRoute);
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
        
        {/* Only show Pipelines if we are inside a project context */}
        {projectId && (
          <Tab value="/pipelines" icon={<RocketRegular />}>Pipelines</Tab>
        )}
        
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