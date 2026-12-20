import fs from "fs";
import path from "path";
import { DatabaseSync } from "node:sqlite";
import { getTodayIso } from "./utils";
import { safeId } from "./server-utils";

let dbInstance: DatabaseSync | null = null;

function getDbPath(): string {
  const dir = path.join(process.cwd(), ".data");
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return path.join(dir, "pysprint.db");
}

export function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;
  const db = new DatabaseSync(getDbPath());
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  initSchema(db);
  dbInstance = db;
  return db;
}

function initSchema(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE,
      password_hash TEXT,
      display_name TEXT NOT NULL,
      avatar TEXT NOT NULL DEFAULT 'PS',
      avatar_color TEXT NOT NULL DEFAULT '#2563EB',
      is_guest INTEGER NOT NULL DEFAULT 0,
      python_level TEXT NOT NULL DEFAULT 'beginner',
      learning_goal TEXT NOT NULL DEFAULT 'logic',
      daily_study_hours INTEGER NOT NULL DEFAULT 4,
      study_mode TEXT NOT NULL DEFAULT 'solo',
      onboarding_completed INTEGER NOT NULL DEFAULT 0,
      xp INTEGER NOT NULL DEFAULT 0,
      streak_days INTEGER NOT NULL DEFAULT 0,
      longest_streak INTEGER NOT NULL DEFAULT 0,
      last_active_date TEXT,
      theme TEXT NOT NULL DEFAULT 'light',
      reduced_motion INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS lesson_progress (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      lesson_slug TEXT NOT NULL,
      day_number INTEGER NOT NULL,
      completed INTEGER NOT NULL DEFAULT 0,
      active_tab TEXT NOT NULL DEFAULT 'learn',
      saved_code TEXT,
      time_spent_seconds INTEGER NOT NULL DEFAULT 0,
      predict_answered INTEGER NOT NULL DEFAULT 0,
      predict_correct INTEGER NOT NULL DEFAULT 0,
      completed_at TEXT,
      updated_at TEXT NOT NULL,
      UNIQUE(user_id, lesson_slug),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS problem_submissions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      problem_slug TEXT NOT NULL,
      day_number INTEGER NOT NULL,
      topic TEXT NOT NULL,
      difficulty TEXT NOT NULL,
      code TEXT NOT NULL,
      status TEXT NOT NULL,
      passed_tests INTEGER NOT NULL DEFAULT 0,
      total_tests INTEGER NOT NULL DEFAULT 0,
      runtime_ms INTEGER NOT NULL DEFAULT 0,
      hints_used INTEGER NOT NULL DEFAULT 0,
      independent INTEGER NOT NULL DEFAULT 1,
      thinking_notes TEXT,
      error_message TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS problem_drafts (
      user_id TEXT NOT NULL,
      problem_slug TEXT NOT NULL,
      code TEXT NOT NULL DEFAULT '',
      scratchpad TEXT NOT NULL DEFAULT '',
      hints_unlocked INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL,
      PRIMARY KEY(user_id, problem_slug),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS code_snippets (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      code TEXT NOT NULL,
      stdin_text TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS bookmarks (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      item_type TEXT NOT NULL,
      item_slug TEXT NOT NULL,
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      UNIQUE(user_id, item_type, item_slug),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS user_notes (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      day_number INTEGER,
      topic TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS assessment_attempts (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      assessment_slug TEXT NOT NULL,
      title TEXT NOT NULL,
      score_percent INTEGER NOT NULL,
      passed INTEGER NOT NULL,
      correct_count INTEGER NOT NULL,
      total_count INTEGER NOT NULL,
      answers_json TEXT NOT NULL DEFAULT '{}',
      topic_scores_json TEXT NOT NULL DEFAULT '{}',
      time_taken_seconds INTEGER NOT NULL DEFAULT 0,
      completed_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS assessment_drafts (
      user_id TEXT NOT NULL,
      assessment_slug TEXT NOT NULL,
      answers_json TEXT NOT NULL DEFAULT '{}',
      flagged_json TEXT NOT NULL DEFAULT '[]',
      remaining_seconds INTEGER NOT NULL DEFAULT 1800,
      updated_at TEXT NOT NULL,
      PRIMARY KEY(user_id, assessment_slug),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS debugging_progress (
      user_id TEXT NOT NULL,
      debug_slug TEXT NOT NULL,
      completed INTEGER NOT NULL DEFAULT 0,
      saved_code TEXT,
      attempts INTEGER NOT NULL DEFAULT 0,
      completed_at TEXT,
      PRIMARY KEY(user_id, debug_slug),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS project_progress (
      user_id TEXT NOT NULL,
      project_slug TEXT NOT NULL,
      completed_milestones_json TEXT NOT NULL DEFAULT '[]',
      saved_code TEXT,
      completed INTEGER NOT NULL DEFAULT 0,
      completed_at TEXT,
      updated_at TEXT NOT NULL,
      PRIMARY KEY(user_id, project_slug),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS study_groups (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      invite_code TEXT UNIQUE NOT NULL,
      created_by TEXT NOT NULL,
      daily_target_problems INTEGER NOT NULL DEFAULT 5,
      created_at TEXT NOT NULL,
      FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS study_group_members (
      group_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'member',
      joined_at TEXT NOT NULL,
      PRIMARY KEY(group_id, user_id),
      FOREIGN KEY (group_id) REFERENCES study_groups(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS study_group_messages (
      id TEXT PRIMARY KEY,
      group_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (group_id) REFERENCES study_groups(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS friend_challenges (
      id TEXT PRIMARY KEY,
      group_id TEXT NOT NULL,
      created_by TEXT NOT NULL,
      title TEXT NOT NULL,
      problem_slug TEXT NOT NULL,
      due_date TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (group_id) REFERENCES study_groups(id) ON DELETE CASCADE,
      FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS study_room_presenter (
      group_id TEXT PRIMARY KEY,
      presenter_user_id TEXT NOT NULL,
      lesson_slug TEXT NOT NULL DEFAULT 'd1-variables-data-types',
      step_index INTEGER NOT NULL DEFAULT 1,
      is_playing INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (group_id) REFERENCES study_groups(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS xp_events (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      event_key TEXT NOT NULL,
      amount INTEGER NOT NULL,
      reason TEXT NOT NULL,
      created_at TEXT NOT NULL,
      UNIQUE(user_id, event_key),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS daily_activity (
      user_id TEXT NOT NULL,
      activity_date TEXT NOT NULL,
      seconds_spent INTEGER NOT NULL DEFAULT 0,
      problems_solved INTEGER NOT NULL DEFAULT 0,
      lessons_completed INTEGER NOT NULL DEFAULT 0,
      xp_earned INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY(user_id, activity_date),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS certificates (
      id TEXT PRIMARY KEY,
      user_id TEXT UNIQUE NOT NULL,
      certificate_code TEXT UNIQUE NOT NULL,
      holder_name TEXT NOT NULL,
      completion_percent INTEGER NOT NULL,
      problems_solved INTEGER NOT NULL,
      average_score INTEGER NOT NULL,
      issued_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS password_resets (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      used INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);
}

export function awardXpOnce(
  userId: string,
  eventKey: string,
  amount: number,
  reason: string
): boolean {
  const db = getDb();
  const now = new Date().toISOString();
  const existing = db
    .prepare("SELECT id FROM xp_events WHERE user_id = ? AND event_key = ?")
    .get(userId, eventKey);
  if (existing) return false;

  db.prepare(
    "INSERT INTO xp_events (id, user_id, event_key, amount, reason, created_at) VALUES (?, ?, ?, ?, ?, ?)"
  ).run(safeId(), userId, eventKey, amount, reason, now);

  db.prepare("UPDATE users SET xp = xp + ?, updated_at = ? WHERE id = ?").run(
    amount,
    now,
    userId
  );

  recordActivity(userId, { xpEarned: amount });
  return true;
}

export function recordActivity(
  userId: string,
  delta: { secondsSpent?: number; problemsSolved?: number; lessonsCompleted?: number; xpEarned?: number }
) {
  const db = getDb();
  const today = getTodayIso();
  const now = new Date().toISOString();

  const existing = db
    .prepare("SELECT * FROM daily_activity WHERE user_id = ? AND activity_date = ?")
    .get(userId, today) as
    | { seconds_spent: number; problems_solved: number; lessons_completed: number; xp_earned: number }
    | undefined;

  if (existing) {
    db.prepare(
      `UPDATE daily_activity
       SET seconds_spent = seconds_spent + ?,
           problems_solved = problems_solved + ?,
           lessons_completed = lessons_completed + ?,
           xp_earned = xp_earned + ?
       WHERE user_id = ? AND activity_date = ?`
    ).run(
      delta.secondsSpent || 0,
      delta.problemsSolved || 0,
      delta.lessonsCompleted || 0,
      delta.xpEarned || 0,
      userId,
      today
    );
  } else {
    db.prepare(
      `INSERT INTO daily_activity (user_id, activity_date, seconds_spent, problems_solved, lessons_completed, xp_earned)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(
      userId,
      today,
      delta.secondsSpent || 0,
      delta.problemsSolved || 0,
      delta.lessonsCompleted || 0,
      delta.xpEarned || 0
    );
  }

  // Update streak safely
  const user = db
    .prepare("SELECT streak_days, longest_streak, last_active_date FROM users WHERE id = ?")
    .get(userId) as
    | { streak_days: number; longest_streak: number; last_active_date: string | null }
    | undefined;

  if (user) {
    if (user.last_active_date === today) {
      return;
    }
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    const newStreak = user.last_active_date === yesterday ? (user.streak_days || 0) + 1 : 1;
    const longest = Math.max(user.longest_streak || 0, newStreak);
    db.prepare(
      "UPDATE users SET streak_days = ?, longest_streak = ?, last_active_date = ?, updated_at = ? WHERE id = ?"
    ).run(newStreak, longest, today, now, userId);
  }
}

export interface DbUserRow {
  id: string;
  email: string | null;
  password_hash: string | null;
  display_name: string;
  avatar: string;
  avatar_color: string;
  is_guest: number;
  python_level: string;
  learning_goal: string;
  daily_study_hours: number;
  study_mode: string;
  onboarding_completed: number;
  xp: number;
  streak_days: number;
  longest_streak: number;
  last_active_date: string | null;
  theme: string;
  reduced_motion: number;
  created_at: string;
  updated_at: string;
}

export function mapUserRow(row: DbUserRow) {
  return {
    id: row.id,
    email: row.email,
    displayName: row.display_name,
    avatar: row.avatar,
    avatarColor: row.avatar_color,
    isGuest: Boolean(row.is_guest),
    pythonLevel: row.python_level,
    learningGoal: row.learning_goal,
    dailyStudyHours: row.daily_study_hours,
    studyMode: row.study_mode,
    onboardingCompleted: Boolean(row.onboarding_completed),
    xp: row.xp,
    streakDays: row.streak_days,
    longestStreak: row.longest_streak,
    lastActiveDate: row.last_active_date,
    theme: (row.theme === "dark" ? "dark" : "light") as "light" | "dark",
    reducedMotion: Boolean(row.reduced_motion),
    createdAt: row.created_at,
  };
}
