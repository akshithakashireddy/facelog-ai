// api.js — same interface as before, but uses localStorage instead of Flask.
// Drop-in replacement: all pages work without any backend server.

import { authDb, usersDb, attendanceDb, dashboardDb, delay } from './mockDb.js';

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authApi = {
  async login(credentials) {
    await delay(400);
    const data = authDb.login(credentials);
    return { data };
  },
  async register(userData) {
    await delay(400);
    const data = authDb.register(userData);
    return { data };
  },
  async getMe() {
    await delay(200);
    const token = localStorage.getItem('token');
    const data = authDb.getMe(token);
    return { data };
  },
};

// ── Users ─────────────────────────────────────────────────────────────────────
export const usersApi = {
  async getUsers() {
    await delay(300);
    return { data: usersDb.getAll() };
  },
  async register(userData) {
    await delay(400);
    const user = usersDb.register(userData);
    return { data: { msg: 'User registered.', user } };
  },
  async captureFaces(userId, frames) {
    await delay(600);
    const data = usersDb.captureFaces(userId, frames);
    return { data };
  },
  async deleteUser(userId) {
    await delay(300);
    const data = usersDb.delete(userId);
    return { data };
  },
};

// ── Attendance ────────────────────────────────────────────────────────────────
export const attendanceApi = {
  async recognize(_frame) {
    await delay(800); // Simulate AI processing time
    const data = attendanceDb.recognize();
    return { data };
  },
  async getLogs(params = {}) {
    await delay(300);
    return { data: attendanceDb.getLogs(params) };
  },
  async exportCsv() {
    await delay(200);
    const csv = attendanceDb.exportCsv();
    const blob = new Blob([csv], { type: 'text/csv' });
    return { data: blob };
  },
};

// ── Dashboard ─────────────────────────────────────────────────────────────────
export const dashboardApi = {
  async getStats() {
    await delay(300);
    return { data: dashboardDb.getStats() };
  },
};

export default { authApi, usersApi, attendanceApi, dashboardApi };
