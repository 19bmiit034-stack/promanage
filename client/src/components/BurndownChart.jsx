import React, { useEffect, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import api from '../api/axios';
import { Spinner, Text, makeStyles } from '@fluentui/react-components';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const useStyles = makeStyles({
  container: {
    padding: '20px',
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    minHeight: '300px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center'
  },
  header: {
    marginBottom: '15px',
    width: '100%',
    textAlign: 'left'
  }
});

const BurndownChart = ({ sprintId }) => {
  const styles = useStyles();
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (sprintId && sprintId !== 'BACKLOG') {
      fetchBurndown();
    }
  }, [sprintId]);

  const fetchBurndown = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/projects/sprints/${sprintId}/burndown`);
      setChartData(res.data);
    } catch (err) {
      console.error(err);
      setError("Failed to load analytics");
    } finally {
      setLoading(false);
    }
  };

  if (!sprintId || sprintId === 'BACKLOG') {
    return (
        <div className={styles.container}>
            <Text>Select an Active Sprint to view the Burndown Chart.</Text>
        </div>
    );
  }

  if (loading) return <div className={styles.container}><Spinner label="Calculating velocity..." /></div>;
  if (error) return <div className={styles.container}><Text style={{color: 'red'}}>{error}</Text></div>;

  // Chart Configuration
  const data = {
    labels: chartData.dates,
    datasets: [
      {
        label: 'Ideal Trend',
        data: chartData.ideal,
        borderColor: 'rgba(150, 150, 150, 0.5)',
        backgroundColor: 'rgba(150, 150, 150, 0.5)',
        borderDash: [5, 5], 
        pointRadius: 0,
        tension: 0.1
      },
      {
        label: 'Actual Remaining',
        data: chartData.actual,
        borderColor: '#0078d4', 
        backgroundColor: 'rgba(0, 120, 212, 0.2)',
        tension: 0.2, 
        fill: true
      }
    ]
  };

  const options = {
    responsive: true,
    plugins: {
      legend: { position: 'top' },
      title: {
        display: true,
        text: `Sprint Scope: ${chartData.totalScope} Story Points`
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        title: { display: true, text: 'Remaining Story Points' }
      }
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Text weight="semibold" size={400}>Sprint Burndown</Text>
      </div>
      <div style={{ width: '100%', height: '300px' }}>
        <Line data={data} options={options} />
      </div>
    </div>
  );
};

export default BurndownChart;