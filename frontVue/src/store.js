import { createStore } from 'vuex';

export default createStore({
  state: {
    token: localStorage.getItem('token') || '',
    role: localStorage.getItem('role') || ''
  },
  mutations: {
    setUser(state, payload) {
      state.token = payload.token;
      state.role = payload.role;
      localStorage.setItem('token', payload.token);
      localStorage.setItem('role', payload.role);
    },
    logout(state) {
      state.token = '';
      state.role = '';
      localStorage.clear();
    }
  }
});
