import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import CreateProjectDialog from '../dashboard/components/CreateProjectDialog'; 
import {
  makeStyles,
  Button,
  Card,
  CardHeader,
  CardFooter,
  Text,
  Title3,
  Spinner,
  shorthands,
  tokens
} from '@fluentui/react-components';
import { AddRegular, BoardRegular, ArrowRightRegular } from '@fluentui/react-icons';

const useStyles = makeStyles({
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    height: '100%',
    overflowY: 'auto',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '10px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '20px',
  },
  card: {
    ...shorthands.padding('20px'),
    cursor: 'pointer',
    ':hover': {
      backgroundColor: tokens.colorNeutralBackground1Hover,
    },
  },
  cardDesc: {
    color: tokens.colorNeutralForeground2,
    marginTop: '10px',
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
    height: '40px' 
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '300px',
    color: tokens.colorNeutralForeground3,
    gap: '10px',
  }
});

const Dashboard = () => {
  const styles = useStyles();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Dialog State
  const [isDialogOpen, setIsDialogOpen] = useState(false); 

  // Fetch Projects
  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await api.get('/projects/my-projects');
      setProjects(response.data);
    } catch (err) {
      console.error('Failed to fetch projects', err);
    } finally {
      setLoading(false);
    }
  };

  // Callback when a new project is created
  const handleProjectCreated = (newProject) => {
    setProjects([newProject, ...projects]); // Add to top of list
  };

  if (loading) return <Spinner label="Loading projects..." />;

  return (
    <div className={styles.container}>
      {/* Page Header */}
      <div className={styles.header}>
        <Title3>My Projects</Title3>
        <Button 
          appearance="primary" 
          icon={<AddRegular />}
          onClick={() => setIsDialogOpen(true)} // <--- OPEN DIALOG
        >
          New Project
        </Button>
      </div>

      {/* Project Grid */}
      {projects.length > 0 ? (
        <div className={styles.grid}>
          {projects.map((project) => (
            <Card 
              key={project.id} 
              className={styles.card}
              onClick={() => navigate(`/projects/${project.id}`)}
            >
              <CardHeader
                image={<BoardRegular style={{ fontSize: '24px', color: '#0078d4' }} />}
                header={<Text weight="semibold" size={400}>{project.name}</Text>}
                description={<Text size={200}>Created {new Date(project.createdAt).toLocaleDateString()}</Text>}
              />
              <Text className={styles.cardDesc}>
                {project.description || 'No description provided.'}
              </Text>
              
              <CardFooter>
                 <Button icon={<ArrowRightRegular />} appearance="subtle">Open Board</Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <div className={styles.emptyState}>
          <BoardRegular style={{ fontSize: '48px' }} />
          <Text size={400}>You don't have any projects yet.</Text>
          <Button 
            appearance="primary" 
            icon={<AddRegular />}
            onClick={() => setIsDialogOpen(true)} // <--- OPEN DIALOG HERE TOO
          >
            Create your first project
          </Button>
        </div>
      )}

      {/* The Dialog Component */}
      <CreateProjectDialog 
        open={isDialogOpen} 
        setOpen={setIsDialogOpen} 
        onProjectCreated={handleProjectCreated}
      />
    </div>
  );
};

export default Dashboard;