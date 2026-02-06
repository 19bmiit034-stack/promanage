import React, { useEffect, useState, useRef } from 'react';
import api from '../../../api/axios';
import { io } from 'socket.io-client'; 
import {
  Dialog,
  DialogSurface,
  DialogBody,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Text,
  Avatar,
  Textarea,
  TabList,
  Tab,
  makeStyles,
  Spinner,
  Persona,
  Caption1,
  Link,
  tokens // <--- Import tokens
} from '@fluentui/react-components';
import { AttachRegular, SendRegular, DeleteRegular, ArrowDownloadRegular } from '@fluentui/react-icons';

const useStyles = makeStyles({
  container: { display: 'flex', flexDirection: 'column', gap: '20px', minHeight: '400px' },
  headerMeta: { 
    display: 'flex', 
    gap: '20px', 
    // color: '#666', // <--- REMOVE
    color: tokens.colorNeutralForeground3, // <--- ADD
    fontSize: '12px' 
  },
  section: { marginTop: '20px' },
  commentList: { display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '10px', maxHeight: '200px', overflowY: 'auto' },
  comment: { display: 'flex', gap: '10px', alignItems: 'flex-start' },
  commentBox: { display: 'flex', gap: '10px', marginTop: '15px' },
  attachmentList: { display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '10px' },
  attachmentItem: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '8px', 
    // border: '1px solid #eee', // <--- REMOVE
    border: `1px solid ${tokens.colorNeutralStroke1}`, // <--- ADD
    borderRadius: '4px'
  },
  uploadBtn: { marginTop: '10px' },
  
  // New Utility Classes for dynamic styling
  descriptionBox: {
    marginTop: '5px', 
    padding: '10px', 
    backgroundColor: tokens.colorNeutralBackground2, // <--- Adaptive grey
    borderRadius: '4px',
    color: tokens.colorNeutralForeground1
  },
  statusBadge: {
    fontSize: '12px', 
    padding: '2px 8px', 
    borderRadius: '4px', 
    backgroundColor: tokens.colorNeutralBackground3, // <--- Adaptive badge bg
    color: tokens.colorNeutralForeground1
  },
  readOnlyBadge: {
    fontSize: '10px', 
    color: tokens.colorPaletteRedForeground1, 
    border: `1px solid ${tokens.colorPaletteRedForeground1}`, 
    padding: '2px'
  },
  fileIcon: {
    width: '30px', 
    height: '30px', 
    backgroundColor: tokens.colorNeutralBackground3, // <--- Adaptive icon bg
    display: 'flex', 
    alignItems: 'center', 
    justifyContent: 'center', 
    borderRadius: '4px'
  }
});

const TaskDetailDialog = ({ open, setOpen, taskId, onTaskUpdated, userRole }) => {
  const styles = useStyles();
  const fileInputRef = useRef(null); 
  const commentsEndRef = useRef(null); 

  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [activeTab, setActiveTab] = useState('comments');
  const [uploading, setUploading] = useState(false);
  const [history, setHistory] = useState([]);
  
  const [socket, setSocket] = useState(null);
  
  const isViewer = userRole === 'VIEWER';

  useEffect(() => {
    if (open && task?.projectId) {
        const newSocket = io('http://localhost:5000');
        setSocket(newSocket);
        newSocket.emit('join_project', task.projectId);
        newSocket.on('comment_added', (newCommentData) => {
            if (newCommentData.taskId === taskId) {
                setTask(prev => ({
                    ...prev,
                    TaskComments: [...(prev.TaskComments || []), newCommentData]
                }));
            }
        });
        return () => newSocket.disconnect();
    }
  }, [open, task?.projectId, taskId]);

  useEffect(() => {
    if (open && taskId) {
      fetchTaskDetails();
    }
  }, [open, taskId]);

  useEffect(() => {
    commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [task?.TaskComments]);

  const fetchHistory = async () => {
    try {
      const res = await api.get(`/projects/tasks/${taskId}/history`);
      setHistory(res.data);
    } catch (err) {
      console.error("Failed to fetch history");
    }
  };

  useEffect(() => {
    if (activeTab === 'history' && taskId) {
      fetchHistory();
    }
  }, [activeTab, taskId]);

  const fetchTaskDetails = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/projects/tasks/${taskId}`);
      setTask(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePostComment = async () => {
    if (!newComment.trim()) return;
    try {
      await api.post(`/projects/tasks/${taskId}/comments`, { comment: newComment });
      setNewComment('');
    } catch (err) {
      alert('Failed to post comment');
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    setUploading(true);
    try {
      await api.post(`/projects/tasks/${taskId}/attachments`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      fetchTaskDetails(); 
    } catch (err) {
      alert('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  if (!open) return null;

  return (
    <Dialog open={open} onOpenChange={(e, data) => setOpen(data.open)}>
      <DialogSurface style={{ minWidth: '600px', maxWidth: '800px' }}>
        <DialogBody>
          <DialogTitle>
            {task ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                {task.title}
                <span className={styles.statusBadge}>
                  {task.status}
                </span>
                {/* Read-Only Badge */}
                {isViewer && <span className={styles.readOnlyBadge}>READ ONLY</span>}
              </div>
            ) : 'Loading Task...'}
          </DialogTitle>

          <DialogContent className={styles.container}>
            {loading || !task ? (
              <div style={{ padding: '50px', textAlign: 'center' }}><Spinner label="Loading details..." /></div>
            ) : (
              <>
                <div className={styles.headerMeta}>
                  <Persona name={task.assignee?.name || "Unassigned"} secondaryText="Assignee" avatar={{ color: 'colorful' }} />
                  <Persona name={task.priority} secondaryText="Priority" />
                </div>

                <div>
                  <Text weight="semibold">Description</Text>
                  <div className={styles.descriptionBox}>
                    {task.description || "No description provided."}
                  </div>
                </div>

                <div>
                  <TabList selectedValue={activeTab} onTabSelect={(e, data) => setActiveTab(data.value)}>
                    <Tab value="comments">Comments</Tab>
                    <Tab value="attachments">Attachments ({task.TaskAttachments?.length || 0})</Tab>
                    <Tab value="history">History</Tab>
                  </TabList>

                  {/* COMMENTS TAB */}
                  {activeTab === 'comments' && (
                    <div className={styles.section}>
                      <div className={styles.commentList}>
                        {task.TaskComments?.map(comment => (
                          <div key={comment.id} className={styles.comment}>
                            <Avatar name={comment.User?.name} size={24} />
                            <div>
                              <div style={{ display: 'flex', gap: '10px', alignItems: 'baseline' }}>
                                <Text weight="semibold">{comment.User?.name}</Text>
                                <Caption1>{new Date(comment.createdAt).toLocaleString()}</Caption1>
                              </div>
                              <Text>{comment.comment}</Text>
                            </div>
                          </div>
                        ))}
                        <div ref={commentsEndRef} />
                      </div>

                      {/* Hide Input for Viewers */}
                      {!isViewer ? (
                        <div className={styles.commentBox}>
                          <Textarea
                            placeholder="Add a comment..."
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            style={{ flex: 1 }}
                          />
                          <Button icon={<SendRegular />} appearance="primary" onClick={handlePostComment}>Post</Button>
                        </div>
                      ) : (
                        <Text style={{color: tokens.colorNeutralForegroundDisabled, marginTop: '10px', display:'block', textAlign:'center'}}>
                            You are in Read-Only mode.
                        </Text>
                      )}
                    </div>
                  )}

                  {/* ATTACHMENTS TAB */}
                  {activeTab === 'attachments' && (
                    <div className={styles.section}>
                      {/* Hide Upload for Viewers */}
                      {!isViewer && (
                        <>
                          <input type="file" ref={fileInputRef} style={{ display: 'none' }} onChange={handleFileUpload} />
                          <Button icon={<AttachRegular />} onClick={() => fileInputRef.current.click()} disabled={uploading}>
                            {uploading ? 'Uploading...' : 'Upload File'}
                          </Button>
                        </>
                      )}

                      <div className={styles.attachmentList}>
                        {task.TaskAttachments?.map(file => (
                          <div key={file.id} className={styles.attachmentItem}>
                            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                              <div className={styles.fileIcon}>📄</div>
                              <div>
                                <Link href={`http://localhost:5000/${file.fileUrl}`} target="_blank" style={{ display: 'block', fontWeight: '600' }}>
                                  {file.fileUrl.split('-').pop()} 
                                </Link>
                                <Caption1>Uploaded by {file.uploader?.name}</Caption1>
                              </div>
                            </div>
                            <Button icon={<ArrowDownloadRegular />} appearance="subtle" onClick={() => window.open(`http://localhost:5000/${file.fileUrl}`, '_blank')} />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* HISTORY TAB */}
                  {activeTab === 'history' && (
                    <div className={styles.section}>
                      <div className={styles.commentList}>
                        {history.map(log => (
                          <div key={log.id} className={styles.comment} style={{ alignItems: 'center' }}>
                             <div style={{ fontSize: '16px' }}>🕒</div>
                             <div>
                               <div style={{ display: 'flex', gap: '5px' }}>
                                 <Text weight="semibold">{log.User?.name}</Text>
                                 <Text style={{ color: tokens.colorNeutralForeground3 }}>{log.message}</Text>
                               </div>
                               <Caption1>{new Date(log.createdAt).toLocaleString()}</Caption1>
                             </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                </div>
              </>
            )}
          </DialogContent>

          <DialogActions>
            <Button appearance="secondary" onClick={() => setOpen(false)}>Close</Button>
          </DialogActions>
        </DialogBody>
      </DialogSurface>
    </Dialog>
  );
};

export default TaskDetailDialog;