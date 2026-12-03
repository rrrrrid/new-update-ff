import crypto from 'crypto';

export const HEX_KEY = '2ee44819e9b4598845141067b281621874d0d5d7af9d8f7e00c1e54715b7d1e3';
export const AES_KEY = Buffer.from([89, 103, 38, 116, 99, 37, 68, 69, 117, 104, 54, 37, 90, 99, 94, 56]);
export const AES_IV = Buffer.from([54, 111, 121, 90, 68, 114, 50, 50, 69, 51, 121, 99, 104, 106, 77, 37]);
export const KEYSTREAM = [
  0x30, 0x30, 0x30, 0x32, 0x30, 0x31, 0x37, 0x30,
  0x30, 0x30, 0x30, 0x30, 0x32, 0x30, 0x31, 0x37,
  0x30, 0x30, 0x30, 0x30, 0x30, 0x32, 0x30, 0x31,
  0x37, 0x30, 0x30, 0x30, 0x30, 0x30, 0x32, 0x30
];

export const GGRE_RAW = Buffer.from(
  '47475245010101006d020000b260ee08e1f86b4c57f9c70f86bba26ed5d1436bcf52e142db3249d905eded757764991ca31a8373cdd26eab91b80f3f1f6f262f4f10b895d7b6937ddba30a27197453890e9da49373f736c679b8254e2f8e1623e91084a5fdd5374fe478ff99e010834553fddeb0bec4018d142e49df9bb236675b67e852f92a43586f7a7d4d0d7a197a1d4da32714dab4d069ad53214e2c33b3877420a12459738c4c619cbd815fa878bbd104776bb3e1ac7818d5397b04a666ac57f682763ff2df31bc2f846ddc7904f3dce1bda0c4b01f9698e9166f98c84f92640abe3f6317834a42e5c12573b46842c1a6ea8fe6ca9c006dca48a2087e1f983dfb5692771e4a0b15b337ad669b1d08b40862b176bace5331b49a767375b1a8469012aa70a67b55fe71b72478201d0b3ac7269c064c960361e92ee7ba8a42cc6b582bf9b965fb388fa9172ad44c4b073ac23c02080a6bcd106b691ffdf4c7cf71e42f2063fcf196e9bddc5e85be1fe5048eb1b31b460efbb46d76195eef9904c4cba326f2e17ff51fec17dd965aa06dadd4ab07d6966e4a7c38e8afd66dfde56c872bb87516a8f7313c797e4d80e5ad4a5f7afad95c1e0449254adae052e71a3fb98399f93ab30848e0d23252dd45e6fd41bc5fa7303dfb846a8fd713a0032a0b0ae96dfba1bbe41d20abd8099e2cb7fccc329d25bd153029139ef05d090a5093ea557693c0a8d491395b8a23ca844b3887dd5dfc29ac06f4b9be87883a793211b973465e2644c4f5de02b8ab01571401203fc2740423826858cc6da0194c195d27aac4ec4b9d23d506c1501d06440aca3fc180926d75d4a004d3dff21eb4ea1e8c86e6c9627248eff953e1d192d5c8efc006a7e512388ef2ebdb72ee3ad42d719f28e8f994e12ebf4c79f2ffe3abd7408ccd2236a7b89b2606247a732c10c4',
  'hex'
);

export const START_MATCH_BASE_PACKET = Buffer.from(
  '080112800a0a010110013a110a044944433110aa011a064555524f50453a100a044944433210311a064555524f504540014a0801090a0b1219202758016291090a800130383846383242463032413936373637303230313031303030303030303030303030313630303031303031353030303232324639374545453046303030303030343637363235313430303030303030303030303030303030303030303030303030303030303030303030303066663030303030303030636163666131366410241afb02735d5e571400024a775d45414d1a041b1c001f11010449715f4243481a001e1d071c1703004b1a4066785c524570735c51486775421b5c5a4c07504042685a63610816054e19025e75196001477c015165406370195f5547404e4550640103020f1304064863754268676c755f65576e40467e5f0a417a4701026d675d6e73670b1108495a4c6a0b78470b740065645e525a057258425f584a447d4e6759440c11044e7c596d7f4b625f7d04055a47505c4e1d6b5b4107447d7201057d7f0f14084e430457674f7e517d72015172415d027473577c4d615f79535256780911030f4d5e027a797f614165067806505d53777750475e75064257076500460817014e741e7e5078487e7a7c465e7669767153497064605a7376677773550d160148037e18675966787f4c42607a645f577e7b441b460776026b18685d0b110205490060020f70676175654674706671797f41067346677c4e06585e780f15074c57047b40517075415f6364027259674b5b0166407f7340600407770a22047a5d5c52300b3a0a167305067162727516134208312e3133302e3232480350015ae90403626253513635686e556f4e36416456324b796f566c636f477776484f624e56526c4d727073504b4f43654177616848494176795556497273743752737149734a7a786b3247525268377a2f637664626d504f6a73552f79626d38547a4c69586d2f474351696d494b53486833447955726f39515152756c34545350626d6d624b7949565937545671577059455372323646572f59624578507338514f706d317372785455736c30796a434144444d4f34616a654b615753366361496c554b4963797a494e396d52516f715277687939797257476d337a644345337a6a61436f492f5a585233656f65365a42647a64677654636b6b665733356e4d4c6a6a565072564b6433523172756174394e50514150724a5546627859696c4c5a3859707336654d5447666b6649793574666a526c314d4648706b51774c6373374439656378566c41636f374e664f6d2b30654756466c4434744478706771385533595973587645384842502f70666c767a737138316a32524f4d7857437556445442492f684735625462773166456e4249725162762b636144775147696f74554e316d4c4b77734379456f4766706746614251457645672b736a764c4c78704743334c304a5344532f74526169504354553344374e6249306547516651622f5a466f4c36455630775a324d6f583932414c572f5049752f56634663584e70596b356f7966326151416a536971486a2f363276354843644f525551303578754e6171795251625653704654303137655237675255636b4966366c6f447476342b514e4a4670766d74757077707774396a5a5974437a4b56743657726d6e36785837706658456251555434684f3758a201050803108703a201050804108103a20105080510c001a20105081d10cc01a2010408161078a20105080e10af01a201020815',
  'hex'
);

export const REGION_LANG: Record<string, string> = {
  ME: 'ar', IND: 'hi', ID: 'id', VN: 'vi', TH: 'th', BD: 'bn',
  PK: 'ur', TW: 'zh', RU: 'ru', SAC: 'es', BR: 'pt', NA: 'pt',
  SG: 'pt', US: 'pt'
};

export const CRC7_TABLE = Buffer.from([
  0, 9, 18, 27, 36, 45, 54, 63, 72, 65, 90, 83, 108, 101, 126, 119,
  25, 16, 11, 2, 61, 52, 47, 38, 81, 88, 67, 74, 117, 124, 103, 110,
  50, 59, 32, 41, 22, 31, 4, 13, 122, 115, 104, 97, 94, 87, 76, 69,
  43, 34, 57, 48, 15, 6, 29, 20, 99, 106, 113, 120, 71, 78, 85, 92,
  100, 109, 118, 127, 64, 73, 82, 91, 44, 37, 62, 55, 8, 1, 26, 19,
  125, 116, 111, 102, 89, 80, 75, 66, 53, 60, 39, 46, 17, 24, 3, 10,
  86, 95, 68, 77, 114, 123, 96, 105, 30, 23, 12, 5, 58, 51, 40, 33,
  79, 70, 93, 84, 107, 98, 121, 112, 7, 14, 21, 28, 35, 42, 49, 56,
  65, 72, 83, 90, 101, 108, 119, 126, 9, 0, 27, 18, 45, 36, 63, 54,
  88, 81, 74, 67, 124, 117, 110, 103, 16, 25, 2, 11, 52, 61, 38, 47,
  115, 122, 97, 104, 87, 94, 69, 76, 59, 50, 41, 32, 31, 22, 13, 4,
  106, 99, 120, 113, 78, 71, 92, 85, 34, 43, 48, 57, 6, 15, 20, 29,
  37, 44, 55, 62, 1, 8, 19, 26, 109, 100, 127, 118, 73, 64, 91, 82,
  60, 53, 46, 39, 24, 17, 10, 3, 116, 125, 102, 111, 80, 89, 66, 75,
  23, 30, 5, 12, 51, 58, 33, 40, 95, 86, 77, 68, 123, 114, 105, 96,
  14, 7, 28, 21, 42, 35, 56, 49, 70, 79, 84, 93, 98, 107, 112, 121
]);

const DELTA = 0x9E3779B9;
const ROUNDS = 16;
const FIELD_SIZES: Record<number, number> = { 0: 1, 1: 2, 2: 2, 3: 1, 4: 2 };
const FIELD_NAMES: Record<number, string> = { 0: 'sendOption', 1: 'cmd', 2: 'orderId', 3: 'flags', 4: 'length' };

export const MESSAGE_ID_TO_NAME: Record<number, string> = {
  1: 'UDP_HELLO', 2: 'UDP_ACK', 3: 'UDP_PING', 100: 'RUDP_JOIN_MATCH', 101: 'UDP_STATE',
  102: 'RUDP_PLAYER_QUIT', 103: 'UDP_MATCH_END', 107: 'UDP_GAME_OVER', 110: 'RUDP_BATTLE_START',
  130: 'RUDP_JOIN_MATCH_FINISHED', 407: 'RUDP_SHOW_MATCH_RESULT', 447: 'RUDP_PROCESS',
  448: 'RUDP_LOADING', 449: 'RUDP_JOIN_MATCH', 582: 'RUDP_ENTER_SKY_FALLING', 2001: 'UDP_MOVEMENT'
};

export function crc7Sync(data: Buffer): number {
  let c = 0;
  for (let i = 0; i < data.length; i++) {
    c = CRC7_TABLE[((2 * (c & 0xff)) ^ (data[i] & 0xff)) & 0xff] & 0x7f;
  }
  return c & 0x7f;
}

export function encodeVarint(n: number | bigint): Buffer {
  let x = BigInt.asUintN(64, BigInt(n));
  const out: number[] = [];
  while (true) {
    let b = Number(x & 0x7fn);
    x >>= 7n;
    if (x > 0n) b |= 0x80;
    out.push(b);
    if (x === 0n) break;
  }
  return Buffer.from(out);
}

export function zigzagEncode(n: number): Buffer {
  const z = n >= 0 ? (n << 1) : ((-n) << 1) - 1;
  return encodeVarint(z >>> 0);
}

export type ProtoValue = boolean | number | bigint | string | Buffer | ProtoMap | ProtoValue[];
export interface ProtoMap { [field: number]: ProtoValue | undefined; }

export function createProto(fields: ProtoMap, sortKeys = true): Buffer {
  const keys = Object.keys(fields).map(Number);
  if (sortKeys) keys.sort((a, b) => a - b);
  const parts: Buffer[] = [];
  for (const field of keys) {
    const val = fields[field];
    if (val === undefined || val === null) continue;
    const pushItem = (item: ProtoValue) => {
      if (typeof item === 'boolean') {
        parts.push(encodeVarint((field << 3) | 0), encodeVarint(item ? 1 : 0));
      } else if (typeof item === 'number' || typeof item === 'bigint') {
        parts.push(encodeVarint((field << 3) | 0), encodeVarint(item));
      } else if (typeof item === 'string') {
        const b = Buffer.from(item, 'utf8');
        parts.push(encodeVarint((field << 3) | 2), encodeVarint(b.length), b);
      } else if (Buffer.isBuffer(item)) {
        parts.push(encodeVarint((field << 3) | 2), encodeVarint(item.length), item);
      } else if (typeof item === 'object' && !Array.isArray(item)) {
        const sub = createProto(item as ProtoMap, sortKeys);
        parts.push(encodeVarint((field << 3) | 2), encodeVarint(sub.length), sub);
      }
    };
    if (Array.isArray(val)) {
      val.forEach(pushItem);
    } else {
      pushItem(val);
    }
  }
  return Buffer.concat(parts);
}

export function decodeVarint(buf: Buffer, off: number): [bigint | null, number] {
  let res = 0n;
  let shift = 0n;
  while (off < buf.length) {
    const b = buf[off++];
    res |= BigInt(b & 0x7f) << shift;
    if (!(b & 0x80)) return [res, off];
    shift += 7n;
    if (shift > 64n) return [null, off];
  }
  return [null, off];
}

export function extractRawFieldsStrict(buf: Buffer): { fields: Record<number, number | bigint | Buffer>; complete: boolean } {
  const res: Record<number, number | bigint | Buffer> = {};
  let off = 0;
  let validCount = 0;
  while (off < buf.length) {
    const [hdr, o1] = decodeVarint(buf, off);
    if (hdr === null) return { fields: res, complete: false };
    off = o1;
    const fn = Number(hdr >> 3n);
    const wt = Number(hdr & 7n);
    if (fn <= 0 || fn > 10000) return { fields: res, complete: false };
    if (wt === 0) {
      const [v, o2] = decodeVarint(buf, off);
      if (v === null) return { fields: res, complete: false };
      off = o2;
      res[fn] = v <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(v) : v;
      validCount++;
    } else if (wt === 2) {
      const [l, o2] = decodeVarint(buf, off);
      if (l === null) return { fields: res, complete: false };
      off = o2;
      const ln = Number(l);
      if (ln < 0 || off + ln > buf.length) return { fields: res, complete: false };
      res[fn] = buf.subarray(off, off + ln);
      off += ln;
      validCount++;
    } else if (wt === 1) {
      if (off + 8 > buf.length) return { fields: res, complete: false };
      off += 8;
      validCount++;
    } else if (wt === 5 || wt === 3) {
      if (off + 4 > buf.length) return { fields: res, complete: false };
      off += 4;
      validCount++;
    } else {
      return { fields: res, complete: false };
    }
  }
  return { fields: res, complete: off === buf.length && validCount > 0 };
}

export function extractRawFields(buf: Buffer): Record<number, number | bigint | Buffer> {
  const res: Record<number, number | bigint | Buffer> = {};
  let off = 0;
  while (off < buf.length) {
    const [hdr, o1] = decodeVarint(buf, off);
    if (hdr === null) break;
    off = o1;
    const fn = Number(hdr >> 3n);
    const wt = Number(hdr & 7n);
    if (wt === 0) {
      const [v, o2] = decodeVarint(buf, off);
      if (v === null) break;
      off = o2;
      res[fn] = v <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(v) : v;
    } else if (wt === 2) {
      const [l, o2] = decodeVarint(buf, off);
      if (l === null) break;
      off = o2;
      const ln = Number(l);
      if (ln < 0 || off + ln > buf.length) break;
      res[fn] = buf.subarray(off, off + ln);
      off += ln;
    } else if (wt === 1) {
      off += 8;
    } else if (wt === 5 || wt === 3) {
      off += 4;
    } else {
      break;
    }
  }
  return res;
}

export function decodeProtoNested(buf: Buffer, depth = 0): Record<number, unknown> {
  const res: Record<number, unknown> = {};
  if (depth > 6 || !buf.length) return res;
  const { fields: raw } = extractRawFieldsStrict(buf);
  for (const [kStr, val] of Object.entries(raw)) {
    const k = Number(kStr);
    if (Buffer.isBuffer(val)) {
      const str = val.toString('utf8');
      const isPlainAscii = val.length > 0 && /^[\x20-\x7e]+$/.test(str);
      // Try nested protobuf only if it contains non-ASCII/control bytes or doesn't look like plain IP/JWT/nickname text
      const strictSub = !isPlainAscii && val.length >= 2 ? extractRawFieldsStrict(val) : null;
      if (strictSub && strictSub.complete && Object.keys(strictSub.fields).length > 0) {
        res[k] = decodeProtoNested(val, depth + 1);
      } else {
        const printable = val.length > 0 && /^[\x20-\x7e\r\n\t\u0080-\uffff]+$/.test(str) && !str.includes('\ufffd');
        if (printable) {
          res[k] = str;
        } else {
          const fallbackSub = extractRawFieldsStrict(val);
          res[k] = fallbackSub.complete && Object.keys(fallbackSub.fields).length > 0
            ? decodeProtoNested(val, depth + 1)
            : val.toString('hex');
        }
      }
    } else {
      res[k] = val;
    }
  }
  return res;
}

export function encryptAes(payload: Buffer, key: Buffer = AES_KEY, iv: Buffer = AES_IV): Buffer {
  const c = crypto.createCipheriv('aes-128-cbc', key, iv);
  return Buffer.concat([c.update(payload), c.final()]);
}

export function decryptAes(ciphertext: Buffer, key: Buffer = AES_KEY, iv: Buffer = AES_IV): Buffer {
  const d = crypto.createDecipheriv('aes-128-cbc', key, iv);
  return Buffer.concat([d.update(ciphertext), d.final()]);
}

export function createTcpPacket(plainHex: string, cmdPrefix: string, key: Buffer, iv: Buffer): Buffer {
  const encHex = encryptAes(Buffer.from(plainHex, 'hex'), key, iv).toString('hex');
  const lenBytes = encHex.length / 2;
  let hexLen = lenBytes.toString(16);
  if (hexLen.length % 2 !== 0) hexLen = '0' + hexLen;
  const padZeroCount = Math.max(0, 12 - cmdPrefix.length - hexLen.length);
  return Buffer.from(cmdPrefix + '0'.repeat(padZeroCount) + hexLen + encHex, 'hex');
}

export function generateHmacSignature(payloadStr: string): string {
  return crypto.createHmac('sha256', HEX_KEY).update(payloadStr).digest('hex');
}

// ==================== GARENA HTTP APIS ====================

export interface VersionConfigResult {
  latest_release_version: string;
  remote_version: string;
  server_url: string;
  gop_1: string;
  app_version: string;
}

export async function fetchVersionConfig(region = 'BD'): Promise<VersionConfigResult | null> {
  const appVersion = '1.132.9';
  const reg = region.toUpperCase();
  const lang = REGION_LANG[reg] || 'en';
  const url =
    `https://version.ggwhitehawk.com/live/ver.php?version=${appVersion}` +
    `&lang=${lang}&device=android&channel=android&appstore=googleplay` +
    `&region=${reg}&whitelist_version=1.3.0&whitelist_sp_version=1.0.0`;
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(12000) });
    if (!r.ok) return null;
    const j = await r.json() as Record<string, string>;
    if (!j.server_url) return null;
    const gops = String(j.gop_url || '').split(';').map(s => s.trim()).filter(Boolean);
    return {
      latest_release_version: j.latest_release_version || 'OB55',
      remote_version: j.remote_version || appVersion,
      server_url: j.server_url,
      gop_1: gops[0] || 'https://ffmconnect.ppmainecoonghj.com',
      app_version: appVersion
    };
  } catch {
    return null;
  }
}

export interface LoginDeviceInfo {
  unique_device_id: string;
  gop_device_id?: string;
  fingerprint_hex?: string;
  sensor_id?: string;
  brand: string;
  model: string;
  gpu_renderer: string;
  system_software: string;
  gl_version?: string;
  screen_width: number;
  screen_height: number;
  screen_dpi: string;
  memory: number;
  processor_details: string;
  client_ip: string;
}

function buildMsdkUserAgent(appVersion: string, device?: LoginDeviceInfo): string {
  const model = device?.model || 'SM-E135F';
  const androidVer = device?.system_software?.match(/Android OS (\d+)/)?.[1] || '14';
  return `GarenaMSDK/4.0.44(${model} ;Android ${androidVer};en;GB;app ${appVersion} 2019118525;)`;
}

export async function registerGuestAccount(password: string, gopUrl: string, appVersion: string, device?: LoginDeviceInfo): Promise<string | null> {
  const payload = JSON.stringify({ app_id: 100067, client_type: 2, password, source: 2 });
  const sig = generateHmacSignature(payload);
  try {
    const resp = await fetch(`${gopUrl.replace(/\/$/, '')}/api/v2/oauth/guest:register`, {
      method: 'POST',
      headers: {
        'User-Agent': buildMsdkUserAgent(appVersion, device),
        'Authorization': `Signature ${sig}`,
        'Accept': 'application/json',
        'Content-Type': 'application/json; charset=utf-8'
      },
      body: payload,
      signal: AbortSignal.timeout(15000)
    });
    const data = await resp.json() as { code?: number; data?: { uid?: number | string } };
    if (data?.code === 0 && data.data?.uid) {
      return String(data.data.uid);
    }
    return null;
  } catch {
    return null;
  }
}

export async function grantGuestToken(uid: string, password: string, gopUrl: string, appVersion: string, device?: LoginDeviceInfo): Promise<{ open_id: string; access_token: string; platform: number } | null> {
  const payload = JSON.stringify({
    client_id: 100067,
    client_secret: HEX_KEY,
    client_type: 2,
    device_id: device?.gop_device_id || `02-${crypto.randomUUID()}`,
    password,
    response_type: 'token',
    uid: Number(uid)
  });
  const sig = generateHmacSignature(payload);
  try {
    const resp = await fetch(`${gopUrl.replace(/\/$/, '')}/api/v2/oauth/guest/token:grant`, {
      method: 'POST',
      headers: {
        'User-Agent': buildMsdkUserAgent(appVersion, device),
        'Authorization': `Signature ${sig}`,
        'Accept': 'application/json',
        'Content-Type': 'application/json; charset=utf-8'
      },
      body: payload,
      signal: AbortSignal.timeout(15000)
    });
    const data = await resp.json() as { code?: number; data?: { open_id: string; access_token: string; platform?: number } };
    if (data?.code === 0 && data.data?.open_id && data.data?.access_token) {
      return {
        open_id: data.data.open_id,
        access_token: data.data.access_token,
        platform: data.data.platform ?? 4
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function getAccessToken(uid: string, password: string, device?: LoginDeviceInfo): Promise<{ open_id: string; access_token: string; platform: number } | null> {
  const androidVer = device?.system_software?.match(/Android OS (\d+)/)?.[1] || '12';
  const model = device?.model || 'SM-G998B';
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const resp = await fetch('https://100067.connect.garena.com/oauth/guest/token/grant', {
        method: 'POST',
        headers: {
          'Host': '100067.connect.garena.com',
          'User-Agent': `Dalvik/2.1.0 (Linux; U; Android ${androidVer}; ${model})`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams({
          uid: String(uid),
          password,
          response_type: 'token',
          client_type: '2',
          client_secret: HEX_KEY,
          client_id: '100067'
        }),
        signal: AbortSignal.timeout(12000)
      });
      if (resp.ok) {
        const j = await resp.json() as { open_id?: string; access_token?: string; platform?: number };
        if (j.open_id && j.access_token) {
          return { open_id: j.open_id, access_token: j.access_token, platform: j.platform ?? 4 };
        }
      }
    } catch {
      // retry
    }
    await new Promise(r => setTimeout(r, 600));
  }
  return null;
}

export async function inspectToken(token: string): Promise<{ open_id: string; platform: number } | null> {
  try {
    const resp = await fetch(`https://100067.connect.garena.com/oauth/token/inspect?token=${encodeURIComponent(token)}`, {
      headers: { 'User-Agent': 'GarenaMSDK/4.0.19P4(G011A ;Android 9;en;US;)' },
      signal: AbortSignal.timeout(10000)
    });
    if (!resp.ok) return null;
    const j = await resp.json() as { error?: string; open_id?: string; platform?: number };
    if (j.error || !j.open_id) return null;
    return { open_id: j.open_id, platform: j.platform ?? 4 };
  } catch {
    return null;
  }
}

export function buildLoginPayloads(
  accessToken: string,
  openId: string,
  platform: number,
  version: string,
  langCode = 'en',
  device?: string | LoginDeviceInfo,
  region = 'BD'
): { majorPayload: Buffer; loginPayload: Buffer } {
  const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 19);
  const dev: Partial<LoginDeviceInfo> = typeof device === 'string' ? { unique_device_id: device } : (device || {});
  const reg = (region || 'BD').toUpperCase();
  const brandModel = dev.brand && dev.model ? `${dev.brand.toLowerCase()} ${dev.model}` : 'samsung SM-E135F';
  const majorFields: ProtoMap = {
    3: nowStr,
    4: 'free fire',
    5: 1,
    7: version,
    8: dev.system_software || 'Android OS 14 / API-34 (UP1A.231005.007/E135FXXSEEZE2)',
    9: 'Handheld',
    11: 'CarrierDataNetwork',
    12: 1672,
    13: 750,
    14: '338',
    15: dev.processor_details || 'ARMv7 VFPv3 NEON | 2002 | 8',
    16: dev.memory || 3702,
    17: dev.gpu_renderer || 'Mali-G52',
    18: dev.gl_version || 'OpenGL ES 3.2 v1.r38p1-01bet0-mbs2v41_0.6d20ec041e51b2f2d25dfc265586ebe8',
    19: dev.unique_device_id || `Google|${crypto.randomUUID()}`,
    20: dev.client_ip || '104.28.197.151',
    21: langCode,
    22: openId,
    23: String(platform),
    24: 'Handheld',
    25: brandModel,
    26: reg,
    29: accessToken,
    30: 1,
    42: 'Cellular',
    57: '7428b253defc164018c604a1ebbfebdf',
    60: 52037,
    61: 5355,
    62: 3723,
    63: 3,
    64: 5483,
    65: 52037,
    66: 5483,
    67: 52037,
    73: 2,
    74: '/data/app/~~yACsV8QOk9OexgajWQP30A==/com.dts.freefireth-Bi_wPVrrhYM2nYncc29q7Q==/lib/arm',
    76: 1,
    77: 'b8e0cd5e295eee42f5860d3c86e483dd|/data/app/~~yACsV8QOk9OexgajWQP30A==/com.dts.freefireth-Bi_wPVrrhYM2nYncc29q7Q==/base.apk',
    78: 3,
    79: 1,
    81: '32',
    83: '2019121229',
    86: 'OpenGLES2',
    87: 8191,
    88: Number(platform),
    92: 16091,
    93: 'android',
    94: 'KqsHT3Yeqo3RLRl8efNiL3aL/1SHwlSrtK0DwNAqdkNBQz70TeVy+icaIwuR3UK4b65Uf3IG5xBFEv0uu+jQZI+rOYCmNCsXjJT4QcZaYgoaaUGG',
    95: 111107,
    96: '{"cur_rate":null,"support_etc2":false}',
    97: 1,
    98: 1,
    99: String(platform),
    100: String(platform),
    102: dev.sensor_id || '4503454457550c0766',
    104: 53792,
    105: 1,
    106: 'https://dl-bs.ggpolarbear.com/live/ABHotUpdates/|https://core-bs.ggpolarbear.com/live/ABHotUpdates/|6b2078db9d22dd98f8e9386a39af8462',
    107: dev.fingerprint_hex || 'c8e41b7a93f02d56e1a94c7b8203f5d1'
  };
  const loginFields: ProtoMap = {
    ...majorFields,
    90: reg === 'BD' ? 'Dhaka' : reg === 'IND' ? 'Mumbai' : 'Singapore',
    91: 'D',
    99: '0',
    103: 1
  };
  return {
    majorPayload: encryptAes(createProto(majorFields, false)),
    loginPayload: encryptAes(createProto(loginFields, false))
  };
}

export interface MajorRegisterResult {
  account_id?: string;
  alt_nick?: string;
  account_exists?: boolean;
  error?: string;
}

function clampGarenaNick(raw: string, maxChars = 12, maxBytes = 14): string {
  const cleaned = raw.replace(/[\x00-\x1f\x7f\s]/g, '');
  let out = '';
  for (const ch of [...cleaned]) {
    if ([...out].length >= maxChars) break;
    if (Buffer.byteLength(out + ch, 'utf8') > maxBytes) break;
    out += ch;
  }
  return out;
}

export async function majorRegister(
  releaseVersion: string,
  accessToken: string,
  openId: string,
  name: string,
  loginUrl: string,
  langCode = 'en'
): Promise<MajorRegisterResult | null> {
  const safeName = clampGarenaNick(name) || `Alim★vai_${crypto.randomBytes(2).toString('hex').toUpperCase().slice(0, 3)}`;
  const field14 = Buffer.from([...openId].map((ch, idx) => ch.charCodeAt(0) ^ KEYSTREAM[idx % 32]));
  const proto = createProto({
    1: safeName,
    2: accessToken,
    3: openId,
    5: 102000007,
    6: 4,
    7: 1,
    13: 1,
    14: field14,
    15: langCode,
    16: 2,
    20: '2.132.4',
    21: 1,
    22: GGRE_RAW
  });
  const payload = encryptAes(proto);
  const url = `${loginUrl.replace(/\/$/, '')}/MajorRegister`;
  try {
    const resp = await fetch(url, {
      method: 'POST',
      headers: {
        'Accept': '*/*',
        'Accept-Encoding': 'deflate, gzip',
        'Authorization': 'Bearer',
        'Content-Type': 'application/x-www-form-urlencoded',
        'ReleaseVersion': releaseVersion,
        'User-Agent': 'UnityPlayer/2018.4.12f1 (UnityWebRequest/1.0, libcurl/8.5.0-DEV)',
        'X-GA': 'v1 1',
        'X-GA-SV': String(Math.floor(Date.now() / 1000)),
        'X-Unity-Version': '2018.4.12f1'
      },
      body: new Uint8Array(payload),
      signal: AbortSignal.timeout(25000)
    });
    const content = Buffer.from(await resp.arrayBuffer());
    const textMsg = content.toString('utf8').replace(/[^\x20-\x7e]/g, '').trim();
    if (resp.status === 400 && textMsg.includes('BR_ACCOUNT_EXIST')) {
      return { account_exists: true, error: 'BR_ACCOUNT_EXIST' };
    }
    if (!resp.ok || !content.length) {
      return { error: textMsg || `HTTP ${resp.status}` };
    }

    for (const off of [0, 64, 48, 32, 80, 16, 8, 96, 128]) {
      if (off >= content.length) continue;
      const rf = extractRawFields(content.subarray(off));
      if (rf[3] !== undefined && !Buffer.isBuffer(rf[3])) {
        return { account_id: String(rf[3]) };
      }
      if (Buffer.isBuffer(rf[9]) && rf[9].length >= 3) {
        return { alt_nick: rf[9].toString('utf8'), error: 'NICKNAME_REJECTED' };
      }
    }
    if (content.length % 16 === 0) {
      try {
        const pt = decryptAes(content);
        const rf = extractRawFields(pt);
        if (rf[3] !== undefined && !Buffer.isBuffer(rf[3])) {
          return { account_id: String(rf[3]) };
        }
        if (Buffer.isBuffer(rf[9]) && rf[9].length >= 3) {
          return { alt_nick: rf[9].toString('utf8'), error: 'NICKNAME_REJECTED' };
        }
      } catch {
        // ignore
      }
    }
    return { error: textMsg || `Undecoded MajorRegister (${content.length}B)` };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

export interface MajorLoginResult {
  account_id: string;
  region: string;
  jwt_token: string;
  server_url: string;
  server_time: number;
  aes_ak: Buffer;
  iv_i: Buffer;
}

function findBestMajorLoginFields(buf: Buffer): Record<number, number | bigint | Buffer> | null {
  let best: Record<number, number | bigint | Buffer> | null = null;
  let bestScore = -1;

  const evalSlice = (slice: Buffer) => {
    const rf = extractRawFields(slice);
    const jwtVal = rf[8];
    if (!Buffer.isBuffer(jwtVal) || jwtVal.length < 50) return false;
    const jwtHead = jwtVal.subarray(0, 3).toString('ascii');
    if (jwtHead !== 'eyJ') return false;

    const hasUrl = Buffer.isBuffer(rf[10]) && rf[10].toString('utf8').includes('http');
    const score = Object.keys(rf).length + 100 + (hasUrl ? 50 : 0);
    if (score > bestScore) {
      best = rf;
      bestScore = score;
    }
    return hasUrl;
  };

  for (const off of [64, 0, 48, 32, 80, 16, 128, 8, 96, 60, 56, 40, 24, 20, 12, 4]) {
    if (off >= buf.length) continue;
    if (evalSlice(buf.subarray(off))) return best;
  }

  if (!best) {
    const eyjIdx = buf.indexOf('eyJ');
    if (eyjIdx > 0) {
      const minStart = Math.max(0, eyjIdx - 96);
      for (let off = minStart; off < eyjIdx; off++) {
        if (evalSlice(buf.subarray(off))) return best;
      }
    }
  }

  return best;
}

export async function majorLogin(payload: Buffer, loginUrl: string, releaseVersion: string): Promise<{ result?: MajorLoginResult; needRegion?: string; error?: string; banned?: boolean }> {
  const url = `${loginUrl.replace(/\/$/, '')}/MajorLogin`;
  try {
    const resp = await fetch(url, {
      method: 'POST',
      headers: {
        'Accept': '*/*',
        'Authorization': 'Bearer ',
        'Content-Type': 'application/x-www-form-urlencoded',
        'ReleaseVersion': releaseVersion,
        'User-Agent': 'UnityPlayer/2018.4.12f1 (UnityWebRequest/1.0, libcurl/8.5.0-DEV)',
        'X-GA': 'v1 1',
        'X-GA-SV': String(Math.floor(Date.now() / 1000)),
        'X-Unity-Version': '2018.4.12f1'
      },
      body: new Uint8Array(payload),
      signal: AbortSignal.timeout(20000)
    });
    const buf = Buffer.from(await resp.arrayBuffer());
    const cleanText = buf.toString('utf8').replace(/[^\x20-\x7e]/g, '').slice(0, 180);
    const upperText = cleanText.toUpperCase();
    const isBanned = upperText.includes('BANNED') || upperText.includes('SUSPENDED') || upperText.includes('BR_LOGIN_BANNED');
    if (isBanned) {
      return { error: cleanText || `HTTP ${resp.status}: BANNED`, banned: true };
    }
    if (!resp.ok) {
      return { error: `HTTP ${resp.status}: ${cleanText}` };
    }
    if (buf.length < 100) {
      return { error: `Short response (${buf.length}B): ${cleanText || buf.toString('hex')}` };
    }

    let best = findBestMajorLoginFields(buf);
    if (!best && buf.length % 16 === 0) {
      try {
        best = findBestMajorLoginFields(decryptAes(buf));
      } catch {
        // ignore
      }
    }
    if (!best || !Buffer.isBuffer(best[8])) {
      return { error: 'Could not decode JWT from MajorLogin' };
    }
    const jwt = best[8].toString('utf8');
    if (!Buffer.isBuffer(best[10])) {
      return { needRegion: jwt };
    }
    const serverUrl = best[10].toString('utf8');
    const accountId = best[1] !== undefined ? String(best[1]) : '';
    const region = Buffer.isBuffer(best[2]) ? best[2].toString('utf8') : 'BD';
    const serverTime = Number(best[21] || Math.floor(Date.now() / 1000));

    let aesAk: Buffer | null = null;
    let ivI: Buffer | null = null;
    for (const [kf, vf] of [[22, 23], [24, 25], [6, 7]]) {
      const k = best[kf];
      const v = best[vf];
      if (Buffer.isBuffer(k) && k.length === 16 && Buffer.isBuffer(v) && v.length === 16) {
        aesAk = Buffer.from(k);
        ivI = Buffer.from(v);
        break;
      }
    }
    if (!aesAk || !ivI) {
      return { error: 'Missing AES key/IV in MajorLogin' };
    }
    return {
      result: {
        account_id: accountId,
        region,
        jwt_token: jwt,
        server_url: serverUrl,
        server_time: serverTime,
        aes_ak: aesAk,
        iv_i: ivI
      }
    };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

export async function chooseRegion(region: string, jwtToken: string, loginUrl: string, releaseVersion: string): Promise<boolean> {
  const url = `${loginUrl.replace(/\/$/, '')}/ChooseRegion`;
  const payload = encryptAes(createProto({ 1: region.toUpperCase() }));
  try {
    const resp = await fetch(url, {
      method: 'POST',
      headers: {
        'Accept-Encoding': 'gzip',
        'Authorization': `Bearer ${jwtToken}`,
        'Connection': 'Keep-Alive',
        'Content-Type': 'application/x-www-form-urlencoded',
        'ReleaseVersion': releaseVersion,
        'User-Agent': 'UnityPlayer/2018.4.12f1 (UnityWebRequest/1.0, libcurl/8.5.0-DEV)',
        'X-GA': 'v1 1',
        'X-GA-SV': String(Math.floor(Date.now() / 1000)),
        'X-Unity-Version': '2018.4.12f1'
      },
      body: new Uint8Array(payload),
      signal: AbortSignal.timeout(12000)
    });
    return resp.status === 200;
  } catch {
    return false;
  }
}

export interface LoginDataResult {
  nickname: string;
  level: number;
  exp: number;
  likes: number;
  functional_addrs: string;
  informational_addrs: string;
  region: string;
}

export async function getLoginData(loginPayload: Buffer, jwtToken: string, serverUrl: string, releaseVersion: string): Promise<LoginDataResult | null> {
  const url = `${serverUrl.replace(/\/$/, '')}/GetLoginData`;
  try {
    const resp = await fetch(url, {
      method: 'POST',
      headers: {
        'Accept': '*/*',
        'Authorization': `Bearer ${jwtToken}`,
        'Content-Type': 'application/x-www-form-urlencoded',
        'ReleaseVersion': releaseVersion,
        'User-Agent': 'UnityPlayer/2018.4.12f1',
        'X-GA': 'v1 1',
        'X-GA-SV': String(Math.floor(Date.now() / 1000)),
        'X-Unity-Version': '2018.4.12f1'
      },
      body: new Uint8Array(loginPayload),
      signal: AbortSignal.timeout(12000)
    });
    if (!resp.ok) return null;
    const buf = Buffer.from(await resp.arrayBuffer());
    for (const off of [0, 64, 48, 32, 80, 16, 128, 8, 96]) {
      if (off >= buf.length) continue;
      const rf = extractRawFields(buf.subarray(off));
      if (Object.keys(rf).length >= 3 && (rf[14] || rf[4])) {
        const strField = (k: number, def = '') => Buffer.isBuffer(rf[k]) ? rf[k].toString('utf8') : def;
        return {
          nickname: strField(4, 'Player'),
          region: strField(3, 'BD') || 'BD',
          level: Number(rf[6] || 1),
          exp: Number(rf[7] || 0),
          likes: Number(rf[8] || 0),
          functional_addrs: strField(14, ''),
          informational_addrs: strField(32, '')
        };
      }
    }
    return null;
  } catch {
    return null;
  }
}

export async function getPlayerPersonalShow(targetUid: string | number, jwtToken: string, serverUrl: string, releaseVersion: string): Promise<{ nickname?: string; level?: number; exp?: number; likes?: number; clan_id?: string; clan_name?: string; clan_level?: number; clan_members?: number } | null> {
  const cleanSrv = serverUrl.replace(/\/$/, '');
  const host = cleanSrv.replace(/^https?:\/\//, '').split('/')[0];
  const payload = encryptAes(createProto({ 1: BigInt(targetUid) }));
  try {
    const resp = await fetch(`${cleanSrv}/GetPlayerPersonalShow`, {
      method: 'POST',
      headers: {
        'authorization': `Bearer ${jwtToken}`,
        'host': host,
        'x-ga': 'v1 1',
        'content-type': 'application/x-www-form-urlencoded',
        'releaseversion': releaseVersion,
        'user-agent': 'UnityPlayer/2022.3.47f1',
        'accept': '*/*',
        'x-unity-version': '2022.3.47f1'
      },
      body: new Uint8Array(payload),
      signal: AbortSignal.timeout(10000)
    });
    if (!resp.ok) return null;
    const buf = Buffer.from(await resp.arrayBuffer());
    const top = extractRawFields(buf);
    const profileBuf = Buffer.isBuffer(top[1]) ? top[1] : null;
    if (!profileBuf) return null;
    const pd = extractRawFields(profileBuf);
    const clanBuf = Buffer.isBuffer(top[6]) ? top[6] : null;
    const cd = clanBuf ? extractRawFields(clanBuf) : null;
    return {
      nickname: Buffer.isBuffer(pd[3]) ? pd[3].toString('utf8') : undefined,
      level: pd[6] !== undefined ? Number(pd[6]) : undefined,
      exp: pd[7] !== undefined ? Number(pd[7]) : undefined,
      likes: pd[21] !== undefined ? Number(pd[21]) : undefined,
      clan_id: cd && cd[1] !== undefined ? String(cd[1]) : undefined,
      clan_name: cd && Buffer.isBuffer(cd[2]) ? cd[2].toString('utf8') : undefined,
      clan_level: cd && cd[4] !== undefined ? Number(cd[4]) : undefined,
      clan_members: cd && cd[6] !== undefined ? Number(cd[6]) : undefined
    };
  } catch {
    return null;
  }
}

export function getRegionFromJwt(jwtToken: string): string {
  try {
    const p = jwtToken.split('.')[1];
    const d = JSON.parse(Buffer.from(p, 'base64url').toString('utf8')) as { lock_region?: string; noti_region?: string };
    return (d.lock_region || d.noti_region || 'BD').toUpperCase();
  } catch {
    return 'BD';
  }
}

export function getRegionClientUrl(region: string): string {
  const r = region.toUpperCase();
  if (r === 'IND') return 'https://client.ind.freefiremobile.com';
  if (r === 'BR' || r === 'US' || r === 'NA') return 'https://client.us.freefiremobile.com';
  return 'https://clientbp.ppmainecoonghj.com';
}

export async function requestJoinClan(jwtToken: string, clanId: string, serverUrl?: string, releaseVersion = 'OB55'): Promise<{ ok: boolean; status: number; message: string }> {
  const region = getRegionFromJwt(jwtToken);
  const baseUrl = (serverUrl || getRegionClientUrl(region)).replace(/\/$/, '');
  const host = baseUrl.replace(/^https?:\/\//, '').split('/')[0];
  const payload = encryptAes(createProto({ 1: BigInt(clanId) }));
  try {
    const resp = await fetch(`${baseUrl}/RequestJoinClan`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${jwtToken}`,
        'X-Unity-Version': '2018.4.11f1',
        'X-GA': 'v1 1',
        'ReleaseVersion': releaseVersion,
        'Content-Type': 'application/octet-stream',
        'Host': host,
        'Connection': 'Keep-Alive',
        'Accept-Encoding': 'gzip'
      },
      body: new Uint8Array(payload),
      signal: AbortSignal.timeout(15000)
    });
    const text = await resp.text();
    if (resp.status === 200) {
      return { ok: true, status: 200, message: 'Clan join request accepted (HTTP 200)' };
    }
    return { ok: false, status: resp.status, message: text.replace(/[^\x20-\x7e]/g, '').slice(0, 120) || `HTTP ${resp.status}` };
  } catch (e) {
    return { ok: false, status: 0, message: (e as Error).message };
  }
}

export async function confirmFriendRequest(targetUid: string | number, ownId: string | number, jwtToken: string, serverUrl: string, releaseVersion: string): Promise<boolean> {
  const cleanSrv = serverUrl.replace(/\/$/, '');
  const host = cleanSrv.replace(/^https?:\/\//, '').split('/')[0];
  const payload = encryptAes(createProto({ 1: BigInt(targetUid), 2: BigInt(ownId) }));
  try {
    const resp = await fetch(`${cleanSrv}/ConfirmFriendRequest`, {
      method: 'POST',
      headers: {
        'authorization': `Bearer ${jwtToken}`,
        'host': host,
        'x-ga': 'v1 1',
        'content-type': 'application/x-www-form-urlencoded',
        'accept-encoding': 'deflate, gzip',
        'releaseversion': releaseVersion,
        'user-agent': 'UnityPlayer/2022.3.47f1',
        'accept': '*/*',
        'x-unity-version': '2022.3.47f1'
      },
      body: new Uint8Array(payload),
      signal: AbortSignal.timeout(8000)
    });
    const buf = await resp.arrayBuffer();
    return resp.status === 200 && buf.byteLength > 0;
  } catch {
    return false;
  }
}

// ==================== TCP & TEAM PACKETS ====================

export function buildTcpStartupPacket(accountId: string | number, token: string, serverTime: number, key: Buffer, iv: Buffer, region = 'BD', typ: 'OnLine' | 'ChaT' = 'OnLine'): Buffer {
  const uidHex = BigInt(accountId).toString(16).padStart(16, '0');
  const tsHex = BigInt(Math.floor(serverTime)).toString(16).padStart(8, '0');
  const encHex = encryptAes(Buffer.from(token, 'utf8'), key, iv).toString('hex');
  const encLen = (encHex.length / 2).toString(16).padStart(8, '0');
  const reg = region.toUpperCase();
  if (typ === 'OnLine') {
    const pfx = reg === 'BD' ? '7219' : reg === 'IND' ? '7214' : '7215';
    return Buffer.from(`${pfx}${uidHex}${tsHex}00000000${encLen}${encHex}`, 'hex');
  }
  const pfx = reg === 'BD' ? '8119' : reg === 'IND' ? '8114' : '8115';
  return Buffer.from(`${pfx}${uidHex}${tsHex}${encLen}${encHex}`, 'hex');
}

export function getKeepAliveBytes(region = 'BD'): Buffer {
  const reg = region.toUpperCase();
  return Buffer.from(reg === 'ID' ? '0219' : reg === 'IND' ? '0214' : '0215', 'hex');
}

export function createTeamPacket(key: Buffer, iv: Buffer, gameVersion = '1.132.21', region = 'BD'): Buffer {
  const reg = (region || 'BD').toUpperCase();
  const proto = createProto({
    1: 1,
    2: {
      2: Buffer.from('01', 'hex'),
      3: 1,
      4: 3,
      5: 'en',
      8: { 1: 'IDC3', 2: 123, 3: reg },
      9: 1,
      10: Buffer.from('01090a0b1219202729', 'hex'),
      11: 2,
      13: 1,
      14: {
        1: '08FBA33B4BABE2790205390333330000009700050092005F72697EB2134DCBB2467625142201040e38e848dc0e748c3f6aa04d81000000ff1113090dcacfa16d',
        2: 478,
        3: '7e585d55',
        4: 'y[Z]',
        6: 12,
        7: '15686677735a7506101c',
        8: String(gameVersion),
        9: 3,
        10: 1,
        11: '03626253513637754174'
      },
      19: 329,
      21: Buffer.from('374f521955', 'hex'),
      24: { 1: 21 },
      27: 'a_6534489873065906362'
    }
  }, false);
  return createTcpPacket(proto.toString('hex'), '0515', key, iv);
}

export function teamFreshPacket(accountId: string | number, key: Buffer, iv: Buffer): Buffer {
  const proto = createProto({ 1: 72, 2: { 1: BigInt(accountId) } }, false);
  return createTcpPacket(proto.toString('hex'), '0515', key, iv);
}

export function invitePlayerPacket(targetUid: string | number, key: Buffer, iv: Buffer, region = 'BD'): Buffer {
  const reg = (region || 'BD').toUpperCase();
  const proto = createProto({ 1: 2, 2: { 1: BigInt(targetUid), 2: reg, 4: 1 } }, false);
  return createTcpPacket(proto.toString('hex'), '0515', key, iv);
}

export function acceptTeamInvitePacket(targetUid: string | number, groupId: string, key: Buffer, iv: Buffer, gameVersion = '1.132.21', region = 'BD'): Buffer {
  const reg = (region || 'BD').toUpperCase();
  const proto = createProto({
    1: 4,
    2: {
      1: BigInt(targetUid),
      3: BigInt(targetUid),
      4: Buffer.from('0107090a0b120f19202729', 'hex'),
      8: 1,
      9: {
        1: '08FBA33B0522052002041B0222220007000C00010004000547E265AE1080779546762514110104076fa2e8770e748c3f6a68ed75000000ff08080500cacfa16d',
        2: 235,
        3: { 14: 80, 11: 86 },
        4: '{Y\\R',
        6: 13,
        7: { 2: 4 },
        8: gameVersion,
        9: 2,
        10: 1,
        11: '0362625351'
      },
      10: String(groupId),
      11: { 1: 'IDC3', 2: 107, 3: reg },
      13: 'en',
      16: '374f5219',
      20: { 1: 21 },
      23: 'a_6534489873065906362',
      24: 'https://dl-sg-production.freefiremobile.com/',
      27: { 1: 2, 2: 4 }
    }
  }, false);
  return createTcpPacket(proto.toString('hex'), '0515', key, iv);
}

export function readyForGamePacket(uid: string | number, key: Buffer, iv: Buffer): Buffer {
  const proto = createProto({ 1: 15, 2: { 1: BigInt(uid), 2: 1 } }, false);
  return createTcpPacket(proto.toString('hex'), '0519', key, iv);
}

export function startMatchTeamPacket(accountId: string | number, key: Buffer, iv: Buffer, region = 'BD', modeCode = 410): Buffer {
  const reg = (region || 'BD').toUpperCase();
  const proto = createProto({ 1: 9, 2: { 1: BigInt(accountId), 7: { 1: 'IDC3', 2: modeCode, 3: reg } } }, false);
  return createTcpPacket(proto.toString('hex'), '0515', key, iv);
}

export function buildPatchedStartMatchProto(region = 'BD', clientVersion = '1.132.21', mode: 'BR' | 'BR_RANK' = 'BR'): Buffer {
  const reg = (region || 'BD').toUpperCase();
  const ver = (clientVersion || '1.132.21').trim();
  const mainSlice = START_MATCH_BASE_PACKET.subarray(5);
  const f12Slice = START_MATCH_BASE_PACKET.subarray(64);

  const f1AndMode = Buffer.concat([
    Buffer.from([0x0a, 0x01, 0x01]), // fn=1
    Buffer.from([0x10]),
    encodeVarint(mode === 'BR_RANK' ? 1 : 1) // fn=2: BR base match mode
  ]);
  const idc1Field = createProto({ 7: { 1: 'IDC1', 2: mode === 'BR_RANK' ? 170 : 170, 3: reg } }, false);
  const idc2Field = createProto({ 7: { 1: 'IDC2', 2: mode === 'BR_RANK' ? 49 : 49, 3: reg } }, false);
  const midMeta = mainSlice.subarray(42, 56); // fn=8, fn=9, fn=11

  // Patch client_version.remote_version (offset 533..543 in f12Slice) and rebuild clean f12 length
  const verBuf = Buffer.from(ver, 'utf8');
  const verField = Buffer.concat([Buffer.from([0x42]), encodeVarint(verBuf.length), verBuf]);
  const f12Body = Buffer.concat([
    f12Slice.subarray(0, 533),
    verField,
    f12Slice.subarray(543, 1167)
  ]);
  const f12Chunk = Buffer.concat([Buffer.from([0x62]), encodeVarint(f12Body.length), f12Body]);
  const trailingFields = f12Slice.subarray(1167); // repeated fn=20 entries

  const mainBody = Buffer.concat([f1AndMode, idc1Field, idc2Field, midMeta, f12Chunk, trailingFields]);
  return Buffer.concat([Buffer.from([0x08, 0x01, 0x12]), encodeVarint(mainBody.length), mainBody]);
}

export function startBattleRoyalePacket(
  region: string,
  key: Buffer,
  iv: Buffer,
  clientVersion = '1.132.21',
  mode: 'BR' | 'BR_RANK' = 'BR'
): Buffer {
  const patched = buildPatchedStartMatchProto(region, clientVersion, mode);
  const enc = encryptAes(patched, key, iv).toString('hex');
  const plen = enc.length / 2;
  let hexlen = plen.toString(16);
  if (hexlen.length < 2) hexlen = '0' + hexlen;
  const reg = (region || 'BD').toUpperCase();
  const pfx = reg === 'IND' ? '031400' : '031500';
  return Buffer.from(pfx + '0'.repeat(Math.max(0, 6 - hexlen.length)) + hexlen + enc, 'hex');
}

// ==================== UDP / TEA-CBC / MOVEMENT ====================

function teaEnc(v0: number, v1: number, k0: number, k1: number, k2: number, k3: number): [number, number] {
  let s = 0;
  let a = v0 >>> 0;
  let b = v1 >>> 0;
  for (let i = 0; i < ROUNDS; i++) {
    s = (s + DELTA) >>> 0;
    const t1 = ((((b << 4) >>> 0) + k0) >>> 0) ^ ((b + s) >>> 0) ^ (((b >>> 5) + k1) >>> 0);
    a = (a + t1) >>> 0;
    const t2 = ((((a << 4) >>> 0) + k2) >>> 0) ^ ((a + s) >>> 0) ^ (((a >>> 5) + k3) >>> 0);
    b = (b + t2) >>> 0;
  }
  return [a >>> 0, b >>> 0];
}

function teaDec(v0: number, v1: number, k0: number, k1: number, k2: number, k3: number): [number, number] {
  let s = (DELTA * ROUNDS) >>> 0;
  let a = v0 >>> 0;
  let b = v1 >>> 0;
  for (let i = 0; i < ROUNDS; i++) {
    const t2 = ((((a << 4) >>> 0) + k2) >>> 0) ^ ((a + s) >>> 0) ^ (((a >>> 5) + k3) >>> 0);
    b = (b - t2) >>> 0;
    const t1 = ((((b << 4) >>> 0) + k0) >>> 0) ^ ((b + s) >>> 0) ^ (((b >>> 5) + k1) >>> 0);
    a = (a - t1) >>> 0;
    s = (s - DELTA) >>> 0;
  }
  return [a >>> 0, b >>> 0];
}

export function teaCbcEncrypt(padded: Buffer, keyBytes: Buffer): Buffer {
  const k0 = keyBytes.readUInt32LE(0);
  const k1 = keyBytes.readUInt32LE(4);
  const k2 = keyBytes.readUInt32LE(8);
  const k3 = keyBytes.readUInt32LE(12);
  const out = Buffer.alloc(padded.length);
  const pc = Buffer.alloc(8);
  const pi = Buffer.alloc(8);
  const x = Buffer.alloc(8);
  const enc = Buffer.alloc(8);
  for (let i = 0; i < padded.length; i += 8) {
    for (let j = 0; j < 8; j++) x[j] = padded[i + j] ^ pc[j];
    const [e0, e1] = teaEnc(x.readUInt32LE(0), x.readUInt32LE(4), k0, k1, k2, k3);
    enc.writeUInt32LE(e0, 0);
    enc.writeUInt32LE(e1, 4);
    for (let j = 0; j < 8; j++) out[i + j] = enc[j] ^ pi[j];
    out.copy(pc, 0, i, i + 8);
    x.copy(pi, 0, 0, 8);
  }
  return out;
}

export function teaCbcDecrypt(body: Buffer, keyBytes: Buffer): Buffer {
  const k0 = keyBytes.readUInt32LE(0);
  const k1 = keyBytes.readUInt32LE(4);
  const k2 = keyBytes.readUInt32LE(8);
  const k3 = keyBytes.readUInt32LE(12);
  const out = Buffer.alloc(body.length);
  const pi = Buffer.alloc(8);
  const pc = Buffer.alloc(8);
  const x = Buffer.alloc(8);
  const dec = Buffer.alloc(8);
  for (let i = 0; i < body.length; i += 8) {
    for (let j = 0; j < 8; j++) x[j] = body[i + j] ^ pi[j];
    const [d0, d1] = teaDec(x.readUInt32LE(0), x.readUInt32LE(4), k0, k1, k2, k3);
    dec.writeUInt32LE(d0, 0);
    dec.writeUInt32LE(d1, 4);
    for (let j = 0; j < 8; j++) out[i + j] = dec[j] ^ pc[j];
    body.copy(pc, 0, i, i + 8);
    dec.copy(pi, 0, 0, 8);
  }
  return out;
}

function buildPadded(content: Buffer): Buffer {
  const padLen = (8 - ((content.length + 10) % 8)) % 8;
  return Buffer.concat([Buffer.from([padLen, 0, 0]), Buffer.alloc(padLen), content, Buffer.alloc(7)]);
}

function oicqUnpad(padded: Buffer): Buffer | null {
  if (!padded || padded.length < 8) return null;
  for (let i = 0; i < 7; i++) {
    if (padded[padded.length - 1 - i] !== 0) return null;
  }
  const padLen = padded[0] & 0x07;
  const s = 3 + padLen;
  const e = padded.length - 7;
  return s < e ? padded.subarray(s, e) : Buffer.alloc(0);
}

export function layoutsFromMask(mask: string): { ru: number[]; nr: number[] } {
  const ru = [...String(mask).trim()].map(c => Number(c));
  const nr = ru.filter(c => c !== 2);
  return { ru, nr };
}

function encodeUdpHeader(layout: number[], so: number, cmd: number, oid: number, flags: number, length: number, k: number, v80: number): Buffer {
  const out: number[] = [];
  const map: Record<number, number> = { 0: so, 1: cmd, 2: oid, 3: flags, 4: length };
  for (const code of layout) {
    const val = map[code] ?? 0;
    if (FIELD_SIZES[code] === 1) {
      out.push((val & 0xff) ^ k);
    } else {
      const v = ((val & 0xffff) ^ v80) & 0xffff;
      out.push(v & 0xff, (v >> 8) & 0xff);
    }
  }
  return Buffer.from(out);
}

export function buildUdpPacket(msgKey: number, layout: number[], so: number, cmd: number, oid: number, flags: number, content: Buffer, keyBytes: Buffer, encrypted = true): Buffer {
  const k = keyBytes[0];
  const v80 = ((k << 8) | k) & 0xffff;
  const body = encrypted ? teaCbcEncrypt(buildPadded(content), keyBytes) : content;
  const hdr = Buffer.concat([Buffer.from([msgKey, 0]), encodeUdpHeader(layout, so, cmd, oid, flags, body.length, k, v80)]);
  const pkt = Buffer.concat([hdr, body]);
  pkt[1] = crc7Sync(pkt.subarray(2)) & 0x7f;
  return pkt;
}

export function buildHelloPacket(text: string, keyBytes: Buffer, mask: string): Buffer {
  const data = Buffer.from(text, 'utf8');
  const content = Buffer.alloc(29);
  content[0] = 0x10;
  data.copy(content, 4, 0, Math.min(data.length, 25));
  const { ru } = layoutsFromMask(mask);
  return buildUdpPacket(0x63, ru, 1, 1, 0, 1, content, keyBytes, true);
}

function hasSsanZig(n: number): Buffer {
  return encodeVarint((n << 1) >>> 0);
}

export function buildMatchStartupPackets(params: {
  token: string;
  udpKeyHex: string;
  matchCode: string;
  accountId: string | number;
  blockVal: number;
  serverIp: string;
  region: string;
  clientVersion: string;
  accessToken?: string;
  modeId?: number;
  mapId?: number;
}): { processPkt: Buffer; loadingPkt: Buffer } {
  const tok = params.token.trim();
  const udpKey = Buffer.from(params.udpKeyHex, 'hex');
  const { ru } = layoutsFromMask(params.matchCode);
  const thunderJwt = Buffer.from(tok.slice(0, 660), 'utf8');
  const sharmaJwt = Buffer.from(tok.slice(660), 'utf8');
  const garena420 = Buffer.concat([hasSsanZig(thunderJwt.length), thunderJwt]);
  const reg = (params.region || 'BD').toUpperCase();
  const csoverseaBlock = Buffer.from(
    'ca0163736f7665727365612e7374726f6e67686f6c642e66726565666972656d6f62696c652e636f6d' +
    '3b302e302e302e303b33342e3132362e37362e34353b33342e38372e3137372e31343b33342e38372e' +
    '3137302e3233303b33352e3138352e3138332e35370000000000000100000000000000000000000001' +
    '00000800000100000000000100a8a2d7bebd8d8bdf110200',
    'hex'
  );
  const regBuf = Buffer.from(reg, 'utf8');
  const verBuf = Buffer.from(params.clientVersion || '1.132.21', 'utf8');
  const verCodeBuf = Buffer.from('2019121229', 'utf8');
  const cleanIpBuf = Buffer.from((params.serverIp || '0.0.0.0').split(':')[0], 'utf8');
  const accTokBuf = Buffer.from((params.accessToken || '').trim(), 'utf8');

  const midParts: Buffer[] = [
    Buffer.from('0000000001000102030101', 'hex'),
    hasSsanZig(regBuf.length), regBuf,
    Buffer.from('0001030003000004', 'hex'),
    hasSsanZig(verBuf.length), verBuf,
    hasSsanZig(verCodeBuf.length), verCodeBuf,
    csoverseaBlock,
    hasSsanZig(cleanIpBuf.length), cleanIpBuf
  ];
  if (accTokBuf.length > 0) {
    midParts.push(hasSsanZig(accTokBuf.length), accTokBuf);
  }
  midParts.push(hasSsanZig(sharmaJwt.length), sharmaJwt);

  const tg = Buffer.concat([
    encodeVarint(BigInt(params.accountId)),
    encodeVarint(params.blockVal || 0),
    encodeVarint(1),
    encodeVarint(params.modeId ?? 1),
    encodeVarint(params.blockVal || 0),
    encodeVarint(params.mapId ?? 1),
    ...midParts
  ]);

  return {
    processPkt: buildUdpPacket(0x5e, ru, 2, 447, 0, 1, garena420, udpKey, true),
    loadingPkt: buildUdpPacket(0x5a, ru, 2, 448, 1, 1, tg, udpKey, true)
  };
}

export interface DecodedUdpFrame {
  kind: string;
  cmd: number;
  flags: number;
  sendOption: number;
  orderId?: number;
  content: Buffer;
}

export function decodeUdpPacket(data: Buffer, keyBytes: Buffer, mask: string): DecodedUdpFrame | null {
  if (data.length < 8) return null;
  const k = keyBytes[0];
  const v80 = ((k << 8) | k) & 0xffff;
  const crcOk = (data[1] & 0x7f) === crc7Sync(data.subarray(2));
  const { ru, nr } = layoutsFromMask(mask);
  const candidates: Array<DecodedUdpFrame & { score: number }> = [];

  for (const [kind, layout] of [['RUDP', ru], ['nonRUDP', nr]] as const) {
    let off = 2;
    const f: Record<string, number> = {};
    let valid = true;
    for (const code of layout) {
      const sz = FIELD_SIZES[code];
      if (off + sz > data.length) { valid = false; break; }
      f[FIELD_NAMES[code]] = sz === 1
        ? (data[off] ^ k)
        : (((data[off] | (data[off + 1] << 8)) ^ v80) & 0xffff);
      off += sz;
    }
    if (!valid || f.flags > 7 || f.sendOption > 7) continue;
    if (f.length !== data.length - off) continue;
    const body = data.subarray(off, off + f.length);
    let content: Buffer | null = null;
    if (f.flags & 1) {
      if (body.length < 8 || body.length % 8 !== 0) continue;
      content = oicqUnpad(teaCbcDecrypt(body, keyBytes));
      if (content === null) continue;
    } else {
      content = body;
    }
    candidates.push({
      kind,
      cmd: f.cmd,
      flags: f.flags,
      sendOption: f.sendOption,
      orderId: f.orderId,
      content,
      score: (crcOk ? 1 : 0) + 1
    });
  }
  if (!candidates.length) return null;
  candidates.sort((a, b) => b.score - a.score);
  return candidates[0];
}

export function replyForUdp(frame: DecodedUdpFrame, keyBytes: Buffer, mask: string): { type: string; reply: Buffer | null } {
  const { nr } = layoutsFromMask(mask);
  const name = MESSAGE_ID_TO_NAME[frame.cmd] || `UNKNOWN_${frame.cmd}`;
  if (name === 'UDP_HELLO') {
    return { type: 'HELLO', reply: buildUdpPacket(0x68, nr, 0, 2, 0, 1, Buffer.from([1, 0]), keyBytes, true) };
  }
  if (name === 'UDP_ACK') {
    return { type: 'ACK', reply: buildUdpPacket(0x68, nr, 0, 2, 0, 1, frame.content.length ? frame.content : Buffer.from([1, 0]), keyBytes, true) };
  }
  if (name === 'UDP_PING') {
    const ctr = frame.content.length >= 4 ? frame.content.subarray(0, 4) : frame.content;
    return { type: 'PING', reply: buildUdpPacket(0x6d, nr, 0, 3, 0, 0, Buffer.concat([ctr, Buffer.alloc(3)]), keyBytes, false) };
  }
  if (name === 'RUDP_JOIN_MATCH' || name === 'RUDP_JOIN_MATCH_FINISHED') {
    return { type: 'JOIN_MATCH', reply: buildUdpPacket(0x68, nr, 0, 2, 0, 1, Buffer.from([2, 0]), keyBytes, true) };
  }
  if (frame.kind === 'RUDP' && frame.orderId !== undefined && frame.orderId > 0) {
    const ackPayload = Buffer.alloc(4);
    ackPayload.writeUInt16LE(frame.orderId & 0xffff, 0);
    ackPayload.writeUInt16LE(0, 2);
    return { type: name, reply: buildUdpPacket(0x68, nr, 0, 2, 0, 1, ackPayload, keyBytes, true) };
  }
  return { type: name, reply: null };
}

export function buildMovementPacket2001(params: {
  keyBytes: Buffer;
  msgKey: number;
  playerState: number;
  x: number;
  y: number;
  z: number;
  tick: number;
  counter: number;
  moveState: number;
  accountUid: string | number;
  phase?: 'arena' | 'game';
}): Buffer {
  const tail = params.phase === 'game'
    ? Buffer.from([0, 0, 0, 0, 0, 0, 0, 0x93, 0xca, 0xd5, 0xf9, 0x0b, 0x8e, 0xfe, 0xfc, 0xf7, 0x0b, 0xf4, 0xe0, 0xfe, 0xf7, 0x03, 0, 0])
    : Buffer.from([0, 0, 0, 0, 0, 0, 0, 0xbd, 0xb6, 0xe1, 0xf3, 0x03, 0x00, 0xc4, 0xb6, 0xe1, 0xfb, 0x0b, 0, 0]);
  const body = Buffer.concat([
    encodeVarint(BigInt(params.accountUid)),
    encodeVarint(params.playerState),
    zigzagEncode(params.x),
    zigzagEncode(params.y),
    zigzagEncode(params.z),
    Buffer.from([0]),
    encodeVarint(params.moveState),
    tail,
    encodeVarint(params.tick),
    Buffer.from([0, 0, 0]),
    encodeVarint(params.counter)
  ]);
  const k = params.keyBytes[0];
  const v80 = ((k << 8) | k) & 0xffff;
  const h = Buffer.alloc(8);
  h[0] = params.msgKey;
  h[1] = 0;
  h[2] = 0 ^ k;
  h.writeUInt16LE((2001 ^ v80) & 0xffff, 3);
  h.writeUInt16LE((body.length ^ v80) & 0xffff, 5);
  h[7] = 0 ^ k;
  h[1] = crc7Sync(Buffer.concat([h.subarray(2), body]));
  return Buffer.concat([h, body]);
}

export function buildUdpKeepalivePing(keyBytes: Buffer, mask: string, index: number): Buffer {
  const { nr } = layoutsFromMask(mask);
  const pingKeys = [0x66, 0x6d, 0x69, 0x6c, 0x6b, 0x6e, 0x6f, 0x70];
  const pk = pingKeys[index % pingKeys.length];
  const counter = (Date.now() & 0xffffffff) >>> 0;
  const buf = Buffer.alloc(7);
  buf.writeUInt32LE(counter, 0);
  return buildUdpPacket(pk, nr, 0, 3, 0, 0, buf, keyBytes, false);
}

export function buildUdpAckPacket(keyBytes: Buffer, mask: string): Buffer {
  const { nr } = layoutsFromMask(mask);
  return buildUdpPacket(0x68, nr, 0, 2, 0, 1, Buffer.from([1, 0]), keyBytes, true);
}

export interface MatchFoundInfo {
  match_account_id?: string;
  block_val: number;
  server_ip_port: string;
  udp_key: string;
  token: string;
  match_code: string;
}

export function decodeMatchFound0300(rawPacket: Buffer): MatchFoundInfo | null {
  if (rawPacket.length < 300) return null;
  const payload = rawPacket.subarray(5);
  const top = extractRawFields(payload);
  const f5Buf = Buffer.isBuffer(top[5]) ? top[5] : null;
  if (!f5Buf) return null;
  const f5 = extractRawFields(f5Buf);

  const asStr = (v: number | bigint | Buffer | undefined): string => {
    if (v === undefined) return '';
    if (Buffer.isBuffer(v)) return v.toString('utf8');
    return String(v);
  };

  const server_ip_port = asStr(f5[2]).trim();
  let udp_key = '';
  if (Buffer.isBuffer(f5[3])) {
    const s = f5[3].toString('utf8').trim();
    udp_key = /^[0-9a-fA-F]{32}$/.test(s) ? s : f5[3].toString('hex');
  }
  const token = asStr(f5[4]).trim();
  const match_code = (asStr(f5[42]) || asStr(top[42])).trim();
  const block_val = f5[1] !== undefined && !Buffer.isBuffer(f5[1]) ? Number(f5[1]) : 0;
  const match_account_id = top[1] !== undefined && !Buffer.isBuffer(top[1]) ? String(top[1]) : undefined;

  if (!server_ip_port || !udp_key || !token || !match_code) return null;
  return { match_account_id, block_val, server_ip_port, udp_key, token, match_code };
}

export function decodeTeam0500(rawPacket: Buffer, ownIds: string[]): {
  teamCode?: string;
  groupId?: string;
  inviterUid?: string;
  joinedUids: string[];
} {
  if (rawPacket.length <= 10) return { joinedUids: [] };
  const joinedSet = new Set<string>();
  let teamCode: string | undefined;
  let groupId: string | undefined;
  let inviterUid: string | undefined;

  const isObj = (v: unknown): v is Record<number, unknown> => Boolean(v && typeof v === 'object' && !Buffer.isBuffer(v));

  const inspectDict = (obj: Record<number, unknown>) => {
    const f5 = isObj(obj[5]) ? obj[5] : (isObj(obj[4]) ? obj[4] : (isObj(obj[6]) ? obj[6] : obj));
    if (typeof f5[8] === 'string' && f5[8].length >= 20 && f5[8].length <= 40 && !/^\d+$/.test(f5[8])) {
      groupId = f5[8];
    }
    for (const tcKey of [11, 5, 1, 3]) {
      const cand = f5[tcKey];
      if (!teamCode && cand !== undefined && /^\d{7}$/.test(String(cand))) {
        teamCode = String(cand);
      }
    }
    for (const uidKey of [1, 2, 3, 4, 6, 7, 13, 15, 20]) {
      const cand = f5[uidKey];
      if (cand !== undefined && /^\d{6,15}$/.test(String(cand)) && String(cand).length !== 7) {
        const s = String(cand);
        joinedSet.add(s);
        if (!inviterUid && !ownIds.includes(s)) inviterUid = s;
      }
    }

    const walk = (node: Record<number, unknown>) => {
      for (const val of Object.values(node)) {
        if (isObj(val)) {
          walk(val);
          continue;
        }
        if (val === undefined || val === null) continue;
        const s = String(val);
        if (!teamCode && /^\d{7}$/.test(s)) teamCode = s;
        if (!groupId && typeof val === 'string' && val.length >= 20 && val.length <= 40 && !/^\d+$/.test(s)) {
          groupId = val;
        }
        if (/^\d{8,14}$/.test(s)) {
          joinedSet.add(s);
          if (!inviterUid && !ownIds.includes(s)) inviterUid = s;
        }
      }
    };
    walk(obj);
  };

  for (const off of [5, 4, 3, 6, 7, 8, 2, 0]) {
    if (off >= rawPacket.length - 2) continue;
    const dec = decodeProtoNested(rawPacket.subarray(off));
    if (Object.keys(dec).length > 0) {
      inspectDict(dec);
      if (groupId && inviterUid) break;
    }
  }

  return { teamCode, groupId, inviterUid, joinedUids: Array.from(joinedSet) };
}

export function decodeSocial0600(rawPacket: Buffer, ownIds: string[]): string | null {
  if (rawPacket.length <= 20) return null;
  const candidates: Array<Record<number, unknown>> = [];
  const plen = rawPacket[4];
  if (plen > 0 && 5 + plen <= rawPacket.length) {
    const d = decodeProtoNested(rawPacket.subarray(5, 5 + plen));
    if (Object.keys(d).length > 0) candidates.push(d);
  }
  for (const off of [5, 3, 6, 7, 4, 8, 2, 0]) {
    if (off >= rawPacket.length) continue;
    const d = decodeProtoNested(rawPacket.subarray(off));
    if (Object.keys(d).length > 0) candidates.push(d);
  }
  for (const dec of candidates) {
    const f5 = typeof dec[5] === 'object' && dec[5] !== null ? (dec[5] as Record<number, unknown>) : null;
    if (f5) {
      for (const fk of [1, 2, 3, 4, 6]) {
        const cand = f5[fk];
        if (cand !== undefined && /^\d{6,15}$/.test(String(cand)) && !ownIds.includes(String(cand))) {
          return String(cand);
        }
      }
    }
    for (const fk of [1, 2, 3]) {
      const cand = dec[fk];
      if (cand !== undefined && /^\d{6,15}$/.test(String(cand)) && !ownIds.includes(String(cand))) {
        return String(cand);
      }
    }
  }
  return null;
}

// ==================== ANTI-AFK FIRE, HTTP PING & MOVEMENT TRACKER ====================

export function buildAntiAfkFirePackets(accountId: string | number, udpKeyBytes: Buffer, matchCode: string): { firePkt: Buffer; stopPkt: Buffer } {
  const { nr } = layoutsFromMask(matchCode);
  let pid = 0;
  try {
    pid = Number(BigInt(accountId) & 0xffffffffn) >>> 0;
  } catch {
    pid = 0;
  }
  const ts = (Date.now() & 0xffffffff) >>> 0;
  const weapons = [101, 102, 103, 201, 202];
  const wid = weapons[Math.floor(Math.random() * weapons.length)];

  const fire = Buffer.alloc(11);
  fire.writeUInt32LE(pid, 0);
  fire.writeUInt32LE(ts, 4);
  fire.writeUInt16LE(wid, 8);
  fire.writeUInt8(1, 10);

  const stop = Buffer.alloc(11);
  stop.writeUInt32LE(pid, 0);
  stop.writeUInt32LE((ts + 200) >>> 0, 4);
  stop.writeUInt16LE(wid, 8);
  stop.writeUInt8(0, 10);

  return {
    firePkt: buildUdpPacket(0x68, nr, 0, 104, 0, 0, fire, udpKeyBytes, false),
    stopPkt: buildUdpPacket(0x68, nr, 0, 105, 0, 0, stop, udpKeyBytes, false)
  };
}

export async function sendHttpPing(accountId: string | number, jwtToken: string, releaseVersion: string, serverUrl?: string): Promise<boolean> {
  if (!serverUrl || !serverUrl.startsWith('http')) return false;
  try {
    let accBig = 0n;
    try { accBig = BigInt(accountId); } catch { accBig = 0n; }
    const nowMs = BigInt(Date.now());
    const payload = Buffer.alloc(16);
    payload.writeBigUInt64LE(BigInt.asUintN(64, accBig), 0);
    payload.writeBigUInt64LE(BigInt.asUintN(64, nowMs), 8);

    const cleanSrv = serverUrl.replace(/\/$/, '');
    const host = cleanSrv.replace(/^https?:\/\//, '').split('/')[0];
    const resp = await fetch(`${cleanSrv}/Ping`, {
      method: 'POST',
      headers: {
        'accept': '*/*',
        'accept-encoding': 'deflate, gzip',
        'authorization': `Bearer ${jwtToken}`,
        'content-type': 'application/x-www-form-urlencoded',
        'host': host,
        'releaseversion': releaseVersion || 'OB55',
        'user-agent': 'UnityPlayer/2022.3.47f1',
        'x-ga': 'v1 1',
        'x-ga-sv': String(Math.floor(Date.now() / 1000)),
        'x-unity-version': '2022.3.47f1'
      },
      body: new Uint8Array(payload),
      signal: AbortSignal.timeout(8000)
    });
    return resp.status === 200;
  } catch {
    return false;
  }
}

// Smooth human-like incremental movement tracker (grounded, zero teleporting / sign-flips)
export class MovementTracker {
  private static readonly PLAYER_STATE: Record<string, number> = {
    idle: 0, walk: 1, run: 2, sprint: 3, jump: 4, crouch: 5, prone: 6
  };
  private tick = 0;
  private counter = 0;
  private x = 0;
  private y = 0;
  private z = 0;
  private angle: number;
  private speedMultiplier = 1.0;
  private nextSpeedRoll: number;
  private state = 'walk';
  private stateStart: number;
  private stateDuration: number;

  constructor(_pattern = 'smooth', _radius = 180) {
    this.angle = Math.random() * Math.PI * 2;
    this.nextSpeedRoll = Date.now();
    this.stateStart = Date.now();
    this.stateDuration = 2500 + Math.random() * 2500;
    this.rollSpeed();
  }

  private rollSpeed() {
    this.speedMultiplier = Number((0.9 + Math.random() * 0.25).toFixed(2));
    this.nextSpeedRoll = Date.now() + 5000;
  }

  private pickNextState(phase: 'arena' | 'sky' | 'game'): [string, number] {
    const r = Math.random();
    if (phase === 'sky') {
      return ['idle', 2100 + Math.random() * 1400];
    }
    if (phase === 'arena') {
      if (r < 0.60) return ['idle', 2000 + Math.random() * 2200];
      if (r < 0.92) return ['walk', 1800 + Math.random() * 1800];
      return ['crouch', 1600 + Math.random() * 1600];
    }
    if (r < 0.34) return ['idle', 2200 + Math.random() * 2600];
    if (r < 0.72) return ['walk', 2400 + Math.random() * 2400];
    if (r < 0.87) return ['crouch', 1800 + Math.random() * 1800];
    if (r < 0.96) return ['run', 1800 + Math.random() * 1800];
    return ['jump', 650 + Math.random() * 450];
  }

  next(phase: 'arena' | 'sky' | 'game' = 'game'): {
    playerState: number;
    x: number;
    y: number;
    z: number;
    moveState: number;
    tick: number;
    counter: number;
    speedMultiplier: number;
    state: string;
    angleDeg: number;
    waitMs: number;
  } {
    const now = Date.now();
    if (now >= this.nextSpeedRoll) this.rollSpeed();
    if (phase === 'sky') {
      this.state = 'idle';
    } else if (now - this.stateStart > this.stateDuration) {
      const [st, dur] = this.pickNextState(phase);
      this.state = st;
      this.stateDuration = dur;
      this.stateStart = now;
    }

    this.tick = (this.tick + 1) >>> 0;
    this.counter = (this.counter + 1) >>> 0;
    const ps = MovementTracker.PLAYER_STATE[this.state] ?? 0;

    let moveState = 0;
    if (phase !== 'sky' && this.state !== 'idle' && this.state !== 'crouch') {
      // Smooth heading drift & incremental step (10..20 units), never instant +180 -> -180 jumps
      this.angle = (this.angle + (Math.random() - 0.45) * 0.24 + Math.PI * 2) % (Math.PI * 2);
      const stepDist = this.state === 'run' ? 20 : 12;
      this.x = Math.round(this.x + Math.cos(this.angle) * stepDist);
      this.y = Math.max(-12, Math.min(12, Math.round(this.y + (Math.random() - 0.5) * 4)));
      this.z = Math.round(this.z + Math.sin(this.angle) * stepDist);
      if (Math.abs(this.x) > 1000) this.x = Math.round(this.x * 0.7);
      if (Math.abs(this.z) > 1000) this.z = Math.round(this.z * 0.7);
      moveState = 1;
    }

    const baseWait = phase === 'sky'
      ? Math.round(2100 + Math.random() * 1200)
      : phase === 'arena'
        ? Math.round(1350 + Math.random() * 1050)
        : Math.round(1050 + Math.random() * 950);
    return {
      playerState: ps,
      x: this.x,
      y: this.y,
      z: this.z,
      moveState,
      tick: this.tick,
      counter: this.counter,
      speedMultiplier: this.speedMultiplier,
      state: this.state,
      angleDeg: Math.round((this.angle * 180) / Math.PI),
      waitMs: baseWait
    };
  }
}


