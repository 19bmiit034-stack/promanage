import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import {
  makeStyles,
  Table, TableHeader, TableRow, TableHeaderCell, TableBody, TableCell,
  Button,
  Dialog, DialogSurface, DialogBody, DialogTitle, DialogContent, DialogActions,
  Input, Label,
  Badge,
  Title3,
  Spinner
} from '@fluentui/react-components';
import { PersonAddRegular, EditRegular } from '@fluentui/react-icons';

const useStyles = makeStyles({
  container: { padding: '40px', maxWidth: '1000px', margin: '0 auto' },
  header: { display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }
});

const AdminUsers = () => {
  const styles = useStyles();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  
  // Invite Form
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState('USER'); // 'ADMIN' or 'USER'

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      // NOTE: We need a route for this. Using the search route without query returns all users if configured, 
      // OR we add a specific admin route. For now, let's assume /auth/search returns all if q is empty or we use a new endpoint.
      // Let's use the one we have:
      const res = await api.get('/auth/search?q='); 
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleInvite = async () => {
    try {
      await api.post('/admin/users', {
        name: newName,
        email: newEmail,
        role: newRole
      });
      alert('User invited successfully!');
      setIsInviteOpen(false);
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to invite user');
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Title3>User Management</Title3>
        <Button icon={<PersonAddRegular />} appearance="primary" onClick={() => setIsInviteOpen(true)}>
          Invite User
        </Button>
      </div>

      {loading ? <Spinner /> : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHeaderCell>Name</TableHeaderCell>
              <TableHeaderCell>Email</TableHeaderCell>
              <TableHeaderCell>System Role</TableHeaderCell>
              <TableHeaderCell>Actions</TableHeaderCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map(user => (
              <TableRow key={user.id}>
                <TableCell>{user.name}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>
                  <Badge appearance="outline" color={user.role === 'ADMIN' ? 'danger' : 'secondary'}>
                    {user.role}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Button icon={<EditRegular />} size="small">Edit</Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {/* INVITE DIALOG */}
      <Dialog open={isInviteOpen} onOpenChange={(e, data) => setIsInviteOpen(data.open)}>
        <DialogSurface>
          <DialogBody>
            <DialogTitle>Invite New User</DialogTitle>
            <DialogContent style={{display:'flex', flexDirection:'column', gap:'15px', marginTop:'10px'}}>
              <div>
                <Label>Name</Label>
                <Input value={newName} onChange={e => setNewName(e.target.value)} style={{width:'100%'}} />
              </div>
              <div>
                <Label>Email</Label>
                <Input value={newEmail} onChange={e => setNewEmail(e.target.value)} style={{width:'100%'}} />
              </div>
              <div>
                <Label>Role</Label>
                <select 
                  value={newRole} 
                  onChange={e => setNewRole(e.target.value)}
                  style={{width:'100%', padding:'8px', borderRadius:'4px', border:'1px solid #ccc'}}
                >
                  <option value="USER">Standard User</option>
                  <option value="ADMIN">System Admin</option>
                </select>
              </div>
            </DialogContent>
            <DialogActions>
              <Button appearance="secondary" onClick={() => setIsInviteOpen(false)}>Cancel</Button>
              <Button appearance="primary" onClick={handleInvite}>Send Invite</Button>
            </DialogActions>
          </DialogBody>
        </DialogSurface>
      </Dialog>
    </div>
  );
};

export default AdminUsers;