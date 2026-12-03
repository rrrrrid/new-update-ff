import express from 'express';
import cors from 'cors';
import { createServer as createViteServer } from 'vite';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import net from 'net';
import dgram from 'dgram';
import * as gp from './garenaProtocol.ts';

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));

const PORT = Number(process.env.PORT) || 3000;
const ACCOUNTS_FILE = path.resolve('./accounts.json');
const DEVICES_FILE = path.resolve('./devices.json');
const TOKEN_CACHE_FILE = path.resolve('./token_cache.json');
const ENGINE_STATE_FILE = path.resolve('./engine_state.json');

const DEFAULT_GUILD_API = process.env.FFFZ_GUILD_API || 'https://danger-guild-management-web.vercel.app/join';
const TOKEN_CACHE_TTL_SEC = 5.5 * 3600;
const MATCH_IDLE_TIMEOUT_MS = 90_000;
const MAX_MATCH_DURATION_MS = 1_800_000; // 30 min max for BR / BR Rank matches

// Exact EXP Table (Levels 1-100)
const EXP_TABLE: Record<number, number> = {
  1: 0, 2: 48, 3: 202, 4: 544, 5: 1012, 6: 1844, 7: 2792, 8: 3800,
  9: 4870, 10: 6004, 11: 7192, 12: 8448, 13: 9760, 14: 11140, 15: 12566,
  16: 14060, 17: 15610, 18: 17224, 19: 18902, 20: 20632, 21: 22424, 22: 24278,
  23: 26192, 24: 28166, 25: 30200, 26: 32294, 27: 34448, 28: 37804, 29: 41274,
  30: 44870, 31: 48582, 32: 53394, 33: 58566, 34: 64096, 35: 69994, 36: 76460,
  37: 83506, 38: 91128, 39: 99322, 40: 108092, 41: 120144, 42: 133266, 43: 147472,
  44: 162760, 45: 179126, 46: 196572, 47: 215368, 48: 235516, 49: 257010, 50: 279860,
  51: 304056, 52: 348318, 53: 394982, 54: 444044, 55: 495508, 56: 549364, 57: 633756,
  58: 721744, 59: 813336, 60: 908522, 61: 1041438, 62: 1180352, 63: 1325266,
  64: 1476184, 65: 1634300, 66: 1840946, 67: 2056594, 68: 2281242, 69: 2514880,
  70: 2757530, 71: 3059506, 72: 3372284, 73: 3699456, 74: 4041030, 75: 4397002,
  76: 4829104, 77: 5282204, 78: 5756304, 79: 6251408, 80: 6776502, 81: 7381324,
  82: 8043154, 83: 8752982, 84: 9510808, 85: 10316338, 86: 11277190, 87: 12291748,
  88: 13360304, 89: 14482858, 90: 15659418, 91: 17026708, 92: 18453950, 93: 19941280,
  94: 21488570, 95: 23095858, 96: 24763138, 97: 26490428, 98: 28378704, 99: 30124996,
  100: 32032884
};

const COLLISION_PROFILES = [
  { stick_a: 190, stick_b: 60, relative_yaw: 176.996, speed: 390 },
  { stick_a: 190, stick_b: 62, relative_yaw: 176.857, speed: 390 },
  { stick_a: 97, stick_b: 174, relative_yaw: 75.47, speed: 390 },
  { stick_a: 75, stick_b: 186, relative_yaw: 82.192, speed: 390 },
  { stick_a: 194, stick_b: 46, relative_yaw: -178.586, speed: 390 }
];

const DEVICE_PRESETS = [
  { brand: 'Samsung', model: 'SM-E135F', gpu: 'Mali-G52', gl: 'OpenGL ES 3.2 v1.r38p1-01bet0-mbs2v41_0.6d20ec041e51b2f2d25dfc265586ebe8', os: 'Android OS 14 / API-34 (UP1A.231005.007/E135FXXSEEZE2)', w: 750, h: 1672, dpi: '338', ram: 3702, cores: 8, clk: 2002 },
  { brand: 'Samsung', model: 'SM-G998B', gpu: 'Adreno (TM) 660', gl: 'OpenGL ES 3.2 V@0530.0 (GIT@I9d84f8e, Date:09/15/21)', os: 'Android OS 12 / API-31 (SP1A.210812.016/G998BXXU5CVH7)', w: 750, h: 1672, dpi: '338', ram: 7850, cores: 8, clk: 2840 },
  { brand: 'Xiaomi', model: '2201122G', gpu: 'Adreno (TM) 730', gl: 'OpenGL ES 3.2 V@0615.0 (GIT@2a4e8c9, Date:04/12/22)', os: 'Android OS 13 / API-33 (TKQ1.220829.002/V14.0.5.0)', w: 750, h: 1672, dpi: '338', ram: 7920, cores: 8, clk: 3000 },
  { brand: 'Realme', model: 'RMX3700', gpu: 'Mali-G710', gl: 'OpenGL ES 3.2 v1.r41p0-01eac0-mbs2v41_0.9c10ef214a', os: 'Android OS 14 / API-34 (UKQ1.230924.001/14.0.0.410)', w: 750, h: 1672, dpi: '338', ram: 7680, cores: 8, clk: 2850 },
  { brand: 'OnePlus', model: 'CPH2451', gpu: 'Adreno (TM) 740', gl: 'OpenGL ES 3.2 V@0676.0 (GIT@8f12c0a, Date:02/18/23)', os: 'Android OS 13 / API-33 (TP1A.220905.001/CPH2451_13.1)', w: 750, h: 1672, dpi: '338', ram: 11520, cores: 8, clk: 3190 },
  { brand: 'Vivo', model: 'V2254A', gpu: 'Mali-G610 MC6', gl: 'OpenGL ES 3.2 v1.r38p1-01bet0-91a3f28c', os: 'Android OS 13 / API-33 (TP1A.220624.014/PD2242_A_13.0)', w: 750, h: 1672, dpi: '338', ram: 7640, cores: 8, clk: 2600 },
  { brand: 'Poco', model: '23049PCD8G', gpu: 'Adreno (TM) 725', gl: 'OpenGL ES 3.2 V@0655.0 (GIT@4c9d11a, Date:03/11/23)', os: 'Android OS 14 / API-34 (UKQ1.230804.001/1.0.4.0)', w: 750, h: 1672, dpi: '338', ram: 7780, cores: 8, clk: 2910 },
  { brand: 'OPPO', model: 'CPH2525', gpu: 'Mali-G57 MC2', gl: 'OpenGL ES 3.2 v1.r36p0-01eac0-7b2109', os: 'Android OS 13 / API-33 (TP1A.220905.001/CPH2525_13.0)', w: 750, h: 1672, dpi: '338', ram: 5840, cores: 8, clk: 2200 },
  { brand: 'Infinix', model: 'X6739', gpu: 'Mali-G57 MC2', gl: 'OpenGL ES 3.2 v1.r38p1-01bet0-4a8e21', os: 'Android OS 14 / API-34 (UP1A.231005.007/X6739-H8912)', w: 750, h: 1672, dpi: '338', ram: 7680, cores: 8, clk: 2200 },
  { brand: 'Motorola', model: 'XT2343-2', gpu: 'Adreno (TM) 619', gl: 'OpenGL ES 3.2 V@0502.0 (GIT@9b24e31, Date:11/04/22)', os: 'Android OS 13 / API-33 (T2TP33.120-26-3)', w: 750, h: 1672, dpi: '338', ram: 5890, cores: 8, clk: 2200 }
];

interface DeviceProfile {
  unique_device_id: string;
  gop_device_id: string;
  fingerprint_hex: string;
  sensor_id: string;
  brand: string;
  model: string;
  gpu_renderer: string;
  system_software: string;
  gl_version: string;
  screen_width: number;
  screen_height: number;
  screen_dpi: string;
  memory: number;
  processor_details: string;
  client_ip: string;
}

interface StoredAccount {
  uid?: string;
  password?: string;
  token?: string;
  region?: string;
  clan_id?: string;
  name?: string;
  created_at?: string;
}

interface CachedSession {
  uid: string;
  account_id: string;
  nickname: string;
  region: string;
  level: number;
  exp: number;
  likes: number;
  clan_id?: string;
  open_id: string;
  access_token: string;
  platform: number;
  jwt_token: string;
  server_url: string;
  server_time: number;
  aes_ak_hex: string;
  iv_i_hex: string;
  functional_addrs: string;
  informational_addrs: string;
  release_version: string;
  client_version: string;
  cached_at: number;
}

interface BotAccount {
  uid: string;
  auth_uid: string;
  nickname: string;
  region: string;
  clan_id: string;
  clan_name?: string;
  clan_level?: number;
  clan_confirmed?: boolean;
  clan_status?: 'NONE' | 'PENDING' | 'CONFIRMED';
  guild_matches: number;
  level: number;
  next_level: number;
  mode: string;
  mode_label: string;
  initial_exp: number;
  current_exp: number;
  gained_exp: number;
  remaining_exp: number;
  target_exp: number;
  needed_for_level: number;
  earned_in_level: number;
  progress_pct: number;
  likes: number;
  status: string;
  matches_played: number;
  matches_today?: number;
  last_day_key?: string;
  consecutive_matches?: number;
  rest_until?: number | null;
  active_matches: number;
  last_match_time: string | null;
  start_time: number;
  uptime_seconds: number;
  is_paused: boolean;
  paused_at: number | null;
  total_pause_duration: number;
  last_updated: string;
  squad_role: 'LEADER' | 'MEMBER' | 'SOLO';
  in_team: boolean;
  exp_synced: boolean;
  device?: DeviceProfile;
  movement?: { stick_a: number; stick_b: number; relative_yaw: number; speed: number };
}

interface LogEntry {
  time: string;
  level: 'info' | 'success' | 'warning' | 'error';
  message: string;
  uid?: string | null;
}

interface ActiveWorker {
  uid: string;
  stopped: boolean;
  inMatch: boolean;
  matchPlayed: boolean;
  tcpSocket?: net.Socket;
  infoSocket?: net.Socket;
  udpSocket?: dgram.Socket;
  timers: ReturnType<typeof setInterval>[];
  timeouts: ReturnType<typeof setTimeout>[];
  session?: CachedSession;
  role: 'LEADER' | 'MEMBER' | 'SOLO';
  squadId: number;
  groupUids: string[];
  joinedTeamIds: Set<string>;
}

const activeWorkers = new Map<string, ActiveWorker>();

interface SquadCoordinatorState {
  leaderUid: string | null;
  onlinePeers: Map<string, string>; // uid -> account_id
  joinedMembers: Set<string>; // uid & account_id strings
  readyForMatch: boolean;
}

const squadCoordinators = new Map<number, SquadCoordinatorState>();

function getSquadCoord(squadId: number): SquadCoordinatorState {
  let c = squadCoordinators.get(squadId);
  if (!c) {
    c = {
      leaderUid: null,
      onlinePeers: new Map<string, string>(),
      joinedMembers: new Set<string>(),
      readyForMatch: false
    };
    squadCoordinators.set(squadId, c);
  }
  return c;
}

const botState = {
  accounts: new Map<string, BotAccount>(),
  credentials: new Map<string, StoredAccount>(),
  devices: {} as Record<string, DeviceProfile>,
  tokenCache: {} as Record<string, CachedSession>,
  logs: [] as LogEntry[],
  maxLogs: 400,
  totalMatches: 0,
  totalMatchesStarted: 0,
  startTime: Date.now(),
  creating: false,
  createProgress: [] as string[],
  teamMode: true,
  teamSize: 4,
  teamCode: null as string | null,
  leaderUid: null as string | null,
  squadPhase: 'IDLE' as 'IDLE' | 'FORMING' | 'READY' | 'SEARCHING' | 'IN_MATCH',
  forcedMode: 'AUTO' as 'AUTO' | 'BR' | 'BR_RANK' | 'CLASSIC_SQUAD' | 'LONE_WOLF',
  regionRotation: false,
  activeRegion: 'BD',
  guildApiUrl: DEFAULT_GUILD_API,
  autoPlayLoop: false,
  safeAntiBanMode: true,
  dailyMatchLimit: 48,
  safetyCooldownUntil: 0,
  dailyStats: {} as Record<string, { matches_today: number; last_day_key: string }>,
  runningUids: [] as string[]
};

function todayKey(): string {
  // UTC+6 day key so daily caps reset cleanly at local midnight
  return new Date(Date.now() + 6 * 3600_000).toISOString().slice(0, 10);
}

function pad(n: number) {
  return String(n).padStart(2, '0');
}

function nowTime() {
  const d = new Date();
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function addLog(message: string, level: 'info' | 'success' | 'warning' | 'error' = 'info', uid: string | null = null) {
  botState.logs.push({ time: nowTime(), level, message, uid });
  if (botState.logs.length > botState.maxLogs) {
    botState.logs.shift();
  }
}

function calculateLevelProgress(level: number, currentExp: number) {
  const lvl = Math.max(1, Math.min(100, level || 1));
  const nextLevel = Math.min(100, lvl + 1);
  const baseExp = EXP_TABLE[lvl] ?? 0;
  const targetExp = EXP_TABLE[nextLevel] ?? (baseExp + 50000);
  const neededForLevel = Math.max(1, targetExp - baseExp);
  const earnedInLevel = Math.max(0, currentExp - baseExp);
  const remainingExp = Math.max(0, targetExp - currentExp);
  const progressPct = Math.min(100, Math.max(0, Number(((earnedInLevel / neededForLevel) * 100).toFixed(1))));

  return {
    next_level: nextLevel,
    base_exp: baseExp,
    target_exp: targetExp,
    needed_for_level: neededForLevel,
    earned_in_level: earnedInLevel,
    remaining_exp: remainingExp,
    progress_pct: progressPct
  };
}

function resolveMode(level: number): { mode: string; mode_label: string } {
  const effective = botState.forcedMode === 'AUTO'
    ? (level < 3 ? 'BR' : 'LONE_WOLF')
    : botState.forcedMode;
  const labels: Record<string, string> = {
    BR: 'Battle Royale (BR)',
    BR_RANK: 'BR Rank (Ranked)',
    CLASSIC_SQUAD: 'Classic Squad',
    LONE_WOLF: 'Lone Wolf (Lvl 3+)'
  };
  return {
    mode: effective,
    mode_label: labels[effective] || 'Battle Royale (BR)'
  };
}

function createDeviceProfile(): DeviceProfile {
  const preset = DEVICE_PRESETS[Math.floor(Math.random() * DEVICE_PRESETS.length)];
  const randByte = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));
  return {
    unique_device_id: `Google|${crypto.randomUUID()}`,
    gop_device_id: `02-${crypto.randomUUID()}`,
    fingerprint_hex: crypto.randomBytes(16).toString('hex'),
    sensor_id: crypto.randomBytes(9).toString('hex'),
    brand: preset.brand,
    model: preset.model,
    gpu_renderer: preset.gpu,
    system_software: preset.os,
    gl_version: preset.gl,
    screen_width: preset.w,
    screen_height: preset.h,
    screen_dpi: preset.dpi,
    memory: preset.ram + randByte(-120, 120),
    processor_details: `ARM64 FP ASIMD AES | ${preset.clk} | ${preset.cores}`,
    client_ip: `${randByte(103, 223)}.${randByte(10, 250)}.${randByte(10, 250)}.${randByte(10, 250)}`
  };
}

function saveDevicesFile() {
  try {
    fs.writeFileSync(DEVICES_FILE, JSON.stringify(botState.devices, null, 2), 'utf-8');
  } catch {
    // ignore fs error
  }
}

function getOrCreateDevice(uid: string): DeviceProfile {
  if (!botState.devices[uid]) {
    botState.devices[uid] = createDeviceProfile();
    saveDevicesFile();
  } else {
    let dirty = false;
    const d = botState.devices[uid];
    if (!d.gop_device_id) {
      d.gop_device_id = `02-${crypto.randomUUID()}`;
      dirty = true;
    }
    if (!d.fingerprint_hex) {
      d.fingerprint_hex = crypto.randomBytes(16).toString('hex');
      dirty = true;
    }
    if (!d.sensor_id) {
      d.sensor_id = crypto.randomBytes(9).toString('hex');
      dirty = true;
    }
    if (!d.gl_version) {
      d.gl_version = DEVICE_PRESETS[0].gl;
      dirty = true;
    }
    if (d.screen_width !== 750 || d.screen_height !== 1672 || d.screen_dpi !== '338') {
      d.screen_width = 750;
      d.screen_height = 1672;
      d.screen_dpi = '338';
      dirty = true;
    }
    if (dirty) saveDevicesFile();
  }
  return botState.devices[uid];
}

function saveAccountsFile() {
  try {
    const list: StoredAccount[] = Array.from(botState.credentials.values());
    fs.writeFileSync(ACCOUNTS_FILE, JSON.stringify(list, null, 2), 'utf-8');
  } catch {
    // ignore fs error
  }
}

function saveTokenCacheFile() {
  try {
    fs.writeFileSync(TOKEN_CACHE_FILE, JSON.stringify(botState.tokenCache, null, 2), 'utf-8');
  } catch {
    // ignore fs error
  }
}

function saveEngineStateFile() {
  try {
    for (const acc of botState.accounts.values()) {
      if (acc.last_day_key) {
        botState.dailyStats[acc.uid] = {
          matches_today: acc.matches_today || 0,
          last_day_key: acc.last_day_key
        };
      }
    }
    fs.writeFileSync(ENGINE_STATE_FILE, JSON.stringify({
      teamMode: botState.teamMode,
      forcedMode: botState.forcedMode,
      regionRotation: botState.regionRotation,
      activeRegion: botState.activeRegion,
      autoPlayLoop: botState.autoPlayLoop,
      safeAntiBanMode: botState.safeAntiBanMode,
      dailyMatchLimit: botState.dailyMatchLimit,
      dailyStats: botState.dailyStats,
      runningUids: botState.runningUids
    }, null, 2), 'utf-8');
  } catch {
    // ignore fs error
  }
}

function registerAccountInState(input: {
  uid: string;
  auth_uid?: string;
  password?: string;
  token?: string;
  nickname?: string;
  region?: string;
  clan_id?: string;
  level?: number;
  exp?: number;
  likes?: number;
  exp_synced?: boolean;
}) {
  const uid = String(input.uid).trim();
  const cached = botState.tokenCache[uid];
  const lvl = Math.max(1, input.level ?? cached?.level ?? 1);
  const exp = input.exp ?? cached?.exp ?? 0;
  const prog = calculateLevelProgress(lvl, exp);
  const modeInfo = resolveMode(lvl);
  const region = (input.region || cached?.region || botState.activeRegion || 'BD').toUpperCase();
  const dev = getOrCreateDevice(uid);

  const existingCreds = botState.credentials.get(uid) || {};
  botState.credentials.set(uid, {
    uid,
    password: input.password ?? existingCreds.password,
    token: input.token ?? existingCreds.token,
    region,
    clan_id: input.clan_id ?? existingCreds.clan_id ?? cached?.clan_id ?? '',
    name: input.nickname ?? existingCreds.name ?? cached?.nickname
  });

  if (!botState.accounts.has(uid)) {
    const acc: BotAccount = {
      uid,
      auth_uid: input.auth_uid || cached?.account_id || uid,
      nickname: input.nickname || existingCreds.name || cached?.nickname || `Alim★vai_${uid.slice(-3)}`,
      region,
      clan_id: input.clan_id ?? existingCreds.clan_id ?? cached?.clan_id ?? '',
      clan_name: '',
      clan_level: 0,
      clan_confirmed: Boolean(cached?.clan_id),
      clan_status: (input.clan_id ?? existingCreds.clan_id ?? cached?.clan_id)
        ? (cached?.clan_id ? 'CONFIRMED' : 'PENDING')
        : 'NONE',
      guild_matches: 0,
      level: lvl,
      next_level: prog.next_level,
      mode: modeInfo.mode,
      mode_label: modeInfo.mode_label,
      initial_exp: exp,
      current_exp: exp,
      gained_exp: 0,
      remaining_exp: prog.remaining_exp,
      target_exp: prog.target_exp,
      needed_for_level: prog.needed_for_level,
      earned_in_level: prog.earned_in_level,
      progress_pct: prog.progress_pct,
      likes: input.likes ?? cached?.likes ?? 0,
      status: 'ONLINE',
      matches_played: 0,
      matches_today: botState.dailyStats[uid]?.last_day_key === todayKey() ? botState.dailyStats[uid].matches_today : 0,
      last_day_key: todayKey(),
      consecutive_matches: 0,
      rest_until: null,
      active_matches: 0,
      last_match_time: 'standby',
      start_time: Date.now(),
      uptime_seconds: 0,
      is_paused: false,
      paused_at: null,
      total_pause_duration: 0,
      last_updated: nowTime(),
      squad_role: 'SOLO',
      in_team: false,
      exp_synced: Boolean(input.exp_synced || cached),
      device: dev,
      movement: COLLISION_PROFILES[0]
    };
    botState.accounts.set(uid, acc);
  }
  return botState.accounts.get(uid)!;
}

function applyRealProfileUpdate(uid: string, profile: {
  account_id?: string;
  nickname?: string;
  level?: number;
  exp?: number;
  likes?: number;
  clan_id?: string;
  clan_name?: string;
  clan_level?: number;
  region?: string;
}, isLivePersonalShow = false) {
  const acc = botState.accounts.get(uid);
  if (!acc) return;
  const prevLevel = acc.level;

  if (profile.account_id) acc.auth_uid = profile.account_id;
  if (profile.nickname) acc.nickname = profile.nickname;
  if (profile.region) acc.region = profile.region.toUpperCase();
  if (profile.likes !== undefined) acc.likes = profile.likes;
  if (profile.clan_name) acc.clan_name = profile.clan_name;
  if (profile.clan_level !== undefined) acc.clan_level = profile.clan_level;
  if (profile.clan_id !== undefined && profile.clan_id !== '') {
    acc.clan_id = profile.clan_id;
    acc.clan_confirmed = true;
    acc.clan_status = 'CONFIRMED';
    const creds = botState.credentials.get(uid);
    if (creds) {
      creds.clan_id = profile.clan_id;
      saveAccountsFile();
    }
  } else if (isLivePersonalShow) {
    acc.clan_confirmed = false;
    acc.clan_status = acc.clan_id ? 'PENDING' : 'NONE';
    if (!acc.clan_id) acc.clan_name = '';
  }

  if (profile.exp !== undefined) {
    if (!acc.exp_synced) {
      acc.initial_exp = profile.exp;
      acc.exp_synced = true;
    }
    acc.current_exp = profile.exp;
    acc.gained_exp = Math.max(0, acc.current_exp - acc.initial_exp);
  }
  if (profile.level !== undefined) {
    acc.level = Math.max(1, profile.level);
  }

  const prog = calculateLevelProgress(acc.level, acc.current_exp);
  acc.next_level = prog.next_level;
  acc.remaining_exp = prog.remaining_exp;
  acc.target_exp = prog.target_exp;
  acc.needed_for_level = prog.needed_for_level;
  acc.earned_in_level = prog.earned_in_level;
  acc.progress_pct = prog.progress_pct;
  const m = resolveMode(acc.level);
  acc.mode = m.mode;
  acc.mode_label = m.mode_label;
  acc.last_updated = nowTime();

  const cached = botState.tokenCache[uid];
  if (cached) {
    cached.level = acc.level;
    cached.exp = acc.current_exp;
    cached.likes = acc.likes;
    cached.nickname = acc.nickname;
    cached.clan_id = acc.clan_confirmed ? acc.clan_id : '';
    saveTokenCacheFile();
  }

  if (acc.level > prevLevel && acc.exp_synced) {
    addLog(`🎉 LEVEL UP! ${acc.nickname} (${uid}) reached Level ${acc.level}!`, 'success', uid);
  }
}

function bootstrapStorage() {
  try {
    if (fs.existsSync(DEVICES_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(DEVICES_FILE, 'utf-8'));
      if (parsed && typeof parsed === 'object') {
        botState.devices = parsed;
      }
    }
  } catch {
    botState.devices = {};
  }

  try {
    if (fs.existsSync(TOKEN_CACHE_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(TOKEN_CACHE_FILE, 'utf-8'));
      if (parsed && typeof parsed === 'object') {
        botState.tokenCache = parsed;
      }
    }
  } catch {
    botState.tokenCache = {};
  }

  try {
    if (fs.existsSync(ACCOUNTS_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(ACCOUNTS_FILE, 'utf-8'));
      if (Array.isArray(parsed)) {
        const seen = new Set<string>();
        for (const item of parsed as StoredAccount[]) {
          let uid = item.uid ? String(item.uid).trim() : '';
          let token = item.token ? String(item.token).trim() : '';
          let password = item.password ? String(item.password).trim() : '';

          if (password === 'GARENA_GUEST_PASSWORD' || token.startsWith('64_DIGIT_')) {
            continue; // skip template placeholder
          }

          if (!uid && token && token.includes(':')) {
            const parts = token.split(':');
            uid = parts[0].trim();
            password = parts.slice(1).join(':').trim();
          }
          if (!uid && token) {
            uid = `TOK_${crypto.createHash('sha1').update(token).digest('hex').slice(0, 8)}`;
          }
          if (!uid || seen.has(uid)) continue;
          seen.add(uid);

          registerAccountInState({
            uid,
            password,
            token,
            nickname: item.name || undefined,
            region: item.region || 'BD',
            clan_id: item.clan_id || ''
          });
        }
      }
    }
  } catch {
    // ignore
  }

  try {
    if (fs.existsSync(ENGINE_STATE_FILE)) {
      const es = JSON.parse(fs.readFileSync(ENGINE_STATE_FILE, 'utf-8'));
      if (typeof es.teamMode === 'boolean') botState.teamMode = es.teamMode;
      if (['AUTO', 'BR', 'BR_RANK', 'CLASSIC_SQUAD', 'LONE_WOLF'].includes(es.forcedMode)) {
        botState.forcedMode = es.forcedMode;
      }
      if (typeof es.regionRotation === 'boolean') botState.regionRotation = es.regionRotation;
      if (typeof es.activeRegion === 'string' && es.activeRegion) botState.activeRegion = es.activeRegion;
      if (typeof es.autoPlayLoop === 'boolean') botState.autoPlayLoop = es.autoPlayLoop;
      if (typeof es.safeAntiBanMode === 'boolean') botState.safeAntiBanMode = es.safeAntiBanMode;
      if (typeof es.dailyMatchLimit === 'number' && es.dailyMatchLimit >= 10) botState.dailyMatchLimit = Math.min(150, es.dailyMatchLimit);
      if (es.dailyStats && typeof es.dailyStats === 'object') {
        botState.dailyStats = es.dailyStats;
        const tKey = todayKey();
        for (const acc of botState.accounts.values()) {
          const ds = botState.dailyStats[acc.uid];
          if (ds && ds.last_day_key === tKey) {
            acc.matches_today = ds.matches_today;
            acc.last_day_key = tKey;
          }
        }
      }
      if (Array.isArray(es.runningUids)) botState.runningUids = es.runningUids.map(String);
    }
  } catch {
    // ignore
  }

  addLog(`Ready (${botState.accounts.size} account(s) loaded). AutoLoop=${botState.autoPlayLoop ? 'ON' : 'OFF'} | 7-Day Safe Shield=${botState.safeAntiBanMode ? 'ON' : 'OFF'}.`, 'info');
}

bootstrapStorage();

// ==================== REAL GARENA AUTH & SYNC ====================

function isCacheFresh(c?: CachedSession): c is CachedSession {
  if (!c) return false;
  if (!c.jwt_token || !c.aes_ak_hex || !c.iv_i_hex || !c.server_url || !c.functional_addrs) return false;
  const age = Math.floor(Date.now() / 1000) - (c.cached_at || 0);
  return age < TOKEN_CACHE_TTL_SEC;
}

async function authenticateAccount(uid: string, forceRefresh = false): Promise<{ session?: CachedSession; error?: string; banned?: boolean }> {
  const existingCache = botState.tokenCache[uid];
  if (!forceRefresh && isCacheFresh(existingCache)) {
    return { session: existingCache };
  }

  const creds = botState.credentials.get(uid);
  const acc = botState.accounts.get(uid);
  if (!creds) return { error: 'Missing stored credentials' };

  const region = (creds.region || acc?.region || 'BD').toUpperCase();
  const vc = await gp.fetchVersionConfig(region);
  const releaseVersion = vc?.latest_release_version || 'OB55';
  const gameVersion = vc?.remote_version || vc?.app_version || '1.132.9';
  const loginUrl = vc?.server_url || 'https://loginbp.ppmainecoonghj.com/';
  const gopUrl = vc?.gop_1 || 'https://ffmconnect.ppmainecoonghj.com';
  const appVer = vc?.app_version || '1.132.9';
  const lang = gp.REGION_LANG[region] || 'en';

  let openId = '';
  let accessToken = '';
  let platform = 4;

  const rawToken = creds.token?.trim() || '';
  const hasUidPass = Boolean(creds.password && /^\d+$/.test(uid));

  const dev = getOrCreateDevice(uid);

  if (rawToken && !rawToken.includes(':') && rawToken.length >= 20 && !rawToken.startsWith('guest_')) {
    accessToken = rawToken;
    const insp = await gp.inspectToken(accessToken);
    if (!insp) return { error: 'Access token inspect failed or expired' };
    openId = insp.open_id;
    platform = insp.platform;
  } else if (hasUidPass) {
    const tok = await gp.getAccessToken(uid, creds.password!, dev) ||
      await gp.grantGuestToken(uid, creds.password!, gopUrl, appVer, dev);
    if (!tok) return { error: 'Guest token grant failed (invalid UID/password or Garena rejected)' };
    openId = tok.open_id;
    accessToken = tok.access_token;
    platform = tok.platform;
  } else {
    return { error: 'No valid UID/password or OAuth token available for live login' };
  }

  let { majorPayload, loginPayload } = gp.buildLoginPayloads(accessToken, openId, platform, gameVersion, lang, dev, region);

  let ml: { result?: gp.MajorLoginResult; needRegion?: string; error?: string; banned?: boolean } = {};
  for (let attempt = 1; attempt <= 3; attempt++) {
    ml = await gp.majorLogin(majorPayload, loginUrl, releaseVersion);
    if (ml.banned) {
      if (acc) {
        acc.status = 'BANNED';
        acc.is_paused = true;
        acc.last_updated = nowTime();
      }
      return { error: ml.error || 'Account BANNED by Garena', banned: true };
    }
    if (ml.needRegion) {
      const chosen = await gp.chooseRegion(region, ml.needRegion, loginUrl, releaseVersion);
      if (!chosen) {
        if (attempt < 3) {
          await new Promise(r => setTimeout(r, 1500));
          continue;
        }
        return { error: `ChooseRegion(${region}) failed` };
      }
      await new Promise(r => setTimeout(r, 1800));
      const p2 = gp.buildLoginPayloads(accessToken, openId, platform, gameVersion, lang, dev, region);
      majorPayload = p2.majorPayload;
      loginPayload = p2.loginPayload;
      ml = await gp.majorLogin(majorPayload, loginUrl, releaseVersion);
      if (ml.banned) {
        if (acc) {
          acc.status = 'BANNED';
          acc.is_paused = true;
          acc.last_updated = nowTime();
        }
        return { error: ml.error || 'Account BANNED by Garena', banned: true };
      }
    }
    if (ml.result) break;
    if (attempt < 3) await new Promise(r => setTimeout(r, 1800));
  }

  if (!ml.result) {
    return { error: ml.error || 'MajorLogin failed' };
  }

  const ld = await gp.getLoginData(loginPayload, ml.result.jwt_token, ml.result.server_url, releaseVersion);
  const accId = ml.result.account_id || uid;
  const personal = await gp.getPlayerPersonalShow(accId, ml.result.jwt_token, ml.result.server_url, releaseVersion);

  const session: CachedSession = {
    uid,
    account_id: accId,
    nickname: personal?.nickname || ld?.nickname || acc?.nickname || `Alim★vai_${uid.slice(-3)}`,
    region: ld?.region || ml.result.region || region,
    level: personal?.level ?? ld?.level ?? acc?.level ?? 1,
    exp: personal?.exp ?? ld?.exp ?? acc?.current_exp ?? 0,
    likes: personal?.likes ?? ld?.likes ?? acc?.likes ?? 0,
    clan_id: personal?.clan_id || '',
    open_id: openId,
    access_token: accessToken,
    platform,
    jwt_token: ml.result.jwt_token,
    server_url: ml.result.server_url,
    server_time: ml.result.server_time,
    aes_ak_hex: ml.result.aes_ak.toString('hex'),
    iv_i_hex: ml.result.iv_i.toString('hex'),
    functional_addrs: ld?.functional_addrs || '',
    informational_addrs: ld?.informational_addrs || '',
    release_version: releaseVersion,
    client_version: gameVersion,
    cached_at: Math.floor(Date.now() / 1000)
  };

  botState.tokenCache[uid] = session;
  saveTokenCacheFile();
  applyRealProfileUpdate(uid, {
    ...session,
    clan_name: personal?.clan_name,
    clan_level: personal?.clan_level
  }, Boolean(personal));
  return { session };
}

async function refreshSingleProfile(uid: string): Promise<{ ok: boolean; error?: string }> {
  const acc = botState.accounts.get(uid);
  if (!acc) return { ok: false, error: 'Account not found' };

  const cached = botState.tokenCache[uid];
  if (isCacheFresh(cached)) {
    const p = await gp.getPlayerPersonalShow(cached.account_id, cached.jwt_token, cached.server_url, cached.release_version);
    if (p) {
      applyRealProfileUpdate(uid, { ...p, account_id: cached.account_id }, true);
      return { ok: true };
    }
  }

  const auth = await authenticateAccount(uid, true);
  if (!auth.session) return { ok: false, error: auth.error || 'Sync failed' };
  return { ok: true };
}

// ==================== STEP 1: REAL GUEST GENERATOR ====================

const waitMs = (ms: number) => new Promise<void>(r => setTimeout(r, ms));

function generateUniqueNick(prefix: string, attempt: number, maxLenBudget = 12): string {
  const cleanPrefix = prefix.replace(/[\x00-\x1f\x7f\s]/g, '') || 'Alim★vai_';
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const makeSuffix = (len: number) => {
    let s = '';
    const bytes = crypto.randomBytes(len);
    for (let i = 0; i < len; i++) {
      s += chars[bytes[i] % chars.length];
    }
    return s;
  };
  // Free Fire limits nicknames to 12 Unicode chars and ~14 UTF-8 bytes
  const maxChars = Math.max(8, Math.min(12, maxLenBudget));
  const maxBytes = 14;
  const suffixLen = attempt >= 4 ? 4 : 3;
  const prefixChars = [...cleanPrefix];
  let base = '';
  for (const ch of prefixChars) {
    if ([...base].length >= maxChars - suffixLen) break;
    if (Buffer.byteLength(base + ch, 'utf8') + suffixLen > maxBytes) break;
    base += ch;
  }
  const availChars = Math.max(3, Math.min(suffixLen, maxChars - [...base].length));
  const availBytes = Math.max(3, maxBytes - Buffer.byteLength(base, 'utf8'));
  const tagLen = Math.min(availChars, availBytes);
  if (attempt >= 3) {
    const nums = String(Math.floor(10000 + Math.random() * 89999)).slice(0, tagLen);
    return `${base}${nums}`;
  }
  return `${base}${makeSuffix(tagLen)}`;
}

async function runGuestCreationJob(params: {
  region: string;
  clan_id: string;
  count: number;
  password: string;
  prefix: string;
}) {
  botState.creating = true;
  botState.createProgress = [];
  const pushProg = (line: string) => {
    botState.createProgress.push(line);
    addLog(`[CREATE] ${line}`, line.startsWith('❌') ? 'error' : line.startsWith('✅') ? 'success' : 'info');
  };

  try {
    pushProg(`⌛ Fetching live Garena version config for ${params.region}...`);
    let vc: gp.VersionConfigResult | null = null;
    for (let vTry = 1; vTry <= 4; vTry++) {
      vc = await gp.fetchVersionConfig(params.region);
      if (vc) break;
      pushProg(`   ⚠️ Version config retry ${vTry}/4...`);
      await waitMs(2500);
    }
    if (!vc) {
      pushProg(`❌ Failed to reach version.ggwhitehawk.com for ${params.region}`);
      return;
    }

    const releaseV = vc.latest_release_version;
    const gameV = vc.remote_version || vc.app_version;
    const loginUrl = vc.server_url;
    const gopUrl = vc.gop_1;
    const lang = gp.REGION_LANG[params.region] || 'en';
    pushProg(`✅ Version OK | release=${releaseV} | game=${gameV} | slow safe mode ON`);

    const safePrefix = params.prefix.replace(/[\x00-\x1f\x7f\s]/g, '').trim() || 'Alim★vai_';
    const createdUids: string[] = [];
    const maxTotalCycles = params.count + 4; // extra slow recovery slots if any transient failure occurs
    let cycle = 0;

    while (createdUids.length < params.count && cycle < maxTotalCycles) {
      cycle++;
      const slotNum = createdUids.length + 1;
      const isRecovery = cycle > params.count;
      const preDev = createDeviceProfile();
      pushProg(
        isRecovery
          ? `🔁 Recovery slot for Bot ${slotNum}/${params.count} [${preDev.brand} ${preDev.model}]...`
          : `⌛ Creating Guest Bot ${slotNum}/${params.count} [${preDev.brand} ${preDev.model}]...`
      );

      // Step 1: guest:register with slow retries
      let uid: string | null = null;
      for (let regTry = 1; regTry <= 5; regTry++) {
        uid = await gp.registerGuestAccount(params.password, gopUrl, vc.app_version, preDev);
        if (uid) break;
        pushProg(`   ⚠️ guest:register retry ${regTry}/5 (waiting 3.5s)...`);
        await waitMs(3500);
      }
      if (!uid) {
        pushProg(`❌ Slot ${slotNum}: guest:register failed after 5 attempts — cooling down 8s...`);
        await waitMs(8000);
        continue;
      }

      botState.devices[uid] = preDev;
      saveDevicesFile();
      const dev = preDev;
      pushProg(`   → Registered Guest UID ${uid} (${dev.brand} ${dev.model})`);
      await waitMs(1100);

      // Step 2: guest/token:grant with slow retries + fallback
      let tok: { open_id: string; access_token: string; platform: number } | null = null;
      for (let tokTry = 1; tokTry <= 5; tokTry++) {
        tok = await gp.grantGuestToken(uid, params.password, gopUrl, vc.app_version, dev);
        if (!tok && tokTry >= 2) {
          tok = await gp.getAccessToken(uid, params.password, dev);
        }
        if (tok) break;
        pushProg(`   ⚠️ Token grant retry ${tokTry}/5 (waiting 3s)...`);
        await waitMs(3000);
      }
      if (!tok) {
        pushProg(`❌ UID ${uid}: token grant failed after 5 attempts — cooling down 8s...`);
        await waitMs(8000);
        continue;
      }
      pushProg(`   → Token granted | open_id=${tok.open_id.slice(0, 12)}...`);
      await waitMs(1000);

      // Step 3: MajorRegister with nickname length/conflict recovery & retries
      let lenBudget = 12;
      let desiredNick = generateUniqueNick(safePrefix, 1, lenBudget);
      let mrOk = false;
      let mrAccountId = '';

      for (let mrTry = 1; mrTry <= 6; mrTry++) {
        if (mrTry > 1 && mrTry < 6) {
          desiredNick = generateUniqueNick(safePrefix, mrTry, lenBudget);
        }
        const mr = await gp.majorRegister(releaseV, tok.access_token, tok.open_id, desiredNick, loginUrl, lang);
        if (mr?.account_id) {
          mrOk = true;
          mrAccountId = mr.account_id;
          break;
        }
        if (mr?.account_exists) {
          mrOk = true;
          pushProg(`   → MajorRegister already registered on Garena (recovering via MajorLogin)...`);
          break;
        }
        if (mr?.error?.includes('INVALID_NAME_LEN')) {
          lenBudget = Math.max(9, lenBudget - 1);
          pushProg(`   ⚠️ Nick "${desiredNick}" too long — shortening to <=${lenBudget} chars (${mrTry}/6)...`);
          await waitMs(1800);
          continue;
        }
        if (mr?.alt_nick) {
          pushProg(`   ⚠️ Nick "${desiredNick}" taken — retrying with fresh tag (${mrTry}/6)...`);
          if (mrTry === 5) {
            const cleanAlt = mr.alt_nick.replace(/[^\w._-]/g, '').slice(0, 12);
            if (cleanAlt.length >= 5) desiredNick = cleanAlt;
          }
          await waitMs(2000);
          continue;
        }
        pushProg(`   ⚠️ MajorRegister retry ${mrTry}/6 (${mr?.error || 'no response'})...`);
        await waitMs(2500 + mrTry * 500);
      }

      if (!mrOk) {
        pushProg(`❌ UID ${uid}: MajorRegister failed after 6 attempts — cooling down 9s...`);
        await waitMs(9000);
        continue;
      }

      pushProg(`   → MajorRegister OK${mrAccountId ? ` | account_id=${mrAccountId}` : ''} | waiting 4.5s provisioning...`);
      await waitMs(4500);

      // Step 4: MajorLogin + ChooseRegion with resilient retries
      let loginResult: gp.MajorLoginResult | undefined;
      let activeLoginPayload: Buffer | undefined;

      for (let attempt = 1; attempt <= 5; attempt++) {
        if (attempt >= 3) {
          const freshTok = await gp.grantGuestToken(uid, params.password, gopUrl, vc.app_version, dev);
          if (freshTok) tok = freshTok;
        }
        const payloads = gp.buildLoginPayloads(tok.access_token, tok.open_id, tok.platform, gameV, lang, dev, params.region);
        activeLoginPayload = payloads.loginPayload;
        pushProg(`   → MajorLogin #1 attempt ${attempt}/5...`);
        let ml = await gp.majorLogin(payloads.majorPayload, loginUrl, releaseV);

        if (ml.needRegion) {
          pushProg(`   → ChooseRegion(${params.region})...`);
          let cr = false;
          for (let crTry = 1; crTry <= 3; crTry++) {
            cr = await gp.chooseRegion(params.region, ml.needRegion, loginUrl, releaseV);
            if (cr) break;
            await waitMs(2000);
          }
          if (cr) {
            pushProg(`   ✅ ChooseRegion OK — waiting 2.2s then running MajorLogin #2...`);
            await waitMs(2200);
            for (let m2Try = 1; m2Try <= 4; m2Try++) {
              const payloads2 = gp.buildLoginPayloads(tok.access_token, tok.open_id, tok.platform, gameV, lang, dev, params.region);
              activeLoginPayload = payloads2.loginPayload;
              const ml2 = await gp.majorLogin(payloads2.majorPayload, loginUrl, releaseV);
              if (ml2.result) {
                ml = ml2;
                break;
              }
              pushProg(`   ⚠️ MajorLogin #2 retry ${m2Try}/4 (${ml2.error || 'waiting'})...`);
              await waitMs(2500);
            }
          }
        }

        if (ml.result) {
          loginResult = ml.result;
          break;
        }
        pushProg(`   ⚠️ MajorLogin retry (${ml.error || 'unknown'}) — waiting 3s...`);
        await waitMs(3000);
      }

      if (!loginResult || !activeLoginPayload) {
        pushProg(`❌ UID ${uid}: MajorLogin failed after 5 attempts — cooling down 9s...`);
        await waitMs(9000);
        continue;
      }

      // Step 5: GetLoginData + GetPlayerPersonalShow with retries
      let ld: gp.LoginDataResult | null = null;
      for (let ldTry = 1; ldTry <= 3; ldTry++) {
        ld = await gp.getLoginData(activeLoginPayload, loginResult.jwt_token, loginResult.server_url, releaseV);
        if (ld) break;
        await waitMs(1500);
      }

      const accountId = loginResult.account_id || mrAccountId || uid;
      let personal: Awaited<ReturnType<typeof gp.getPlayerPersonalShow>> = null;
      for (let psTry = 1; psTry <= 3; psTry++) {
        personal = await gp.getPlayerPersonalShow(accountId, loginResult.jwt_token, loginResult.server_url, releaseV);
        if (personal) break;
        await waitMs(1500);
      }

      const finalNick = personal?.nickname || ld?.nickname || desiredNick;
      const finalLevel = personal?.level ?? ld?.level ?? 1;
      const finalExp = personal?.exp ?? ld?.exp ?? 0;
      const finalLikes = personal?.likes ?? ld?.likes ?? 0;
      const finalRegion = ld?.region || loginResult.region || params.region;
      let finalClan = personal?.clan_id || '';

      botState.tokenCache[uid] = {
        uid,
        account_id: accountId,
        nickname: finalNick,
        region: finalRegion,
        level: finalLevel,
        exp: finalExp,
        likes: finalLikes,
        clan_id: finalClan,
        open_id: tok.open_id,
        access_token: tok.access_token,
        platform: tok.platform,
        jwt_token: loginResult.jwt_token,
        server_url: loginResult.server_url,
        server_time: loginResult.server_time,
        aes_ak_hex: loginResult.aes_ak.toString('hex'),
        iv_i_hex: loginResult.iv_i.toString('hex'),
        functional_addrs: ld?.functional_addrs || '',
        informational_addrs: ld?.informational_addrs || '',
        release_version: releaseV,
        client_version: gameV,
        cached_at: Math.floor(Date.now() / 1000)
      };
      saveTokenCacheFile();

      let clanConfirmed = false;
      if (params.clan_id) {
        pushProg(`   → Requesting Guild Join (${params.clan_id})...`);
        let jr = await gp.requestJoinClan(loginResult.jwt_token, params.clan_id, loginResult.server_url, releaseV);
        if (!jr.ok && jr.status === 0) {
          await waitMs(2000);
          jr = await gp.requestJoinClan(loginResult.jwt_token, params.clan_id, loginResult.server_url, releaseV);
        }
        if (jr.ok) {
          finalClan = params.clan_id;
          await waitMs(2500);
          const verifiedPersonal = await gp.getPlayerPersonalShow(accountId, loginResult.jwt_token, loginResult.server_url, releaseV);
          if (verifiedPersonal?.clan_id) {
            finalClan = verifiedPersonal.clan_id;
            clanConfirmed = true;
            personal = verifiedPersonal;
            pushProg(`   ✅ Guild Membership CONFIRMED (${finalClan}${verifiedPersonal.clan_name ? ' · ' + verifiedPersonal.clan_name : ''})`);
          } else {
            pushProg(`   ⚠️ Guild request sent (HTTP 200) — PENDING APPROVAL in Guild ${params.clan_id}! Turn ON "Auto-Accept" in Free Fire Guild settings so Guild Glory counts.`);
          }
          botState.tokenCache[uid].clan_id = clanConfirmed ? finalClan : '';
          saveTokenCacheFile();
        } else {
          pushProg(`   ⚠️ Guild Join response: ${jr.message}`);
        }
      }

      const accRef = registerAccountInState({
        uid,
        auth_uid: accountId,
        password: params.password,
        token: `${uid}:${params.password}`,
        nickname: finalNick,
        region: finalRegion,
        clan_id: finalClan,
        level: finalLevel,
        exp: finalExp,
        likes: finalLikes,
        exp_synced: true
      });
      if (finalClan) {
        accRef.clan_confirmed = clanConfirmed;
        accRef.clan_status = clanConfirmed ? 'CONFIRMED' : 'PENDING';
      }
      if (personal?.clan_name) accRef.clan_name = personal.clan_name;
      if (personal?.clan_level !== undefined) accRef.clan_level = personal.clan_level;
      saveAccountsFile();

      createdUids.push(uid);
      pushProg(`✅ Bot ${createdUids.length}/${params.count}: ${finalNick} | UID ${uid} | ${finalRegion} | ${dev.brand} ${dev.model} | Lvl ${finalLevel} (${finalExp} EXP) saved in STANDBY`);

      if (createdUids.length < params.count) {
        const coolMs = Math.round(8000 + Math.random() * 4000);
        pushProg(`⏳ Slow safe cooldown ${(coolMs / 1000).toFixed(1)}s before next device/account...`);
        await waitMs(coolMs);
      }
    }

    saveAccountsFile();
    if (createdUids.length >= params.count) {
      pushProg(`📦 100% Complete: Created all ${createdUids.length}/${params.count} real account(s) — parked in STANDBY.`);
    } else if (createdUids.length > 0) {
      pushProg(`📦 Created ${createdUids.length}/${params.count} real account(s) — parked in STANDBY.`);
    } else {
      pushProg(`❌ No accounts were created in this batch.`);
    }
  } catch (err) {
    pushProg(`❌ Guest creation error: ${(err as Error).message}`);
  } finally {
    botState.creating = false;
  }
}

// ==================== STEP 2: REAL GUILD JOIN ====================

async function joinGuildForAccount(
  uid: string,
  guildId: string,
  method: 'direct_jwt' | 'api_url',
  apiUrl: string
): Promise<{ ok: boolean; status: string; message: string }> {
  const creds = botState.credentials.get(uid);
  const acc = botState.accounts.get(uid);
  if (!acc || !creds) return { ok: false, status: 'NOT_FOUND', message: 'Account not found' };

  if (method === 'api_url') {
    const cleanApi = (apiUrl || DEFAULT_GUILD_API).trim();
    const password = creds.password || 'FFFZ';
    try {
      const targetUrl = `${cleanApi}${cleanApi.includes('?') ? '&' : '?'}guild_id=${encodeURIComponent(guildId)}&uid=${encodeURIComponent(uid)}&password=${encodeURIComponent(password)}`;
      const resp = await fetch(targetUrl, { method: 'GET', signal: AbortSignal.timeout(12000) });
      const text = await resp.text();
      if (resp.ok) {
        acc.clan_id = guildId;
        acc.clan_confirmed = false;
        acc.clan_status = 'PENDING';
        creds.clan_id = guildId;
        saveAccountsFile();
        await waitMs(2500);
        await refreshSingleProfile(uid).catch(() => {});
        const confirmed = Boolean(acc.clan_confirmed);
        addLog(
          confirmed
            ? `[GUILD] ✅ UID ${uid} CONFIRMED inside Guild ${guildId}`
            : `[GUILD] ⚠️ UID ${uid} request sent via API — PENDING approval in Guild ${guildId} (enable Auto-Accept!)`,
          confirmed ? 'success' : 'warning',
          uid
        );
        return {
          ok: true,
          status: confirmed ? 'JOINED_CONFIRMED' : 'PENDING_APPROVAL',
          message: text.slice(0, 140) || (confirmed ? 'Joined & confirmed' : 'Request sent — approve in Guild')
        };
      }
      addLog(`[GUILD] ⚠️ UID ${uid} API HTTP ${resp.status}: ${text.slice(0, 100)}`, 'warning', uid);
      return { ok: false, status: `HTTP_${resp.status}`, message: text.slice(0, 140) || `HTTP ${resp.status}` };
    } catch (e) {
      addLog(`[GUILD] ⚠️ Guild API unreachable for ${uid}: ${(e as Error).message}`, 'warning', uid);
      return { ok: false, status: 'UNREACHABLE', message: (e as Error).message };
    }
  }

  // Direct Garena /RequestJoinClan using live JWT
  const auth = await authenticateAccount(uid, false);
  if (!auth.session) {
    addLog(`[GUILD] ❌ Auth failed for ${uid}: ${auth.error}`, 'error', uid);
    return { ok: false, status: 'AUTH_FAILED', message: auth.error || 'Authentication failed' };
  }

  const res = await gp.requestJoinClan(auth.session.jwt_token, guildId, auth.session.server_url, auth.session.release_version);
  if (res.ok) {
    acc.clan_id = guildId;
    acc.clan_confirmed = false;
    acc.clan_status = 'PENDING';
    creds.clan_id = guildId;
    saveAccountsFile();
    await waitMs(2500);
    await refreshSingleProfile(uid).catch(() => {});
    const confirmed = Boolean(acc.clan_confirmed);
    if (botState.tokenCache[uid]) {
      botState.tokenCache[uid].clan_id = confirmed ? guildId : '';
      saveTokenCacheFile();
    }
    addLog(
      confirmed
        ? `[GUILD] ✅ ${acc.nickname} (${uid}) CONFIRMED inside Guild ${guildId}!`
        : `[GUILD] ⚠️ ${acc.nickname} (${uid}) join sent (HTTP 200) — PENDING approval in Guild ${guildId}! Turn ON Guild Auto-Accept in Free Fire.`,
      confirmed ? 'success' : 'warning',
      uid
    );
    return {
      ok: true,
      status: confirmed ? 'JOINED_CONFIRMED' : 'PENDING_APPROVAL',
      message: confirmed ? 'Guild membership confirmed on Garena server' : 'Request sent — Guild approval / Auto-Accept required!'
    };
  }

  addLog(`[GUILD] ⚠️ ${acc.nickname} (${uid}) rejected by server: ${res.message}`, 'warning', uid);
  return { ok: false, status: `HTTP_${res.status || 0}`, message: res.message };
}

// ==================== STEP 3: REAL TCP/UDP MATCH ENGINE ====================

function stopWorker(uid: string, nextStatus?: string) {
  const w = activeWorkers.get(uid);
  const squadId = w ? w.squadId : 0;
  if (w) {
    w.stopped = true;
    for (const t of w.timers) clearInterval(t);
    for (const to of w.timeouts) clearTimeout(to);
    w.timers = [];
    w.timeouts = [];
    try { w.udpSocket?.close(); } catch {}
    try { w.tcpSocket?.destroy(); } catch {}
    try { w.infoSocket?.destroy(); } catch {}
    activeWorkers.delete(uid);
  }
  const coord = getSquadCoord(squadId);
  coord.onlinePeers.delete(uid);
  const acc = botState.accounts.get(uid);
  if (acc && nextStatus && acc.status !== 'BANNED') {
    acc.active_matches = 0;
    acc.status = nextStatus;
    acc.last_updated = nowTime();
  }
  if (coord.leaderUid === uid) {
    coord.leaderUid = null;
    coord.readyForMatch = false;
    coord.joinedMembers.clear();
  }
  if (botState.leaderUid === uid) {
    botState.leaderUid = null;
    botState.teamCode = null;
  }
  if (activeWorkers.size === 0) {
    botState.squadPhase = 'IDLE';
  }
}

function stopAllWorkers(nextStatus = 'ONLINE') {
  for (const uid of Array.from(activeWorkers.keys())) {
    stopWorker(uid, nextStatus);
  }
  botState.teamCode = null;
  botState.leaderUid = null;
  botState.squadPhase = 'IDLE';
  squadCoordinators.clear();
}

function playUdpMatch(
  worker: ActiveWorker,
  session: CachedSession,
  matchInfo: gp.MatchFoundInfo
): Promise<boolean> {
  return new Promise((resolve) => {
    const uid = worker.uid;
    const acc = botState.accounts.get(uid);
    if (!acc || worker.stopped) return resolve(false);

    const [host, portStr] = matchInfo.server_ip_port.split(':');
    const port = Number(portStr);
    if (!host || !port) {
      addLog(`[MATCH] Invalid UDP address ${matchInfo.server_ip_port}`, 'error', uid);
      return resolve(false);
    }

    const udpKeyBytes = Buffer.from(matchInfo.udp_key, 'hex');
    const effectiveAccId = matchInfo.match_account_id || session.account_id || uid;
    const effMode = botState.forcedMode === 'AUTO'
      ? (acc.level < 3 ? 'BR' : 'LONE_WOLF')
      : botState.forcedMode;
    const { processPkt, loadingPkt } = gp.buildMatchStartupPackets({
      token: matchInfo.token,
      udpKeyHex: matchInfo.udp_key,
      matchCode: matchInfo.match_code,
      accountId: effectiveAccId,
      blockVal: matchInfo.block_val,
      serverIp: host,
      region: session.region,
      clientVersion: session.client_version,
      accessToken: session.access_token,
      modeId: 1,
      mapId: 1
    });

    const sock = dgram.createSocket('udp4');
    worker.udpSocket = sock;
    worker.inMatch = true;
    acc.active_matches = 1;
    acc.mode = effMode;
    acc.mode_label = resolveMode(acc.level).mode_label;
    acc.status = acc.in_team ? `IN_MATCH (${effMode} TEAM)` : `IN_MATCH (${effMode})`;
    acc.last_updated = nowTime();
    botState.totalMatchesStarted++;
    botState.squadPhase = 'IN_MATCH';

    let ackState: 'waiting_hello' | 'ack_sent' | 'ready_thunder' | 'playing' = 'waiting_hello';
    let thunderSent = false;
    let joinAcked = false;
    let battleStarted = false;
    let skyPhaseAt = 0;
    let finished = false;
    let completedCleanly = false;
    let lastActivity = Date.now();
    const matchStart = Date.now();

    let pingIdx = 0;
    const tracker = new gp.MovementTracker('smooth', 180);
    let moveTimeout: ReturnType<typeof setTimeout> | null = null;

    const cleanup = (clean: boolean) => {
      if (finished) return;
      finished = true;
      worker.inMatch = false;
      clearInterval(pingIv);
      clearInterval(httpPingIv);
      clearInterval(watchdogIv);
      if (moveTimeout) clearTimeout(moveTimeout);
      try { sock.close(); } catch {}
      worker.udpSocket = undefined;
      acc.active_matches = 0;

      if (clean) {
        const tKey = todayKey();
        if (acc.last_day_key !== tKey) {
          acc.last_day_key = tKey;
          acc.matches_today = 0;
        }
        acc.matches_today = (acc.matches_today || 0) + 1;
        acc.consecutive_matches = (acc.consecutive_matches || 0) + 1;
        acc.matches_played++;
        if (acc.clan_confirmed || acc.clan_id) {
          acc.guild_matches++;
        }
        botState.totalMatches++;
        acc.last_match_time = nowTime();
        saveEngineStateFile();
        addLog(
          acc.clan_confirmed
            ? `[★] Match #${acc.matches_played} (Today ${acc.matches_today}) Finished | ${acc.nickname} — syncing EXP & Guild Glory...`
            : `[★] Match #${acc.matches_played} (Today ${acc.matches_today}) Finished | ${acc.nickname} — ⚠️ Guild not confirmed yet (approve in FF Guild so Glory counts!)`,
          acc.clan_confirmed ? 'success' : 'warning',
          uid
        );
        // Single clean profile sync (reduced from 3x burst to protect against rate-limit flags)
        const syncDelay = 7500 + Math.floor(Math.random() * 4500);
        const to = setTimeout(() => { refreshSingleProfile(uid).catch(() => {}); }, syncDelay);
        worker.timeouts.push(to);
      }
      resolve(clean);
    };

    const scheduleMovementTick = () => {
      if (worker.stopped || finished) return;
      const now = Date.now();
      const elapsed = now - matchStart;
      if (!battleStarted && (elapsed > 42_000 || (skyPhaseAt > 0 && now - skyPhaseAt > 18_000))) {
        battleStarted = true;
      }
      const movePhase: 'arena' | 'sky' | 'game' = battleStarted
        ? 'game'
        : (skyPhaseAt > 0 ? 'sky' : 'arena');
      const step = tracker.next(movePhase);
      const prof = COLLISION_PROFILES[step.tick % COLLISION_PROFILES.length];
      acc.movement = {
        stick_a: prof.stick_a,
        stick_b: prof.stick_b,
        relative_yaw: step.angleDeg,
        speed: movePhase === 'sky' ? 0 : Math.round(prof.speed * step.speedMultiplier)
      };

      const pkt = gp.buildMovementPacket2001({
        keyBytes: udpKeyBytes,
        msgKey: 0x6b,
        playerState: step.playerState,
        x: step.x,
        y: step.y,
        z: step.z,
        tick: step.tick,
        counter: step.counter,
        moveState: step.moveState,
        accountUid: effectiveAccId,
        phase: movePhase === 'game' ? 'game' : 'arena'
      });
      try { sock.send(pkt, port, host); } catch {}
      moveTimeout = setTimeout(scheduleMovementTick, step.waitMs);
    };

    const startMovementLoop = () => {
      if (moveTimeout || worker.stopped || finished) return;
      moveTimeout = setTimeout(scheduleMovementTick, 900 + Math.floor(Math.random() * 900));
    };

    const sendStartup = () => {
      if (thunderSent || finished || worker.stopped) return;
      thunderSent = true;
      ackState = 'playing';
      try { sock.send(processPkt, port, host); } catch {}
      const t1 = setTimeout(() => {
        if (finished || worker.stopped) return;
        try { sock.send(gp.buildUdpAckPacket(udpKeyBytes, matchInfo.match_code), port, host); } catch {}
      }, 250);
      const t2 = setTimeout(() => {
        if (finished || worker.stopped) return;
        try { sock.send(loadingPkt, port, host); } catch {}
        addLog(`[⚔] In-Game Active [${effMode}] | ${acc.nickname} (${host}:${port}) safe grounded cmd=2001 movement`, 'success', uid);
        startMovementLoop();
      }, 650);
      worker.timeouts.push(t1, t2);
    };

    const pingIv = setInterval(() => {
      if (finished || worker.stopped) return;
      const p = gp.buildUdpKeepalivePing(udpKeyBytes, matchInfo.match_code, pingIdx++);
      try { sock.send(p, port, host); } catch {}
    }, 3000);

    const httpPingIv = setInterval(() => {
      if (finished || worker.stopped) return;
      gp.sendHttpPing(effectiveAccId, session.jwt_token, session.release_version, session.server_url).catch(() => {});
    }, 20_000);

    let lastHelloRetry = Date.now();
    const watchdogIv = setInterval(() => {
      if (finished) return;
      if (worker.stopped || acc.is_paused) {
        cleanup(false);
        return;
      }
      const now = Date.now();
      const elapsed = now - matchStart;
      const idle = now - lastActivity;
      if (elapsed > MAX_MATCH_DURATION_MS) {
        addLog(`[MATCH] Max duration reached for ${acc.nickname}`, 'warning', uid);
        completedCleanly = thunderSent;
        cleanup(thunderSent);
      } else if (ackState === 'waiting_hello') {
        if (elapsed > 25_000) {
          addLog(`[MATCH] UDP handshake timeout for ${acc.nickname}`, 'warning', uid);
          cleanup(false);
        } else if (now - lastHelloRetry > 6500) {
          lastHelloRetry = now;
          try {
            const retryHello = gp.buildHelloPacket(`${effectiveAccId}_2585`, udpKeyBytes, matchInfo.match_code);
            sock.send(retryHello, port, host);
          } catch {}
        }
      } else if (ackState === 'playing' && idle > MATCH_IDLE_TIMEOUT_MS) {
        addLog(`[MATCH] Game server idle (${Math.round(idle / 1000)}s) — match completed for ${acc.nickname}`, 'info', uid);
        completedCleanly = true;
        cleanup(true);
      }
    }, 1500);

    sock.on('error', (err) => {
      addLog(`[MATCH] UDP socket error (${acc.nickname}): ${err.message}`, 'error', uid);
      cleanup(completedCleanly);
    });

    sock.on('message', (msg) => {
      if (finished || worker.stopped) return;
      lastActivity = Date.now();
      const frame = gp.decodeUdpPacket(msg, udpKeyBytes, matchInfo.match_code);
      if (!frame) return;

      if (frame.cmd === 582 && !skyPhaseAt) {
        skyPhaseAt = Date.now();
      }
      if (frame.cmd === 110) {
        battleStarted = true;
      }

      if (frame.cmd === 103 || frame.cmd === 107) {
        completedCleanly = true;
        addLog(`[★] Server sent Match END (cmd=${frame.cmd}) for ${acc.nickname}`, 'success', uid);
        cleanup(true);
        return;
      }

      if (frame.cmd === 101) {
        try { sock.send(gp.buildUdpAckPacket(udpKeyBytes, matchInfo.match_code), port, host); } catch {}
        return;
      }

      const { type, reply } = gp.replyForUdp(frame, udpKeyBytes, matchInfo.match_code);
      if (type === 'HELLO' && ackState === 'waiting_hello') {
        if (reply) try { sock.send(reply, port, host); } catch {}
        ackState = 'ack_sent';
      } else if (type === 'ACK') {
        if (ackState === 'waiting_hello' || ackState === 'ack_sent') {
          if (reply && ackState === 'waiting_hello') try { sock.send(reply, port, host); } catch {}
          ackState = 'ready_thunder';
          sendStartup();
        } else {
          if (reply) try { sock.send(reply, port, host); } catch {}
        }
      } else if (type === 'PING') {
        if (reply) try { sock.send(reply, port, host); } catch {}
      } else if (type === 'JOIN_MATCH' && !joinAcked) {
        joinAcked = true;
        if (reply) try { sock.send(reply, port, host); } catch {}
        if (!thunderSent) sendStartup();
      }
    });

    const hello = gp.buildHelloPacket(`${effectiveAccId}_2585`, udpKeyBytes, matchInfo.match_code);
    try {
      sock.send(hello, port, host);
      addLog(`[⚔] Match Found [${effMode}] → UDP handshake to ${host}:${port} (${acc.nickname})`, 'info', uid);
    } catch (e) {
      addLog(`[MATCH] Failed initial UDP send: ${(e as Error).message}`, 'error', uid);
      cleanup(false);
    }
  });
}

async function runAccountTcpWorker(uid: string, role: 'LEADER' | 'MEMBER' | 'SOLO', groupUids: string[], squadId = 0) {
  const acc = botState.accounts.get(uid);
  if (!acc || acc.is_paused || acc.status === 'BANNED') return;

  stopWorker(uid);
  const coord = getSquadCoord(squadId);

  const worker: ActiveWorker = {
    uid,
    stopped: false,
    inMatch: false,
    matchPlayed: false,
    timers: [],
    timeouts: [],
    role,
    squadId,
    groupUids,
    joinedTeamIds: new Set<string>()
  };
  activeWorkers.set(uid, worker);

  const runSingleRound = (): Promise<'MATCH_DONE' | 'STOPPED' | 'BANNED' | 'RETRY'> => {
    return new Promise(async (resolve) => {
      if (worker.stopped || acc.is_paused || acc.status === 'BANNED') {
        return resolve('STOPPED');
      }

      worker.inMatch = false;
      worker.matchPlayed = false;
      for (const t of worker.timers) clearInterval(t);
      for (const to of worker.timeouts) clearTimeout(to);
      worker.timers = [];
      worker.timeouts = [];

      acc.status = 'CONNECTING';
      acc.squad_role = role;
      acc.in_team = groupUids.length >= 2 && botState.teamMode;
      acc.last_updated = nowTime();

      const auth = await authenticateAccount(uid, false);
      if (auth.banned) {
        acc.status = 'BANNED';
        acc.is_paused = true;
        acc.last_updated = nowTime();
        botState.runningUids = botState.runningUids.filter(u => u !== uid);
        botState.safetyCooldownUntil = Date.now() + 10 * 60_000;
        saveEngineStateFile();
        addLog(`🚫 BANNED detected for ${acc.nickname} (${uid}): ${auth.error} — triggering 10m safety cooldown for remaining bots!`, 'error', uid);
        return resolve('BANNED');
      }
      if (!auth.session || worker.stopped) {
        acc.status = 'ERROR';
        acc.last_updated = nowTime();
        addLog(`[!] Login failed for ${acc.nickname} (${uid}): ${auth.error}`, 'error', uid);
        return resolve(worker.stopped ? 'STOPPED' : 'RETRY');
      }

      const session = auth.session;
      worker.session = session;
      worker.joinedTeamIds.clear();
      worker.joinedTeamIds.add(uid);
      worker.joinedTeamIds.add(session.account_id);

      if (!session.functional_addrs || !session.functional_addrs.includes(':')) {
        acc.status = 'ERROR';
        addLog(`[!] Missing functional gateway address for ${acc.nickname}`, 'error', uid);
        return resolve('RETRY');
      }

      const effModeCheck = botState.forcedMode === 'AUTO'
        ? (acc.level < 3 ? 'BR' : 'LONE_WOLF')
        : botState.forcedMode;
      if (effModeCheck === 'BR_RANK' && acc.level < 8) {
        addLog(`[!] ${acc.nickname} is Level ${acc.level} (BR Rank requires Level 8+ in Free Fire!)`, 'warning', uid);
      }

      coord.onlinePeers.set(uid, session.account_id);

      const [gwHost, gwPortStr] = session.functional_addrs.split(':');
      const gwPort = Number(gwPortStr);
      const keyBuf = Buffer.from(session.aes_ak_hex, 'hex');
      const ivBuf = Buffer.from(session.iv_i_hex, 'hex');

      const sock = net.connect({ host: gwHost, port: gwPort });
      worker.tcpSocket = sock;
      sock.setNoDelay(true);

      let infoSock: net.Socket | undefined;
      if (session.informational_addrs && session.informational_addrs.includes(':')) {
        const [infoHost, infoPortStr] = session.informational_addrs.split(':');
        const infoPort = Number(infoPortStr);
        if (infoHost && infoPort) {
          infoSock = net.connect({ host: infoHost, port: infoPort });
          worker.infoSocket = infoSock;
          infoSock.setNoDelay(true);
          infoSock.on('connect', () => {
            if (worker.stopped || roundEnded) return;
            try {
              infoSock!.write(gp.buildTcpStartupPacket(session.account_id, session.jwt_token, session.server_time, keyBuf, ivBuf, session.region, 'ChaT'));
              infoSock!.write(gp.getKeepAliveBytes(session.region));
            } catch {}
            const infoKaIv = setInterval(() => {
              if (worker.stopped || roundEnded || !infoSock || infoSock.destroyed) return;
              try { infoSock.write(gp.getKeepAliveBytes(session.region)); } catch {}
            }, 5000);
            worker.timers.push(infoKaIv);
          });
          infoSock.on('error', () => {});
        }
      }

      let roundEnded = false;
      const finishRound = (outcome: 'MATCH_DONE' | 'STOPPED' | 'BANNED' | 'RETRY') => {
        if (roundEnded) return;
        roundEnded = true;
        for (const t of worker.timers) clearInterval(t);
        for (const to of worker.timeouts) clearTimeout(to);
        worker.timers = [];
        worker.timeouts = [];
        try { sock.destroy(); } catch {}
        try { infoSock?.destroy(); } catch {}
        worker.tcpSocket = undefined;
        worker.infoSocket = undefined;
        coord.onlinePeers.delete(uid);
        resolve(outcome);
      };

      let rxBuffer = Buffer.alloc(0);
      let searchSentAt = 0;

      const sendMatchSearch = () => {
        if (worker.stopped || roundEnded || worker.inMatch || acc.is_paused || sock.destroyed) return;
        const effMode = botState.forcedMode === 'AUTO'
          ? (acc.level < 3 ? 'BR' : 'LONE_WOLF')
          : botState.forcedMode;

        acc.mode = effMode;
        acc.mode_label = resolveMode(acc.level).mode_label;
        acc.status = 'SEARCHING';
        acc.last_updated = nowTime();
        botState.squadPhase = 'SEARCHING';
        if (!searchSentAt) searchSentAt = Date.now();

        try {
          sock.write(gp.readyForGamePacket(session.account_id, keyBuf, ivBuf));
        } catch {}

        // In Team Mode, ONLY the Squad Leader sends startMatchTeamPacket (members stay Ready & receive 0300)
        if (botState.teamMode && groupUids.length >= 2 && role === 'MEMBER') {
          try { sock.write(gp.teamFreshPacket(session.account_id, keyBuf, ivBuf)); } catch {}
          return;
        }

        const t = setTimeout(() => {
          if (worker.stopped || roundEnded || worker.inMatch || acc.is_paused || sock.destroyed) return;
          try {
            if (botState.teamMode && groupUids.length >= 2) {
              // Squad Leader starts Team Matchmaking for the whole 4-bot Guild Squad
              sock.write(gp.startMatchTeamPacket(session.account_id, keyBuf, ivBuf, session.region, 410));
            } else if (effMode === 'BR' || effMode === 'BR_RANK') {
              sock.write(gp.startBattleRoyalePacket(session.region, keyBuf, ivBuf, session.client_version, effMode === 'BR_RANK' ? 'BR_RANK' : 'BR'));
            } else if (effMode === 'CLASSIC_SQUAD') {
              sock.write(gp.startMatchTeamPacket(session.account_id, keyBuf, ivBuf, session.region, 410));
            } else {
              sock.write(gp.startMatchTeamPacket(session.account_id, keyBuf, ivBuf, session.region, 170));
            }
          } catch {}
        }, 950);
        worker.timeouts.push(t);
      };

      const startSearchLoop = () => {
        sendMatchSearch();
        const searchIv = setInterval(() => {
          if (worker.stopped || roundEnded || worker.inMatch || acc.is_paused) return;
          if (searchSentAt && Date.now() - searchSentAt > 95_000) {
            addLog(`[MATCH] Search timeout (95s) for ${acc.nickname} — reconnecting clean...`, 'warning', uid);
            finishRound('RETRY');
            return;
          }
          sendMatchSearch();
        }, 5500 + Math.floor(Math.random() * 1500));
        worker.timers.push(searchIv);
      };

      sock.on('connect', () => {
        if (worker.stopped || roundEnded) return;
        const startupPkt = gp.buildTcpStartupPacket(session.account_id, session.jwt_token, session.server_time, keyBuf, ivBuf, session.region, 'OnLine');
        sock.write(startupPkt);
        sock.write(gp.getKeepAliveBytes(session.region));

        acc.status = 'ONLINE';
        acc.last_updated = nowTime();
        addLog(`[✓] TCP Gateway Connected | ${acc.nickname} (${gwHost}:${gwPort}) [${acc.mode}]`, 'success', uid);
        if (!acc.clan_confirmed) {
          addLog(`[GUILD] ⚠️ ${acc.nickname} is not CONFIRMED in a Guild yet (${acc.clan_status || 'NONE'}) — approve in FF Guild for Glory to count!`, 'warning', uid);
        }

        const kaIv = setInterval(() => {
          if (worker.stopped || roundEnded || sock.destroyed) return;
          try { sock.write(gp.getKeepAliveBytes(session.region)); } catch {}
        }, 5000);
        worker.timers.push(kaIv);

        if (role === 'LEADER' && groupUids.length >= 2 && botState.teamMode) {
          if (squadId === 0 || !botState.leaderUid) botState.leaderUid = uid;
          botState.squadPhase = 'FORMING';
          coord.leaderUid = uid;
          coord.readyForMatch = false;
          coord.joinedMembers.clear();
          coord.joinedMembers.add(uid);
          coord.joinedMembers.add(session.account_id);

          let teamCreated = false;
          let hbStarted = false;
          let searchStarted = false;
          const formStartAt = Date.now();
          const sqTag = `S#${squadId + 1}`;

          const ensureCreateTeam = () => {
            if (teamCreated || worker.stopped || roundEnded || sock.destroyed) return;
            teamCreated = true;
            try {
              sock.write(gp.createTeamPacket(keyBuf, ivBuf, session.client_version, session.region));
              addLog(`[TEAM ${sqTag}] 👑 ${acc.nickname} sent create_team (${session.region})`, 'info', uid);
            } catch {}
            if (!hbStarted) {
              hbStarted = true;
              const hbIv = setInterval(() => {
                if (worker.stopped || roundEnded || worker.inMatch || sock.destroyed) return;
                try { sock.write(gp.teamFreshPacket(session.account_id, keyBuf, ivBuf)); } catch {}
              }, 3000);
              worker.timers.push(hbIv);
            }
          };

          const sendMissingInvites = () => {
            if (worker.stopped || roundEnded || worker.inMatch || sock.destroyed) return;
            for (const peerUid of groupUids) {
              if (peerUid === uid) continue;
              if (!coord.onlinePeers.has(peerUid)) continue;
              const peerAccId = coord.onlinePeers.get(peerUid) || botState.tokenCache[peerUid]?.account_id || peerUid;
              if (coord.joinedMembers.has(peerUid) || coord.joinedMembers.has(peerAccId)) continue;
              try {
                sock.write(gp.invitePlayerPacket(peerAccId, keyBuf, ivBuf, session.region));
                addLog(`[TEAM ${sqTag}] 📨 ${acc.nickname} invited ${botState.accounts.get(peerUid)?.nickname || peerUid}`, 'info', uid);
              } catch {}
            }
          };

          const coordIv = setInterval(() => {
            if (worker.stopped || roundEnded || searchStarted || worker.inMatch) return;
            const elapsed = Date.now() - formStartAt;
            const onlineCount = groupUids.filter(g => coord.onlinePeers.has(g)).length;
            const joinedCount = groupUids.filter(g => {
              const aid = coord.onlinePeers.get(g) || g;
              return coord.joinedMembers.has(g) || coord.joinedMembers.has(aid);
            }).length;

            if (!teamCreated && (onlineCount >= 2 || elapsed >= 8000)) {
              ensureCreateTeam();
              setTimeout(sendMissingInvites, 1400);
            }

            if (teamCreated && joinedCount < groupUids.length && elapsed < 36_000) {
              sendMissingInvites();
            }

            const allSquadJoined = joinedCount >= groupUids.length && elapsed >= 7500;
            const onlineSyncedAfterStagger = elapsed >= 22_000 && onlineCount >= 2 && joinedCount >= onlineCount;
            const partialReady = elapsed >= 30_000 && joinedCount >= 2;
            if (allSquadJoined || onlineSyncedAfterStagger || partialReady) {
              searchStarted = true;
              coord.readyForMatch = true;
              botState.squadPhase = 'READY';
              addLog(`[TEAM ${sqTag}] ✅ Squad synchronized (${joinedCount}/${groupUids.length} bots) → Waiting 2.5s for member Ready sync & starting match!`, 'success', uid);
              const tLaunch = setTimeout(() => {
                if (!worker.stopped && !roundEnded && !worker.inMatch) startSearchLoop();
              }, 2500);
              worker.timeouts.push(tLaunch);
              return;
            }

            if (elapsed >= 38_000 && joinedCount < 2) {
              addLog(`[TEAM ${sqTag}] ⚠️ Squad could not gather >=2 bots in 38s (${joinedCount}/${groupUids.length}) — retrying clean round...`, 'warning', uid);
              finishRound('RETRY');
            }
          }, 3000);
          worker.timers.push(coordIv);
        } else if (role === 'MEMBER' && groupUids.length >= 2 && botState.teamMode) {
          const waitStartAt = Date.now();
          let searchStarted = false;
          const memberCoordIv = setInterval(() => {
            if (worker.stopped || roundEnded || searchStarted || worker.inMatch) return;
            if (coord.readyForMatch) {
              searchStarted = true;
              startSearchLoop();
              return;
            }
            if (Date.now() - waitStartAt >= 42_000) {
              addLog(`[TEAM S#${squadId + 1}] ⚠️ Member ${acc.nickname} timed out waiting for Squad Ready — retrying...`, 'warning', uid);
              finishRound('RETRY');
            }
          }, 1500);
          worker.timers.push(memberCoordIv);
        } else {
          const tStart = setTimeout(() => {
            if (!worker.stopped && !roundEnded) startSearchLoop();
          }, 1200 + Math.floor(Math.random() * 900));
          worker.timeouts.push(tStart);
        }
      });

      sock.on('data', async (chunk) => {
        if (worker.stopped || roundEnded) return;
        const chunkBuf = typeof chunk === 'string' ? Buffer.from(chunk, 'binary') : chunk;
        rxBuffer = Buffer.concat([rxBuffer, chunkBuf]);

        while (rxBuffer.length >= 5) {
          const prefixHex = rxBuffer.subarray(0, 2).toString('hex');
          const isFramed = prefixHex === '0300' || prefixHex === '0500' || prefixHex === '0600' || prefixHex === '0200' || prefixHex === '0100';
          if (!isFramed) {
            rxBuffer = Buffer.alloc(0);
            break;
          }
          const pktLen = (rxBuffer[2] << 16) | (rxBuffer[3] << 8) | rxBuffer[4];
          const totalLen = 5 + pktLen;
          if (pktLen > 65536) {
            rxBuffer = Buffer.alloc(0);
            break;
          }
          if (rxBuffer.length < totalLen) break;

          const pkt = rxBuffer.subarray(0, totalLen);
          rxBuffer = rxBuffer.subarray(totalLen);

          if (prefixHex === '0600' && pkt.length > 20) {
            const requester = gp.decodeSocial0600(pkt, [uid, session.account_id]);
            if (requester) {
              gp.confirmFriendRequest(requester, session.account_id, session.jwt_token, session.server_url, session.release_version)
                .then(ok => {
                  if (ok) addLog(`[FRIEND] ✅ Auto-accepted request from ${requester}`, 'success', uid);
                })
                .catch(() => {});
            }
          } else if (prefixHex === '0500' && pkt.length > 10) {
            const teamInfo = gp.decodeTeam0500(pkt, [uid, session.account_id]);
            if (teamInfo.teamCode) {
              if (squadId === 0 || !botState.teamCode) botState.teamCode = teamInfo.teamCode;
              botState.squadPhase = 'READY';
              addLog(`[TEAM S#${squadId + 1}] 📢 Team Code captured: ${teamInfo.teamCode}`, 'success', uid);
            }
            for (const joinedId of teamInfo.joinedUids) {
              worker.joinedTeamIds.add(joinedId);
              coord.joinedMembers.add(joinedId);
            }
            if (teamInfo.inviterUid && teamInfo.groupId && role === 'MEMBER') {
              addLog(`[TEAM S#${squadId + 1}] 📨 Invite from ${teamInfo.inviterUid} → accepting...`, 'info', uid);
              try {
                sock.write(gp.acceptTeamInvitePacket(teamInfo.inviterUid, teamInfo.groupId, keyBuf, ivBuf, session.client_version, session.region));
                worker.joinedTeamIds.add(uid);
                worker.joinedTeamIds.add(session.account_id);
                coord.joinedMembers.add(uid);
                coord.joinedMembers.add(session.account_id);
                const tReady = setTimeout(() => {
                  if (!worker.stopped && !roundEnded && !sock.destroyed) {
                    try { sock.write(gp.readyForGamePacket(session.account_id, keyBuf, ivBuf)); } catch {}
                  }
                }, 1100);
                worker.timeouts.push(tReady);
              } catch {}
            }
          } else if (prefixHex === '0300' && pkt.length >= 300 && !worker.inMatch) {
            const matchInfo = gp.decodeMatchFound0300(pkt);
            if (matchInfo) {
              const clean = await playUdpMatch(worker, session, matchInfo);
              worker.matchPlayed = clean;
              finishRound('MATCH_DONE');
              return;
            }
          }
        }
      });

      sock.on('error', (err) => {
        if (worker.stopped || roundEnded) return;
        addLog(`[!] TCP Gateway error (${acc.nickname}): ${err.message}`, 'error', uid);
        acc.status = 'ERROR';
        finishRound('RETRY');
      });

      sock.on('close', () => {
        if (worker.stopped || roundEnded) return;
        finishRound('RETRY');
      });
    });
  };

  const sleepInterruptible = async (totalMs: number) => {
    const endAt = Date.now() + totalMs;
    while (!worker.stopped && !acc.is_paused && acc.status !== 'BANNED' && Date.now() < endAt) {
      await waitMs(Math.min(5000, endAt - Date.now()));
    }
  };

  while (!worker.stopped && !acc.is_paused && acc.status !== 'BANNED') {
    // 1) Ban Circuit-Breaker Safety Pause
    if (botState.safetyCooldownUntil > Date.now()) {
      const remMin = Math.max(1, Math.ceil((botState.safetyCooldownUntil - Date.now()) / 60_000));
      acc.status = 'RESTING';
      acc.rest_until = botState.safetyCooldownUntil;
      addLog(`[7-DAY SHIELD] 🛡️ ${acc.nickname} waiting ${remMin}m (circuit-breaker protection active).`, 'warning', uid);
      await sleepInterruptible(botState.safetyCooldownUntil - Date.now());
      acc.rest_until = null;
      if (worker.stopped || acc.is_paused || acc.status === 'BANNED') break;
    }

    // 2) Daily Match Quota Protection (New Lv<3 accounts capped at 30/day; regular 48/day)
    if (botState.safeAntiBanMode) {
      const tKey = todayKey();
      if (acc.last_day_key !== tKey) {
        acc.last_day_key = tKey;
        acc.matches_today = 0;
        acc.consecutive_matches = 0;
      }
      const safeCap = acc.level < 3 ? Math.min(30, botState.dailyMatchLimit) : botState.dailyMatchLimit;
      if ((acc.matches_today || 0) >= safeCap) {
        acc.status = 'RESTING';
        const restSliceMs = 5 * 60_000;
        acc.rest_until = Date.now() + restSliceMs;
        addLog(`[7-DAY SHIELD] 🌙 ${acc.nickname} reached safe daily quota (${acc.matches_today}/${safeCap}) — resting cleanly until tomorrow.`, 'info', uid);
        while (!worker.stopped && !acc.is_paused && acc.status !== 'BANNED' && acc.last_day_key === todayKey() && botState.safeAntiBanMode) {
          await sleepInterruptible(60_000);
        }
        acc.rest_until = null;
        if (worker.stopped || acc.is_paused || acc.status === 'BANNED') break;
      }
    }

    const outcome = await runSingleRound();
    if (outcome === 'STOPPED' || outcome === 'BANNED' || worker.stopped || acc.is_paused || acc.status === 'BANNED') {
      break;
    }
    if (outcome === 'MATCH_DONE' && !botState.autoPlayLoop) {
      addLog(`[STANDBY] ${acc.nickname} completed match — parked in ONLINE standby (Auto Loop is OFF).`, 'info', uid);
      break;
    }

    // 3) Humanized Post-Match Cooldown & Micro-Break after 6 Matches
    if (outcome === 'MATCH_DONE' && botState.safeAntiBanMode && (acc.consecutive_matches || 0) >= 6) {
      acc.consecutive_matches = 0;
      const breakMs = Math.round(240_000 + Math.random() * 180_000); // 4-7 min lobby break
      acc.status = 'RESTING';
      acc.rest_until = Date.now() + breakMs;
      acc.last_updated = nowTime();
      addLog(`[7-DAY SHIELD] ☕ ${acc.nickname} finished 6 matches — resting ${(breakMs / 60_000).toFixed(1)}m like a human player.`, 'info', uid);
      await sleepInterruptible(breakMs);
      acc.rest_until = null;
      continue;
    }

    const warmUpExtra = botState.safeAntiBanMode && acc.level < 3 ? 12_000 : 0;
    const coolMs = outcome === 'MATCH_DONE'
      ? (botState.safeAntiBanMode
          ? Math.round(26_000 + Math.random() * 22_000 + warmUpExtra)
          : Math.round(14_000 + Math.random() * 6_000))
      : Math.round(8_000 + Math.random() * 6_000);
    acc.status = 'ONLINE';
    acc.last_updated = nowTime();
    await sleepInterruptible(coolMs);
  }

  acc.rest_until = null;
  if (activeWorkers.get(uid) === worker) {
    stopWorker(uid, acc.is_paused ? 'PAUSED' : acc.status === 'BANNED' ? 'BANNED' : 'ONLINE');
  }
}

function formFourBotSquad(targetUids?: string[]) {
  const pool = Array.from(botState.accounts.values()).filter(a => !a.is_paused && a.status !== 'BANNED');
  const selected = targetUids && targetUids.length
    ? pool.filter(a => targetUids.includes(a.uid))
    : pool;

  if (selected.length === 0) {
    addLog('[TEAM] No active (unpaused) accounts available to form a squad.', 'warning');
    return null;
  }

  for (const a of botState.accounts.values()) {
    a.in_team = false;
    a.squad_role = 'SOLO';
  }

  const chunks: BotAccount[][] = [];
  for (let i = 0; i < selected.length; i += 4) {
    chunks.push(selected.slice(i, i + 4));
  }

  chunks.forEach((chunk, sIdx) => {
    const leader = chunk[0];
    if (sIdx === 0) {
      botState.leaderUid = leader.uid;
      botState.squadPhase = 'READY';
    }
    if (chunk.length >= 2) {
      leader.squad_role = 'LEADER';
      leader.in_team = true;
      addLog(`[TEAM S#${sIdx + 1}] 👑 ${leader.nickname} set as Squad Leader (${chunk.length} bots)`, 'success', leader.uid);
      chunk.slice(1).forEach((member, idx) => {
        member.squad_role = 'MEMBER';
        member.in_team = true;
        addLog(`[TEAM S#${sIdx + 1}] Bot #${idx + 2}: ${member.nickname} (${member.uid}) assigned to squad`, 'info', member.uid);
      });
    } else {
      leader.squad_role = 'SOLO';
      leader.in_team = false;
      addLog(`[TEAM S#${sIdx + 1}] ${leader.nickname} (${leader.uid}) queued solo (extra bot)`, 'info', leader.uid);
    }
  });

  return {
    team_code: botState.teamCode || 'PENDING',
    leader_uid: selected[0].uid,
    members: selected.map(a => a.uid),
    size: selected.length,
    squads_count: chunks.length
  };
}

function triggerMatchStart(uids?: string[]) {
  const candidates = Array.from(botState.accounts.values()).filter(a => {
    if (a.is_paused || a.status === 'BANNED') return false;
    if (uids && uids.length) return uids.includes(a.uid);
    return true;
  });

  if (candidates.length === 0) {
    addLog('[MATCH] No active accounts ready to start a match.', 'warning');
    return 0;
  }

  const chunks: BotAccount[][] = [];
  for (let i = 0; i < candidates.length; i += 4) {
    chunks.push(candidates.slice(i, i + 4));
  }

  if (candidates.length > 4) {
    addLog(
      `[MULTI-SQUAD] 🚀 Running ${candidates.length} bots across ${chunks.length} squads — Glory from all CONFIRMED bots goes to your real Guild! (Note: >4 bots on 1 Render IP raises 7-day ban risk.)`,
      'warning'
    );
  }

  if (botState.teamMode && candidates.length >= 2) {
    formFourBotSquad(candidates.map(c => c.uid));
  } else {
    for (const c of botState.accounts.values()) {
      c.in_team = false;
      c.squad_role = 'SOLO';
    }
  }

  botState.runningUids = candidates.map(c => c.uid);
  saveEngineStateFile();

  let started = 0;
  let globalIdx = 0;
  chunks.forEach((chunk, sIdx) => {
    const groupUids = chunk.map(c => c.uid);
    chunk.forEach((acc, idxInSquad) => {
      const idxOrder = globalIdx++;
      if (activeWorkers.get(acc.uid)?.inMatch) return;
      const role: 'LEADER' | 'MEMBER' | 'SOLO' = (botState.teamMode && groupUids.length >= 2)
        ? (idxInSquad === 0 ? 'LEADER' : 'MEMBER')
        : 'SOLO';
      started++;
      const staggerMs = idxOrder === 0 ? 0 : idxOrder * (1600 + Math.floor(Math.random() * 1200));
      setTimeout(() => {
        const curAcc = botState.accounts.get(acc.uid);
        if (!curAcc || curAcc.is_paused || curAcc.status === 'BANNED') return;
        runAccountTcpWorker(acc.uid, role, role === 'SOLO' ? [acc.uid] : groupUids, sIdx).catch(err => {
          addLog(`[!] Worker error for ${acc.uid}: ${(err as Error).message}`, 'error', acc.uid);
        });
      }, staggerMs);
    });
  });

  return started;
}

// ==================== HTTP ROUTES ====================

app.get('/api/ping', (req, res) => {
  res.json({ pong: true, app: 'Alim★FF★King', version: '3.0-live' });
});

app.get('/api/stats', (req, res) => {
  const now = Date.now();
  const uptimeSec = Math.max(1, Math.floor((now - botState.startTime) / 1000));
  const accountsList = Array.from(botState.accounts.values()).map(acc => {
    const accUptime = acc.is_paused && acc.paused_at
      ? Math.max(0, Math.floor((acc.paused_at - acc.start_time - acc.total_pause_duration) / 1000))
      : Math.max(0, Math.floor((now - acc.start_time - acc.total_pause_duration) / 1000));
    return {
      ...acc,
      uptime_seconds: accUptime
    };
  });

  accountsList.sort((a, b) => b.gained_exp - a.gained_exp);
  const totalGainedExp = accountsList.reduce((s, a) => s + a.gained_exp, 0);
  const totalActiveMatches = accountsList.reduce((s, a) => s + a.active_matches, 0);
  const totalGuildMatches = accountsList.reduce((s, a) => s + (a.guild_matches || 0), 0);
  const expPerHour = Math.round((totalGainedExp / uptimeSec) * 3600);
  const teamMembersCount = accountsList.filter(a => a.in_team).length;

  res.json({
    total_accounts: accountsList.length,
    total_matches: botState.totalMatches,
    total_guild_matches: totalGuildMatches,
    total_matches_started: botState.totalMatchesStarted,
    total_active_matches: totalActiveMatches,
    total_gained_exp: totalGainedExp,
    exp_per_hour: expPerHour,
    uptime: uptimeSec,
    creating: botState.creating,
    create_progress: botState.createProgress.slice(-40),
    team_mode: botState.teamMode,
    team_code: botState.teamCode,
    leader_uid: botState.leaderUid,
    team_size: teamMembersCount,
    squad_phase: botState.squadPhase,
    forced_mode: botState.forcedMode,
    region_rotation: botState.regionRotation,
    auto_play_loop: botState.autoPlayLoop,
    safe_anti_ban: botState.safeAntiBanMode,
    daily_match_limit: botState.dailyMatchLimit,
    guild_api_url: botState.guildApiUrl,
    active_workers: activeWorkers.size,
    accounts: accountsList,
    logs: botState.logs.slice(-200)
  });
});

app.get('/api/state', (req, res) => {
  res.json({
    creating: botState.creating,
    create_progress: botState.createProgress.slice(-40),
    accounts: Array.from(botState.accounts.values()),
    team_size: Array.from(botState.accounts.values()).filter(a => a.in_team).length,
    team_code: botState.teamCode,
    leader_uid: botState.leaderUid
  });
});

app.get('/api/progress', (req, res) => {
  res.json({
    creating: botState.creating,
    create_progress: botState.createProgress.slice(-60)
  });
});

app.post('/api/create_team', (req, res) => {
  const region = String(req.body?.region || 'BD').trim().toUpperCase();
  const clan_id = String(req.body?.clan_id ?? '').trim();
  const count = Math.max(1, Math.min(12, Number(req.body?.count) || 4));
  const password = String(req.body?.password || 'FFFZ').trim() || 'FFFZ';
  const prefix = String(req.body?.prefix ?? 'Alim★vai_').trim() || 'Alim★vai_';

  if (botState.creating) {
    return res.status(409).json({ ok: false, error: 'Creation job already running' });
  }

  runGuestCreationJob({ region, clan_id, count, password, prefix });
  res.json({ ok: true, msg: `Creating ${count} real guest account(s) in ${region}` });
});

app.post('/api/guild/join', async (req, res) => {
  const guildId = String(req.body?.guild_id || '').trim();
  const method = req.body?.method === 'api_url' ? 'api_url' : 'direct_jwt';
  const apiUrl = String(req.body?.api_url || botState.guildApiUrl || DEFAULT_GUILD_API).trim();
  const uids: string[] = Array.isArray(req.body?.uids) && req.body.uids.length
    ? req.body.uids.map((u: unknown) => String(u).trim())
    : Array.from(botState.accounts.keys());

  if (!guildId) {
    return res.status(400).json({ ok: false, error: 'Guild ID is required' });
  }
  botState.guildApiUrl = apiUrl;

  const results = [];
  for (const uid of uids) {
    const acc = botState.accounts.get(uid);
    if (!acc) continue;
    const r = await joinGuildForAccount(uid, guildId, method, apiUrl);
    results.push({
      uid,
      nickname: acc.nickname,
      ok: r.ok,
      assigned: acc.clan_id === guildId,
      status: r.status,
      message: r.message
    });
  }

  res.json({ ok: true, guild_id: guildId, results });
});

app.post('/api/squad/form', (req, res) => {
  const uids = Array.isArray(req.body?.uids) ? req.body.uids.map(String) : undefined;
  const squad = formFourBotSquad(uids);
  if (!squad) {
    return res.status(400).json({ ok: false, error: 'No active accounts available' });
  }
  res.json({ ok: true, squad });
});

app.post('/api/match/start', (req, res) => {
  const uids = Array.isArray(req.body?.uids) ? req.body.uids.map(String) : undefined;
  if (req.body?.auto_loop === false) {
    botState.autoPlayLoop = false;
  } else if (!botState.autoPlayLoop) {
    botState.autoPlayLoop = true;
    addLog('[ENGINE] AutoLoop enabled ON automatically — bots will keep farming 24/7 even when minimized.', 'info');
  }
  const started = triggerMatchStart(uids);
  saveEngineStateFile();
  res.json({ ok: true, started, auto_play_loop: botState.autoPlayLoop });
});

app.post('/api/match/stop', (req, res) => {
  const uid = req.body?.uid ? String(req.body.uid).trim() : '';
  if (uid) {
    stopWorker(uid, 'ONLINE');
    botState.runningUids = botState.runningUids.filter(u => u !== uid);
    saveEngineStateFile();
    addLog(`[STOP] Stopped worker for ${uid}`, 'warning', uid);
  } else {
    botState.autoPlayLoop = false;
    botState.runningUids = [];
    saveEngineStateFile();
    stopAllWorkers('ONLINE');
    addLog('[STOP] Stopped all running match workers — accounts returned to ONLINE standby.', 'warning');
  }
  res.json({ ok: true });
});

app.post('/api/engine/config', (req, res) => {
  const { team_mode, forced_mode, region_rotation, active_region, auto_play_loop, safe_anti_ban, daily_match_limit } = req.body || {};
  if (typeof team_mode === 'boolean') botState.teamMode = team_mode;
  if (forced_mode === 'AUTO' || forced_mode === 'BR' || forced_mode === 'BR_RANK' || forced_mode === 'CLASSIC_SQUAD' || forced_mode === 'LONE_WOLF') {
    botState.forcedMode = forced_mode;
    for (const acc of botState.accounts.values()) {
      const m = resolveMode(acc.level);
      acc.mode = m.mode;
      acc.mode_label = m.mode_label;
    }
  }
  if (typeof region_rotation === 'boolean') botState.regionRotation = region_rotation;
  if (typeof active_region === 'string' && active_region.trim()) {
    botState.activeRegion = active_region.trim().toUpperCase();
  }
  if (typeof auto_play_loop === 'boolean') botState.autoPlayLoop = auto_play_loop;
  if (typeof safe_anti_ban === 'boolean') botState.safeAntiBanMode = safe_anti_ban;
  if (typeof daily_match_limit === 'number' && !Number.isNaN(daily_match_limit)) {
    botState.dailyMatchLimit = Math.max(10, Math.min(150, Math.round(daily_match_limit)));
  }

  saveEngineStateFile();
  addLog(`[ENGINE] Config → Mode=${botState.forcedMode} | Team=${botState.teamMode ? '4-BOT' : 'SOLO'} | AutoLoop=${botState.autoPlayLoop ? 'ON' : 'OFF'} | 7-Day Shield=${botState.safeAntiBanMode ? 'ON (' + botState.dailyMatchLimit + '/day)' : 'OFF'}`, 'info');
  res.json({ ok: true });
});

app.post('/api/account/add', async (req, res) => {
  const { uid, password, token, region, clan_id } = req.body || {};
  const rawToken = token ? String(token).trim() : '';
  let targetUid = uid ? String(uid).trim() : '';
  let targetPwd = password ? String(password).trim() : '';

  if (!targetUid && rawToken) {
    if (rawToken.includes(':') && rawToken.length < 64) {
      const parts = rawToken.split(':');
      targetUid = parts[0].trim();
      targetPwd = parts.slice(1).join(':').trim();
    } else {
      targetUid = `TOK_${crypto.createHash('sha1').update(rawToken).digest('hex').slice(0, 8)}`;
    }
  }

  if (!targetUid) {
    return res.status(400).json({ status: 'error', error: 'UID or Token is required' });
  }
  if (botState.accounts.has(targetUid)) {
    return res.status(400).json({ status: 'error', error: `Account ${targetUid} already exists` });
  }

  const acc = registerAccountInState({
    uid: targetUid,
    password: targetPwd,
    token: rawToken,
    region: region || botState.activeRegion,
    clan_id: clan_id || ''
  });
  saveAccountsFile();

  // Sync real profile from Garena without auto-starting match
  const sync = await authenticateAccount(targetUid, true);
  if (sync.session) {
    addLog(`Account added & synced: ${acc.nickname} (${targetUid}) | Lvl ${acc.level} (${acc.current_exp} EXP) — STANDBY`, 'success', targetUid);
  } else {
    addLog(`Account added (${targetUid}) — live login sync note: ${sync.error}`, 'warning', targetUid);
  }
  res.json({ status: 'ok', account: acc });
});

app.post('/api/account/delete', (req, res) => {
  const uid = String(req.body?.uid || '').trim();
  if (!uid || !botState.accounts.has(uid)) {
    return res.status(404).json({ status: 'error', error: 'Account not found' });
  }
  stopWorker(uid);
  const acc = botState.accounts.get(uid)!;
  botState.accounts.delete(uid);
  botState.credentials.delete(uid);
  botState.runningUids = botState.runningUids.filter(u => u !== uid);
  delete botState.devices[uid];
  delete botState.tokenCache[uid];
  saveAccountsFile();
  saveDevicesFile();
  saveTokenCacheFile();
  saveEngineStateFile();
  addLog(`Account ${uid} (${acc.nickname}) deleted.`, 'warning', uid);
  res.json({ status: 'ok', deleted: [uid] });
});

app.post('/api/account/refresh', async (req, res) => {
  const uid = String(req.body?.uid || '').trim();
  const acc = botState.accounts.get(uid);
  if (!acc) {
    return res.status(404).json({ status: 'error', error: 'Account not found' });
  }
  const sync = await refreshSingleProfile(uid);
  if (!sync.ok) {
    addLog(`⚠️ Live sync failed for ${acc.nickname} (${uid}): ${sync.error}`, 'warning', uid);
    return res.status(502).json({ status: 'error', error: sync.error, account: acc });
  }
  addLog(`🔄 Synced live Garena stats for ${acc.nickname} (${uid}) | Lvl ${acc.level} · ${acc.current_exp} EXP`, 'success', uid);
  res.json({ status: 'ok', account: acc });
});

app.post('/api/account/restart', (req, res) => {
  const uid = String(req.body?.uid || '').trim();
  const acc = botState.accounts.get(uid);
  if (!acc) {
    return res.status(404).json({ status: 'error', error: 'Account not found' });
  }
  if (acc.status === 'BANNED') {
    return res.status(400).json({ status: 'error', error: 'Account is BANNED by Garena' });
  }
  acc.is_paused = false;
  acc.paused_at = null;
  acc.rest_until = null;
  stopWorker(uid, 'ONLINE');
  if (!botState.runningUids.includes(uid)) {
    botState.runningUids.push(uid);
    saveEngineStateFile();
  }
  addLog(`▶ Starting match worker for ${acc.nickname} (${uid})...`, 'info', uid);
  runAccountTcpWorker(uid, 'SOLO', [uid]).catch(() => {});
  res.json({ status: 'ok' });
});

app.post('/api/account/pause', (req, res) => {
  const uid = String(req.body?.uid || '').trim();
  const acc = botState.accounts.get(uid);
  if (!acc) {
    return res.status(404).json({ status: 'error', error: 'Account not found' });
  }
  acc.is_paused = !acc.is_paused;
  if (acc.is_paused) {
    acc.paused_at = Date.now();
    stopWorker(uid, 'PAUSED');
    botState.runningUids = botState.runningUids.filter(u => u !== uid);
    saveEngineStateFile();
    addLog(`⏸ UID ${uid} (${acc.nickname}) PAUSED.`, 'warning', uid);
  } else {
    if (acc.paused_at) {
      acc.total_pause_duration += Date.now() - acc.paused_at;
      acc.paused_at = null;
    }
    if (acc.status !== 'BANNED') acc.status = 'ONLINE';
    addLog(`▶ UID ${uid} (${acc.nickname}) set to ONLINE standby.`, 'success', uid);
  }
  res.json({ status: 'ok', is_paused: acc.is_paused });
});

app.post('/api/account/pause_all', (req, res) => {
  const list = Array.from(botState.accounts.values());
  const anyActive = list.some(a => !a.is_paused);
  list.forEach(acc => {
    if (anyActive && !acc.is_paused) {
      acc.is_paused = true;
      acc.paused_at = Date.now();
      stopWorker(acc.uid, 'PAUSED');
    } else if (!anyActive && acc.is_paused && acc.status !== 'BANNED') {
      if (acc.paused_at) {
        acc.total_pause_duration += Date.now() - acc.paused_at;
        acc.paused_at = null;
      }
      acc.is_paused = false;
      acc.status = 'ONLINE';
    }
  });
  if (anyActive) {
    botState.runningUids = [];
    saveEngineStateFile();
  }
  addLog(anyActive ? '⏸ All accounts PAUSED.' : '▶ All accounts set to ONLINE standby.', anyActive ? 'warning' : 'success');
  res.json({ status: 'ok', all_paused: anyActive });
});

app.post('/api/logs/clear', (req, res) => {
  botState.logs = [];
  res.json({ status: 'ok' });
});

app.post('/api/reset', (req, res) => {
  stopAllWorkers('ONLINE');
  botState.accounts.clear();
  botState.credentials.clear();
  botState.devices = {};
  botState.tokenCache = {};
  botState.totalMatches = 0;
  botState.totalMatchesStarted = 0;
  botState.startTime = Date.now();
  botState.teamCode = null;
  botState.leaderUid = null;
  botState.squadPhase = 'IDLE';
  botState.autoPlayLoop = false;
  botState.runningUids = [];
  saveAccountsFile();
  saveDevicesFile();
  saveTokenCacheFile();
  saveEngineStateFile();
  addLog('Session reset — all accounts & counters cleared to 0.', 'info');
  res.json({ ok: true });
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    app.use('/api', (_req, res) => {
      res.status(404).json({ ok: false, error: 'API route not found' });
    });
    const distDir = path.resolve('./dist');
    const distHtml = path.resolve('./dist/index.html');
    const rootHtml = path.resolve('./index.html');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
    }
    app.use((_req, res) => {
      res.sendFile(fs.existsSync(distHtml) ? distHtml : rootHtml);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Alim★FF★King Bot Control Center running at http://localhost:${PORT}`);
    if (botState.autoPlayLoop && botState.runningUids.length > 0) {
      const resumeUids = botState.runningUids.filter(u => {
        const a = botState.accounts.get(u);
        return a && !a.is_paused && a.status !== 'BANNED';
      });
      if (resumeUids.length > 0) {
        addLog(`[AUTO-RESUME] Restoring ${resumeUids.length} continuous 24/7 bot(s) after server start...`, 'info');
        setTimeout(() => triggerMatchStart(resumeUids), 3000);
      }
    }
  });
}

startServer();
