import { configureStore } from '@reduxjs/toolkit'
import authReducer from './store/authSlice'
import taskReducer from './store/taskSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    tasks: taskReducer
  }
})
