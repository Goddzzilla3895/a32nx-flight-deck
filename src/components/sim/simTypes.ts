import type { McduData } from '../McduSimulator';
import type { FlapPos, SpeedbrakePos, ThrustDetent } from '../CockpitLevers';

export type ADIRSMode = 'OFF' | 'NAV' | 'ATT';
export type NDMode = 'LS' | 'VOR' | 'NAV' | 'ARC' | 'PLAN';
export type EngMode = 'CRANK' | 'NORM' | 'IGN/START';
export type EcamPage =
  | 'ENG'
  | 'BLEED'
  | 'PRESS'
  | 'ELEC'
  | 'HYD'
  | 'FUEL'
  | 'APU'
  | 'COND'
  | 'DOOR'
  | 'WHEEL'
  | 'F/CTL'
  | 'STS';

export type FailureId =
  | 'ENG_1_FIRE'
  | 'GEN_1_FAULT'
  | 'HYD_G_Y_LO_PR'
  | 'PACK_1_2_FAULT'
  | 'CAB_PR_EXCESS_ALT'
  | 'ADR_1_FAULT';

export interface SimState {
  // ELEC
  bat1: boolean;
  bat2: boolean;
  extPwr: boolean;
  apuMaster: boolean;
  apuStart: boolean;
  apuN: number;
  apuGen: boolean;
  gen1: boolean;
  gen2: boolean;
  idg1Disc: boolean;
  idg2Disc: boolean;
  busTie: boolean;
  acEssFeedAltn: boolean;
  galyCab: boolean;
  // ADIRS
  ir1: ADIRSMode;
  ir2: ADIRSMode;
  ir3: ADIRSMode;
  adr1: boolean;
  adr2: boolean;
  adr3: boolean;
  irAligned: boolean;
  // FLT CTL
  elac1: boolean;
  sec1: boolean;
  fac1: boolean;
  elac2: boolean;
  sec2: boolean;
  sec3: boolean;
  fac2: boolean;
  // HYD
  hydEng1: boolean;
  hydBlueElec: boolean;
  hydPtu: boolean;
  hydEng2: boolean;
  hydYellowElec: boolean;
  // AIR COND & BLEED
  pack1: boolean;
  pack2: boolean;
  packFlow: 'LO' | 'NORM' | 'HI';
  eng1Bleed: boolean;
  eng2Bleed: boolean;
  apuBleed: boolean;
  xBleed: 'SHUT' | 'AUTO' | 'OPEN';
  hotAir: boolean;
  ckptTemp: number;
  fwdTemp: number;
  aftTemp: number;
  // FIRE
  fireEng1: boolean;
  fireApu: boolean;
  fireEng2: boolean;
  // FUEL
  fuelL1: boolean;
  fuelL2: boolean;
  fuelModeAuto: boolean;
  fuelCtr1: boolean;
  fuelCtr2: boolean;
  fuelXFeed: boolean;
  fuelR1: boolean;
  fuelR2: boolean;
  // ANTI ICE, EXT LT, INT LT, SIGNS, MISC
  wingAntiIce: boolean;
  eng1AntiIce: boolean;
  eng2AntiIce: boolean;
  strobe: 'OFF' | 'AUTO' | 'ON';
  beacon: boolean;
  wingLt: boolean;
  navLogo: boolean;
  rwyTurnOff: boolean;
  landLt: boolean;
  noseLt: 'OFF' | 'TAXI' | 'T.O';
  annLt: 'TEST' | 'BRT' | 'DIM';
  domeLt: 'OFF' | 'DIM' | 'BRT';
  seatBelts: boolean;
  noSmoking: boolean;
  emerExit: 'OFF' | 'ARM' | 'ON';
  crewSupply: boolean;
  wiperCapt: 'OFF' | 'SLOW' | 'FAST';
  gpwsTerr: boolean;
  gpwsSys: boolean;
  rcdrGndCtl: boolean;
  // EFIS & FCU
  fd: boolean;
  ls: boolean;
  cstr: boolean;
  wpt: boolean;
  vorD: boolean;
  ndb: boolean;
  arpt: boolean;
  ndMode: NDMode;
  ndRange: number;
  qnhStd: boolean;
  qnhVal: number;
  spdManaged: boolean;
  spdVal: number;
  machMode: boolean;
  hdgManaged: boolean;
  hdgVal: number;
  trkFpa: boolean;
  altManaged: boolean;
  altVal: number;
  vsVal: number;
  vsManaged: boolean;
  ap1: boolean;
  ap2: boolean;
  athr: boolean;
  loc: boolean;
  appr: boolean;
  exped: boolean;
  masterWarn: boolean;
  masterCaut: boolean;
  // GEAR & AUTOBRAKE
  gearDown: boolean;
  autobrake: 'OFF' | 'LO' | 'MED' | 'MAX';
  // PEDESTAL
  thrust1: ThrustDetent;
  thrust2: ThrustDetent;
  pitchTrim: number;
  rudderTrim: number;
  engMode: EngMode;
  eng1Master: boolean;
  eng2Master: boolean;
  eng1N1: number;
  eng2N1: number;
  flaps: FlapPos;
  speedbrake: SpeedbrakePos;
  parkBrake: boolean;
  ecamPage: EcamPage;
  vhf1Active: string;
  vhf1Stby: string;
  squawk: string;
  tcasMode: 'STBY' | 'TA' | 'TA/RA';
  // NEW TYPE-RATING HARDWARE & FAILURES
  ratManOn: boolean;
  cabPressAuto: boolean;
  ldgElev: string;
  ditching: boolean;
  evacCmd: boolean;
  cargoSmokeFwdDisch: boolean;
  cargoSmokeAftDisch: boolean;
  fireEng1Agent1: boolean;
  wxRadarSys: 'OFF' | '1' | '2';
  wxRadarTilt: number;
  swAttHdg: 'CAPT' | 'NORM' | 'F/O';
  swAirData: 'CAPT' | 'NORM' | 'F/O';
  swEisDmc: 'CAPT' | 'NORM' | 'F/O';
  swEcamNd: 'CAPT' | 'NORM' | 'F/O';
  activeFailures: FailureId[];
  ecamCleared: boolean;
  mcdu: McduData;
}
