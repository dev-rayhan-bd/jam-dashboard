import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export interface User {
  id: string
  email?: string
  name?: string
  [key: string]: any
}

export interface AuthState {
  user: User | null
  token: string | null
}

const initialState: AuthState = {
  user: null,
  token: null,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<{ user: User | null; token: string | null }>) {
      state.user = action.payload.user
      state.token = action.payload.token
    },
    logout(state) {
      state.user = null
      state.token = null
    },
    updateUser: (state, action) => {
  if (state.user) {
    state.user = { ...state.user, ...action.payload };
  }
},


  },
})

export const { setUser, logout, updateUser } = authSlice.actions
export default authSlice.reducer

export const useCurrentToken = (state: { auth: AuthState }) => state.auth.token
export const useCurrentUser = (state: { auth: AuthState }) => state.auth.user
