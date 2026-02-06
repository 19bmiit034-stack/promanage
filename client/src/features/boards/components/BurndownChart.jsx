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
import api from '../../../api/axios';
import { Spinner, Text, makeStyles, tokens } from '@fluentui/react-components';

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
    // 1. Force White Background (Standard "Card" look)
    backgroundColor: 'white', 
    borderRadius: '8px',
    // 2. Use a subtle shadow that works in both themes
    boxShadow: tokens.shadow4, 
    minHeight: '300px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    // 3. Force Dark Text so it's readable on the white card
    color: '#242424' 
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
  if (error) return <div className={styles.container}><Text style={{color: '#d13438'}}>{error}</Text></div>;

  // Chart Configuration
  const data = {
    labels: chartData.dates,
    datasets: [
      {
        label: 'Ideal Trend',
        data: chartData.ideal,
        borderColor: 'rgba(150, 150, 150, 0.5)', // Standard Grey
        backgroundColor: 'rgba(150, 150, 150, 0.5)',
        borderDash: [5, 5], 
        pointRadius: 0,
        tension: 0.1
      },
      {
        label: 'Actual Remaining',
        data: chartData.actual,
        borderColor: '#0078d4', // Standard Brand Blue (looks good on white)
        backgroundColor: 'rgba(0, 120, 212, 0.2)',
        tension: 0.2, 
        fill: true
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { 
        position: 'top',
        labels: {
            color: '#333' // Force Dark Text
        }
      },
      title: {
        display: true,
        text: `Sprint Scope: ${chartData.totalScope} Story Points`,
        color: '#333' // Force Dark Text
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        title: { 
            display: true, 
            text: 'Remaining Story Points',
            color: '#666' // Standard Grey
        },
        ticks: {
            color: '#666'
        },
        grid: {
            color: '#e0e0e0' // Light Grey Grid
        }
      },
      x: {
        ticks: {
            color: '#666'
        },
        grid: {
            color: '#e0e0e0'
        }
      }
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        {/* Force color inheritance so it takes the container's dark text */}
        <Text weight="semibold" size={400} style={{ color: 'inherit' }}>
          Sprint Burndown
        </Text>
      </div>
      <div style={{ width: '100%', height: '300px' }}>
        <Line data={data} options={options} />
      </div>
    </div>
  );
};

export default BurndownChart;