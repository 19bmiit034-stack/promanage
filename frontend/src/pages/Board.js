import { useState, useEffect, useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchTasks, updateTaskStatus } from '../store/taskSlice'
import { useParams, Link } from 'react-router-dom'
import { api } from '../api/api'
import Modal from '../components/Modal'

const columns = ['TODO', 'IN_PROGRESS', 'DONE']

const priorityBg = {
  LOW: 'bg-green-100',
  MEDIUM: 'bg-yellow-100',
  HIGH: 'bg-red-100'
}

const Board = () => {
  const { id: projectId } = useParams()
  const dispatch = useDispatch()

  const { list: tasks, loading } = useSelector(state => state.tasks)
  const user = useSelector(state => state.auth.user)

  // Modal state
  const [showModal, setShowModal] = useState(false)

  // Create task state
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState('MEDIUM')
  const [assigneeId, setAssigneeId] = useState('')
  const [members, setMembers] = useState([])

  /* -------------------- LOAD DATA -------------------- */

  useEffect(() => {
    dispatch(fetchTasks(projectId))
  }, [dispatch, projectId])

  const loadMembers = useCallback(async () => {
    const data = await api(`/projects/${projectId}/members`)
    setMembers(data || [])
  }, [projectId])

  useEffect(() => {
    loadMembers()
  }, [loadMembers])

  /* -------------------- PERMISSIONS -------------------- */

  const memberRole = members.find(m => m.userId === user?.id)?.role
  const canCreateTask = ['PROJECT_MANAGER', 'DEVELOPER'].includes(memberRole)
  const canMoveTask = canCreateTask

  /* -------------------- ACTIONS -------------------- */

  const createTask = async () => {
    if (!title.trim()) return alert('Title required')

    await api(`/projects/${projectId}/tasks`, {
      method: 'POST',
      body: JSON.stringify({
        title,
        description,
        priority,
        assigneeId: assigneeId || null
      })
    })

    setTitle('')
    setDescription('')
    setPriority('MEDIUM')
    setAssigneeId('')
    setShowModal(false)

    dispatch(fetchTasks(projectId))
  }

  const changeStatus = (taskId, status) => {
    dispatch(updateTaskStatus({ taskId, status }))
  }

  /* -------------------- UI -------------------- */

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex justify-between items-center">
        <div className="flex gap-6 text-sm text-indigo-600">
          <Link to={`/projects/${projectId}/members`}>Members</Link>
          <Link to={`/projects/${projectId}/activity`}>Activity</Link>
          <Link to="/notifications">🔔 Notifications</Link>
        </div>

        {canCreateTask && (
          <button
            onClick={() => setShowModal(true)}
            className="btn-primary"
          >
            + New Task
          </button>
        )}
      </div>

      {/* CREATE TASK MODAL */}
      {showModal && (
        <Modal title="Create Task" onClose={() => setShowModal(false)}>
          <div className="space-y-4">

            <input
              className="input"
              placeholder="Task title"
              value={title}
              onChange={e => setTitle(e.target.value)}
            />

            <textarea
              className="input"
              placeholder="Task description"
              value={description}
              onChange={e => setDescription(e.target.value)}
            />

            <div className="flex gap-3">
              <select
                className="input"
                value={priority}
                onChange={e => setPriority(e.target.value)}
              >
                <option>LOW</option>
                <option>MEDIUM</option>
                <option>HIGH</option>
              </select>

              <select
                className="input"
                value={assigneeId}
                onChange={e => setAssigneeId(e.target.value)}
              >
                <option value="">Unassigned</option>
                {members.map(m => (
                  <option key={m.userId} value={m.userId}>
                    {m.User.name} ({m.role})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 border rounded"
              >
                Cancel
              </button>

              <button
                onClick={createTask}
                className="btn-primary"
              >
                Create
              </button>
            </div>

          </div>
        </Modal>
      )}

      {/* KANBAN BOARD */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {columns.map(col => (
          <div key={col}>
            <h3 className="font-bold mb-3">{col}</h3>

            {tasks
              .filter(t => t.status === col)
              .map(task => (
                <div
                  key={task.id}
                  className={`p-3 rounded-lg shadow mb-3 ${priorityBg[task.priority]}`}
                >
                  <h4 className="font-semibold">{task.title}</h4>
                  <p className="text-sm text-gray-600">{task.description}</p>

                  <div className="flex gap-2 mt-3">
                    {columns.map(s => (
                      <button
                        key={s}
                        disabled={!canMoveTask || s === col}
                        onClick={() => changeStatus(task.id, s)}
                        className="text-xs px-2 py-1 border rounded disabled:opacity-50"
                      >
                        {s}
                      </button>
                    ))}
                  </div>

                  {task.assignee && (
                    <p className="text-xs mt-2 text-gray-600">
                      Assigned to: {task.assignee.name}
                    </p>
                  )}
                </div>
              ))}
          </div>
        ))}
      </div>

    </div>
  )
}

export default Board
