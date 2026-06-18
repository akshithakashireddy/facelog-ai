// ─── Mock Database (localStorage) ───────────────────────────────────────────
// This replaces the Flask backend entirely for Netlify-only deployment.
// All data is stored in the browser's localStorage.

const KEYS = {
  admins: 'facelog_admins',
  users: 'facelog_users',
  attendance: 'facelog_attendance',
  currentAdmin: 'facelog_current_admin',
  token: 'token',
};

// ── Helpers ──────────────────────────────────────────────────────────────────
const get = (key) => JSON.parse(localStorage.getItem(key) || 'null');
const set = (key, val) => localStorage.setItem(key, JSON.stringify(val));

function generateId(list) {
  return list.length === 0 ? 1 : Math.max(...list.map((i) => i.id)) + 1;
}

function simpleHash(str) {
  // NOT cryptographic — demo only
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return 'hash_' + Math.abs(hash);
}

function delay(ms = 300) {
  return new Promise((r) => setTimeout(r, ms));
}

// ── Seed default admin on first run ──────────────────────────────────────────
function seedIfEmpty() {
  if (!get(KEYS.admins)) {
    set(KEYS.admins, [
      { id: 1, username: 'admin', password: simpleHash('admin123'), role: 'Admin' },
    ]);
  }
  if (!get(KEYS.users)) set(KEYS.users, []);
  if (!get(KEYS.attendance)) set(KEYS.attendance, []);
}

seedIfEmpty();

// ── Token helpers ─────────────────────────────────────────────────────────────
function makeToken(username) {
  return btoa(JSON.stringify({ username, exp: Date.now() + 86400000 }));
}
function parseToken(token) {
  try {
    return JSON.parse(atob(token));
  } catch {
    return null;
  }
}
function isTokenValid(token) {
  const t = parseToken(token);
  return t && t.exp > Date.now();
}
function getUsernameFromToken(token) {
  return parseToken(token)?.username || null;
}

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authDb = {
  login({ username, password }) {
    const admins = get(KEYS.admins) || [];
    const admin = admins.find(
      (a) => a.username === username.toLowerCase().trim() && a.password === simpleHash(password)
    );
    if (!admin) throw { response: { data: { msg: 'Invalid credentials. Please check your username and password.' } } };
    const token = makeToken(admin.username);
    return {
      access_token: token,
      user: { id: admin.id, username: admin.username, role: admin.role },
    };
  },

  register({ username, password }) {
    const admins = get(KEYS.admins) || [];
    if (admins.find((a) => a.username === username.toLowerCase().trim())) {
      throw { response: { data: { msg: 'Username already exists' } } };
    }
    const newAdmin = {
      id: generateId(admins),
      username: username.toLowerCase().trim(),
      password: simpleHash(password),
      role: 'Admin',
    };
    set(KEYS.admins, [...admins, newAdmin]);
    return { msg: 'Admin registered successfully. You can now log in.' };
  },

  getMe(token) {
    if (!isTokenValid(token)) throw { response: { status: 401 } };
    return getUsernameFromToken(token);
  },
};

// ── Users ─────────────────────────────────────────────────────────────────────
export const usersDb = {
  getAll() {
    return get(KEYS.users) || [];
  },

  register({ name, role, department }) {
    const users = get(KEYS.users) || [];
    const newUser = {
      id: generateId(users),
      name,
      role,
      department,
      face_embeddings: null,
      has_embeddings: false,
      created_at: new Date().toISOString(),
    };
    set(KEYS.users, [...users, newUser]);
    return newUser;
  },

  captureFaces(userId, frames) {
    const users = get(KEYS.users) || [];
    const idx = users.findIndex((u) => u.id === userId);
    if (idx === -1) throw new Error('User not found');
    users[idx].face_embeddings = JSON.stringify({ image_based: true, count: frames.length });
    users[idx].has_embeddings = true;
    // Store first frame as avatar (thumbnail only)
    if (frames.length > 0) users[idx].avatar = frames[0];
    set(KEYS.users, users);
    return { msg: `Biometric data secured. ${frames.length} samples stored.`, user: users[idx] };
  },

  delete(userId) {
    const users = get(KEYS.users) || [];
    set(KEYS.users, users.filter((u) => u.id !== userId));
    // Also remove attendance for this user
    const att = get(KEYS.attendance) || [];
    set(KEYS.attendance, att.filter((a) => a.user_id !== userId));
    return { msg: 'User deleted successfully' };
  },
};

// ── Attendance ────────────────────────────────────────────────────────────────
export const attendanceDb = {
  recognize() {
    // In a real system this does face matching via AI.
    // In this demo we return a random registered user who hasn't been marked today.
    const users = (get(KEYS.users) || []).filter((u) => u.has_embeddings);
    if (users.length === 0) {
      return { results: [{ user_id: null, name: 'No Registered Users', confidence: 0, status: 'Register users with face scan first' }], logged_count: 0 };
    }

    const today = new Date().toISOString().split('T')[0];
    const att = get(KEYS.attendance) || [];
    const markedToday = new Set(
      att.filter((a) => a.timestamp.startsWith(today)).map((a) => a.user_id)
    );

    // Simulate recognizing a random unrecognized user
    const unmarked = users.filter((u) => !markedToday.has(u.id));
    if (unmarked.length === 0) {
      return { results: [{ user_id: null, name: 'All Users Already Marked', confidence: 0, status: 'Already Marked' }], logged_count: 0 };
    }

    const user = unmarked[Math.floor(Math.random() * unmarked.length)];
    const confidence = (Math.random() * 15 + 80).toFixed(1); // 80–95%

    // Log attendance
    const newLog = {
      id: generateId(att),
      user_id: user.id,
      user_name: user.name,
      timestamp: new Date().toISOString(),
      status: 'Present',
    };
    set(KEYS.attendance, [...att, newLog]);

    return {
      results: [{ user_id: user.id, name: user.name, confidence: parseFloat(confidence), status: 'Marked Present' }],
      logged_count: 1,
    };
  },

  getLogs({ user_id, from_date, to_date } = {}) {
    let logs = get(KEYS.attendance) || [];
    if (user_id) logs = logs.filter((l) => l.user_id === parseInt(user_id));
    if (from_date) logs = logs.filter((l) => l.timestamp.split('T')[0] >= from_date);
    if (to_date) logs = logs.filter((l) => l.timestamp.split('T')[0] <= to_date);
    return logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  },

  exportCsv() {
    const logs = get(KEYS.attendance) || [];
    const lines = ['User ID,Name,Timestamp,Status'];
    logs.forEach((l) => lines.push(`${l.user_id},${l.user_name},${l.timestamp},${l.status}`));
    return lines.join('\n');
  },
};

// ── Dashboard ─────────────────────────────────────────────────────────────────
export const dashboardDb = {
  getStats() {
    const users = get(KEYS.users) || [];
    const att = get(KEYS.attendance) || [];
    const today = new Date().toISOString().split('T')[0];

    const presentToday = new Set(
      att.filter((a) => a.timestamp.startsWith(today)).map((a) => a.user_id)
    ).size;

    // Last 7 days trends
    const trends = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const count = new Set(
        att.filter((a) => a.timestamp.startsWith(dateStr)).map((a) => a.user_id)
      ).size;
      trends.push({ date: dateStr, count });
    }

    return {
      total_users: users.length,
      present_today: presentToday,
      absent_today: users.length - presentToday,
      trends,
    };
  },
};

export { isTokenValid, getUsernameFromToken, delay };
