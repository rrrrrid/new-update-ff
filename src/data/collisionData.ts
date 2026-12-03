export interface CollisionProfile {
  stick_a: number;
  stick_b: number;
  input_a: number;
  input_b: number;
  physx_state: number;
  physx_pose: number;
  facing_yaw: number;
  facing_pitch: number;
  relative_yaw: number;
  speed: number;
}

export interface CollisionData {
  format: string;
  source_capture: string;
  source_sha256: string;
  capture_start_utc: string;
  capture_time_filter: string;
  selection: string;
  sample_count: number;
  profiles: CollisionProfile[];
}

export const collisionData: CollisionData = {
  "format": "captured_collision_recovery_profiles_v1",
  "source_capture": "collision_recovery.pcap",
  "source_sha256": "f02c0743f5fc29a00d35f00431924483e33d7104e5753955501ea17290eb5c04",
  "capture_start_utc": "2026-11-19T06:26:44.939408Z",
  "capture_time_filter": "24.300 seconds onward from first PCAP frame; after the observed server-position plateau",
  "selection": "Primary C2S UDP flow 10.215.173.1:53704 -> 103.123.54.77:10018; command 2001; valid CRC; horizontal speed 380-400; PhysX state 0; pose 0; nonzero input; stick_aux 0. Relative yaw is derived from velocity x/z and the decoded aim vector. Speed is normalized to the 390 profile mode. No absolute coordinates, packet bytes, counters, or ticks are retained.",
  "sample_count": 5,
  "profiles": [
    {
      "stick_a": 190,
      "stick_b": 60,
      "input_a": 190,
      "input_b": 60,
      "physx_state": 0,
      "physx_pose": 0,
      "facing_yaw": -104.596,
      "facing_pitch": -6.566,
      "relative_yaw": 176.996,
      "speed": 390
    },
    {
      "stick_a": 190,
      "stick_b": 62,
      "input_a": 190,
      "input_b": 62,
      "physx_state": 0,
      "physx_pose": 0,
      "facing_yaw": -104.596,
      "facing_pitch": -6.566,
      "relative_yaw": 176.857,
      "speed": 390
    },
    {
      "stick_a": 97,
      "stick_b": 174,
      "input_a": 97,
      "input_b": 174,
      "physx_state": 0,
      "physx_pose": 0,
      "facing_yaw": -104.596,
      "facing_pitch": -6.566,
      "relative_yaw": 75.47,
      "speed": 390
    },
    {
      "stick_a": 75,
      "stick_b": 186,
      "input_a": 75,
      "input_b": 186,
      "physx_state": 0,
      "physx_pose": 0,
      "facing_yaw": -104.596,
      "facing_pitch": -6.566,
      "relative_yaw": 82.192,
      "speed": 390
    },
    {
      "stick_a": 194,
      "stick_b": 46,
      "input_a": 194,
      "input_b": 46,
      "physx_state": 0,
      "physx_pose": 0,
      "facing_yaw": -104.596,
      "facing_pitch": -6.566,
      "relative_yaw": -178.586,
      "speed": 390
    }
  ]
};
