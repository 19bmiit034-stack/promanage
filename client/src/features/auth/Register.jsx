import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../api/axios';
import {
  makeStyles,
  Card,
  Input,
  Button,
  Text,
  Title3,
  Label,
  Spinner,
  tokens 
} from '@fluentui/react-components';

const useStyles = makeStyles({
  container: {
    height: '100vh',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: tokens.colorNeutralBackground2 
  },
  card: {
    width: '400px',
    padding: '40px',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    backgroundColor: tokens.colorNeutralBackground1, 
    boxShadow: tokens.shadow16 
  },
  field: { display: 'flex', flexDirection: 'column', gap: '5px' },
  subtitle: {
    display: 'block', 
    color: tokens.colorNeutralForeground3, 
    marginTop: '5px',
    textAlign: 'center' 
  },
  error: {
    color: tokens.colorPaletteRedForeground1,
    textAlign: 'center'
  },
  link: {
    color: tokens.colorBrandForegroundLink, 
    textDecoration: 'none',
    fontWeight: '600'
  }
});

const Register = () => {
  const styles = useStyles();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const res = await api.post('/auth/signup', formData);
      
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      navigate('/dashboard'); 
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <Card className={styles.card}>
        <div style={{ textAlign: 'center' }}>
          <Title3>Create Account</Title3>
          <Text className={styles.subtitle}>
            Join ProManage today
          </Text>
        </div>

        {error && <div className={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <div className={styles.field}>
            <Label required>Full Name</Label>
            <Input 
              value={formData.name} 
              onChange={(e) => setFormData({...formData, name: e.target.value})} 
              required 
            />
          </div>
          <div className={styles.field}>
            <Label required>Email</Label>
            <Input 
              type="email" 
              value={formData.email} 
              onChange={(e) => setFormData({...formData, email: e.target.value})} 
              required 
            />
          </div>
          <div className={styles.field}>
            <Label required>Password</Label>
            <Input 
              type="password" 
              value={formData.password} 
              onChange={(e) => setFormData({...formData, password: e.target.value})} 
              required 
            />
          </div>
          
          <Button type="submit" appearance="primary" size="large" disabled={loading}>
            {loading ? <Spinner size="tiny" /> : 'Sign Up'}
          </Button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '10px' }}>
          <Text>Already have an account? <Link to="/login" className={styles.link}>Login</Link></Text>
        </div>
      </Card>
    </div>
  );
};

export default Register;