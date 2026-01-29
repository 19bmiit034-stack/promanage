import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { api } from '../api/api'

export const fetchTasks = createAsyncThunk(
  'tasks/fetchTasks',
  async (projectId) => {
    return await api(`/projects/${projectId}/tasks`)
  }
)

export const updateTaskStatus = createAsyncThunk(
  'tasks/updateStatus',
  async ({ taskId, status }) => {
    return await api(`/projects/tasks/${taskId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    })
  }
)

const taskSlice = createSlice({
  name: 'tasks',
  initialState: {
    list: [],
    loading: false
  },
  extraReducers: builder => {
    builder
      .addCase(fetchTasks.pending, state => {
        state.loading = true
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.list = action.payload
        state.loading = false
      })
      .addCase(updateTaskStatus.fulfilled, (state, action) => {
        const index = state.list.findIndex(t => t.id === action.payload.id)
        if (index !== -1) {
          state.list[index] = action.payload
        }
      })
  }
})

export default taskSlice.reducer
