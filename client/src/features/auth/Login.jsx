import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Card,
  Input,
  Label,
  Button,
  Title3,
  makeStyles,
  shorthands,
  Text,
  Spinner,
  tokens 
} from '@fluentui/react-components';
import { PersonRegular, LockClosedRegular } from '@fluentui/react-icons';

const useStyles = makeStyles({
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    backgroundColor: tokens.colorNeutralBackground2, 
  },
  card: {
    width: '400px',
    ...shorthands.padding('40px'),
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    backgroundColor: tokens.colorNeutralBackground1, 
    boxShadow: tokens.shadow16, 
  },
  logo: {
    color: tokens.colorBrandForeground1, 
    marginBottom: '10px',
    textAlign: 'center',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '5px',
  },
  error: {
    color: tokens.colorPaletteRedForeground1, 
    textAlign: 'center',
  }
});

const Login = () => {
  const styles = useStyles();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const { login, loading, error } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    const success = await login(email, password);
    if (success) {
      navigate('/');
    }
  };

  return (
    <div className={styles.container}>
      <Card className={styles.card}>
        <div className={styles.logo}>
          <Title3>ProManage</Title3>
          <div><Text size={200} style={{ color: tokens.colorNeutralForeground3 }}>Enterprise Project Management</Text></div>
        </div>

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>

          <div className={styles.inputGroup}>
            <Label htmlFor="email">Work Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              contentBefore={<PersonRegular />}
              placeholder="name@company.com"
              required
            />
          </div>

          <div className={styles.inputGroup}>
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              contentBefore={<LockClosedRegular />}
              placeholder="••••••••"
              required
            />
          </div>

          {error && <Text className={styles.error}>{error}</Text>}

          <Button
            appearance="primary"
            type="submit"
            size="large"
            disabled={loading}
          >
            {loading ? <Spinner size="tiny" /> : 'Sign In'}
          </Button>

          <div style={{ textAlign: 'center', marginTop: '15px' }}>
            <Text>Don't have an account?{' '}
              <Link 
                to="/register" 
                style={{ 
                  color: tokens.colorBrandForegroundLink, 
                  textDecoration: 'none',
                  fontWeight: '600'
                }}
              >
                Sign Up
              </Link>
            </Text>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default Login;