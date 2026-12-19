import React from 'react';
import { AirbusToggle, KorrySwitch, PanelBox, RotaryKnob } from './AirbusControls';
import type { ADIRSMode, SimState } from './simTypes';

interface Props {
  sim: SimState;
  setSim: React.Dispatch<React.SetStateAction<SimState>>;
  hasDcPower: boolean;
  apuAvail: boolean;
  eng1Running: boolean;
  eng2Running: boolean;
}

export const OverheadPanels: React.FC<Props> = ({
  sim,
  setSim,
  hasDcPower,
  apuAvail,
  eng1Running,
  eng2Running,
}) => {
  const annTest = sim.annLt === 'TEST' && hasDcPower;

  return (
    <div className="w-[860px] mx-auto space-y-1.5 select-none">
      {/* AFT OVERHEAD PANEL */}
      <div className="rounded-lg bg-[#2f4050] border-2 border-[#4d6277] p-2 shadow-2xl">
        <div className="grid grid-cols-12 gap-2 items-stretch">
          <div className="col-span-3">
            <PanelBox title="ELT & DOOR">
              <div className="flex justify-around py-1">
                <AirbusToggle label="ELT" options={['ARM', 'ON']} value="ARM" onChange={() => {}} />
                <AirbusToggle
                  label="CKPT DR"
                  options={['NORM', 'UNLOCK']}
                  value="NORM"
                  onChange={() => {}}
                />
              </div>
            </PanelBox>
          </div>
          <div className="col-span-6">
            <PanelBox title="CIRCUIT BREAKERS (49VU / 121VU)">
              <div className="space-y-1.5 py-1">
                {[0, 1, 2, 3, 4].map((row) => (
                  <div key={row} className="flex items-center justify-between gap-1 px-1">
                    {Array.from({ length: 16 }).map((_, col) => (
                      <span
                        key={col}
                        className="w-2.5 h-2.5 rounded-full bg-[#10151b] border border-slate-500/70 shadow-inner"
                      />
                    ))}
                  </div>
                ))}
              </div>
            </PanelBox>
          </div>
          <div className="col-span-3">
            <PanelBox title="MAINT">
              <div className="flex justify-around py-1">
                <KorrySwitch label="BLUE" top={undefined} annTest={annTest} active onClick={() => {}} />
                <KorrySwitch label="HYD" top={undefined} annTest={annTest} active onClick={() => {}} />
                <KorrySwitch label="SVCE" top={undefined} annTest={annTest} active onClick={() => {}} />
              </div>
            </PanelBox>
          </div>
        </div>
      </div>

      {/* MAIN OVERHEAD PANEL */}
      <div className="rounded-lg bg-[#2f4050] border-2 border-[#4d6277] p-2 shadow-2xl">
        <div className="grid grid-cols-12 gap-2">
          {/* LEFT COLUMN */}
          <div className="col-span-3 space-y-1.5">
            <PanelBox title="ADIRS">
              <div className="space-y-1.5 py-0.5">
                <div className="grid grid-cols-3 gap-1">
                  {(['ir1', 'ir2', 'ir3'] as const).map((ir, idx) => (
                    <RotaryKnob
                      key={ir}
                      label={`IR ${idx + 1}`}
                      options={['OFF', 'NAV', 'ATT']}
                      value={sim[ir]}
                      onChange={(v) => setSim((s) => ({ ...s, [ir]: v as ADIRSMode }))}
                      size="sm"
                    />
                  ))}
                </div>
                <div className="grid grid-cols-3 gap-1">
                  <KorrySwitch
                    label="ADR 1"
                    top={sim.activeFailures.includes('ADR_1_FAULT') && sim.adr1 ? 'FAULT' : undefined}
                    bottom={!sim.adr1 ? 'OFF' : undefined}
                    annTest={annTest}
                    active={sim.adr1}
                    onClick={() => setSim((s) => ({ ...s, adr1: !s.adr1 }))}
                  />
                  <KorrySwitch
                    label="ADR 3"
                    bottom={!sim.adr3 ? 'OFF' : undefined}
                    annTest={annTest}
                    active={sim.adr3}
                    onClick={() => setSim((s) => ({ ...s, adr3: !s.adr3 }))}
                  />
                  <KorrySwitch
                    label="ADR 2"
                    bottom={!sim.adr2 ? 'OFF' : undefined}
                    annTest={annTest}
                    active={sim.adr2}
                    onClick={() => setSim((s) => ({ ...s, adr2: !s.adr2 }))}
                  />
                </div>
              </div>
            </PanelBox>

            <PanelBox title="FLT CTL">
              <div className="flex justify-around py-0.5">
                <KorrySwitch
                  label="ELAC 1"
                  bottom={!sim.elac1 ? 'OFF' : undefined}
                  annTest={annTest}
                  active={sim.elac1}
                  onClick={() => setSim((s) => ({ ...s, elac1: !s.elac1 }))}
                />
                <KorrySwitch
                  label="SEC 1"
                  bottom={!sim.sec1 ? 'OFF' : undefined}
                  annTest={annTest}
                  active={sim.sec1}
                  onClick={() => setSim((s) => ({ ...s, sec1: !s.sec1 }))}
                />
                <KorrySwitch
                  label="FAC 1"
                  bottom={!sim.fac1 ? 'OFF' : undefined}
                  annTest={annTest}
                  active={sim.fac1}
                  onClick={() => setSim((s) => ({ ...s, fac1: !s.fac1 }))}
                />
              </div>
            </PanelBox>

            <PanelBox title="GPWS">
              <div className="flex justify-around py-0.5">
                <KorrySwitch
                  label="TERR"
                  bottom={!sim.gpwsTerr ? 'OFF' : undefined}
                  annTest={annTest}
                  active={sim.gpwsTerr}
                  onClick={() => setSim((s) => ({ ...s, gpwsTerr: !s.gpwsTerr }))}
                />
                <KorrySwitch
                  label="SYS"
                  bottom={!sim.gpwsSys ? 'OFF' : undefined}
                  annTest={annTest}
                  active={sim.gpwsSys}
                  onClick={() => setSim((s) => ({ ...s, gpwsSys: !s.gpwsSys }))}
                />
              </div>
            </PanelBox>

            <PanelBox title="RCDR & OXYGEN">
              <div className="flex justify-around items-center py-0.5">
                <KorrySwitch
                  label="GND CTL"
                  bottom={sim.rcdrGndCtl ? 'ON' : undefined}
                  bottomColor="cyan"
                  annTest={annTest}
                  active={sim.rcdrGndCtl}
                  onClick={() => setSim((s) => ({ ...s, rcdrGndCtl: !s.rcdrGndCtl }))}
                />
                <KorrySwitch
                  label="CREW SUP"
                  bottom={!sim.crewSupply ? 'OFF' : undefined}
                  annTest={annTest}
                  active={sim.crewSupply}
                  onClick={() => setSim((s) => ({ ...s, crewSupply: !s.crewSupply }))}
                />
                <RotaryKnob
                  label="WIPER"
                  options={['OFF', 'SLOW', 'FAST']}
                  value={sim.wiperCapt}
                  onChange={(v) => setSim((s) => ({ ...s, wiperCapt: v as SimState['wiperCapt'] }))}
                  size="sm"
                />
              </div>
            </PanelBox>
          </div>

          {/* CENTER COLUMN */}
          <div className="col-span-6 space-y-1.5">
            <PanelBox title="FIRE">
              <div className="flex justify-around items-center py-0.5 gap-1">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setSim((s) => ({ ...s, fireEng1: !s.fireEng1 }))}
                    className={`px-2 py-1 rounded border-2 font-mono text-[8px] font-bold cursor-pointer active:scale-95 ${
                      sim.fireEng1 || annTest || sim.activeFailures.includes('ENG_1_FIRE')
                        ? `${sim.activeFailures.includes('ENG_1_FIRE') && !sim.fireEng1 ? 'animate-pulse ' : ''}bg-rose-600 text-white border-rose-300 shadow-[0_0_10px_rgba(244,63,94,0.85)]`
                        : 'bg-[#1a1f26] text-rose-300 border-rose-500/70'
                    }`}
                  >
                    ENG 1 FIRE
                  </button>
                  <KorrySwitch
                    label="AGNT 1"
                    top={sim.fireEng1Agent1 ? 'DISCH' : 'SQUIB'}
                    topColor={sim.fireEng1Agent1 ? 'amber' : 'white'}
                    annTest={annTest}
                    active={sim.fireEng1Agent1}
                    onClick={() => setSim((s) => ({ ...s, fireEng1Agent1: !s.fireEng1Agent1 }))}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setSim((s) => ({ ...s, fireApu: !s.fireApu }))}
                  className={`px-2 py-1 rounded border-2 font-mono text-[8px] font-bold cursor-pointer active:scale-95 ${
                    sim.fireApu || annTest
                      ? 'bg-rose-600 text-white border-rose-300 shadow-[0_0_10px_rgba(244,63,94,0.85)]'
                      : 'bg-[#1a1f26] text-rose-300 border-rose-500/70'
                  }`}
                >
                  APU FIRE
                </button>
                <button
                  type="button"
                  onClick={() => setSim((s) => ({ ...s, fireEng2: !s.fireEng2 }))}
                  className={`px-2 py-1 rounded border-2 font-mono text-[8px] font-bold cursor-pointer active:scale-95 ${
                    sim.fireEng2 || annTest
                      ? 'bg-rose-600 text-white border-rose-300 shadow-[0_0_10px_rgba(244,63,94,0.85)]'
                      : 'bg-[#1a1f26] text-rose-300 border-rose-500/70'
                  }`}
                >
                  ENG 2 FIRE
                </button>
              </div>
            </PanelBox>

            <PanelBox title="HYD">
              <div className="h-[2px] w-full bg-gradient-to-r from-emerald-400/50 via-sky-400/50 to-amber-400/50 mb-1 rounded-full" />
              <div className="flex justify-around py-0.5">
                <KorrySwitch
                  label="ENG 1"
                  top={(!eng1Running || sim.activeFailures.includes('HYD_G_Y_LO_PR')) && sim.hydEng1 && hasDcPower ? 'FAULT' : undefined}
                  bottom={!sim.hydEng1 ? 'OFF' : undefined}
                  annTest={annTest}
                  active={sim.hydEng1}
                  onClick={() => setSim((s) => ({ ...s, hydEng1: !s.hydEng1 }))}
                />
                <KorrySwitch
                  label="BLUE"
                  bottom={!sim.hydBlueElec ? 'OFF' : undefined}
                  annTest={annTest}
                  active={sim.hydBlueElec}
                  onClick={() => setSim((s) => ({ ...s, hydBlueElec: !s.hydBlueElec }))}
                />
                <KorrySwitch
                  label="PTU"
                  bottom={!sim.hydPtu ? 'OFF' : undefined}
                  annTest={annTest}
                  active={sim.hydPtu}
                  onClick={() => setSim((s) => ({ ...s, hydPtu: !s.hydPtu }))}
                />
                <KorrySwitch
                  label="ENG 2"
                  top={(!eng2Running || sim.activeFailures.includes('HYD_G_Y_LO_PR')) && sim.hydEng2 && hasDcPower ? 'FAULT' : undefined}
                  bottom={!sim.hydEng2 ? 'OFF' : undefined}
                  annTest={annTest}
                  active={sim.hydEng2}
                  onClick={() => setSim((s) => ({ ...s, hydEng2: !s.hydEng2 }))}
                />
                <KorrySwitch
                  label="Y ELEC"
                  bottom={sim.hydYellowElec ? 'ON' : undefined}
                  bottomColor="cyan"
                  annTest={annTest}
                  active={sim.hydYellowElec}
                  onClick={() => setSim((s) => ({ ...s, hydYellowElec: !s.hydYellowElec }))}
                />
              </div>
            </PanelBox>

            <PanelBox title="FUEL">
              <div
                className={`h-[2px] w-full mb-1 rounded-full transition-colors ${
                  sim.fuelXFeed ? 'bg-emerald-400/70' : 'bg-slate-600/50'
                }`}
              />
              <div className="flex justify-around py-0.5">
                <KorrySwitch
                  label="L TK 1"
                  bottom={!sim.fuelL1 ? 'OFF' : undefined}
                  annTest={annTest}
                  active={sim.fuelL1}
                  onClick={() => setSim((s) => ({ ...s, fuelL1: !s.fuelL1 }))}
                />
                <KorrySwitch
                  label="L TK 2"
                  bottom={!sim.fuelL2 ? 'OFF' : undefined}
                  annTest={annTest}
                  active={sim.fuelL2}
                  onClick={() => setSim((s) => ({ ...s, fuelL2: !s.fuelL2 }))}
                />
                <KorrySwitch
                  label="CTR 1"
                  bottom={!sim.fuelCtr1 ? 'OFF' : undefined}
                  annTest={annTest}
                  active={sim.fuelCtr1}
                  onClick={() => setSim((s) => ({ ...s, fuelCtr1: !s.fuelCtr1 }))}
                />
                <KorrySwitch
                  label="MODE"
                  bottom={!sim.fuelModeAuto ? 'MAN' : undefined}
                  annTest={annTest}
                  active={sim.fuelModeAuto}
                  onClick={() => setSim((s) => ({ ...s, fuelModeAuto: !s.fuelModeAuto }))}
                />
                <KorrySwitch
                  label="X FEED"
                  top={sim.fuelXFeed ? 'OPEN' : undefined}
                  topColor="green"
                  bottom={sim.fuelXFeed ? 'ON' : undefined}
                  bottomColor="cyan"
                  annTest={annTest}
                  active={sim.fuelXFeed}
                  onClick={() => setSim((s) => ({ ...s, fuelXFeed: !s.fuelXFeed }))}
                />
                <KorrySwitch
                  label="CTR 2"
                  bottom={!sim.fuelCtr2 ? 'OFF' : undefined}
                  annTest={annTest}
                  active={sim.fuelCtr2}
                  onClick={() => setSim((s) => ({ ...s, fuelCtr2: !s.fuelCtr2 }))}
                />
                <KorrySwitch
                  label="R TK 1"
                  bottom={!sim.fuelR1 ? 'OFF' : undefined}
                  annTest={annTest}
                  active={sim.fuelR1}
                  onClick={() => setSim((s) => ({ ...s, fuelR1: !s.fuelR1 }))}
                />
                <KorrySwitch
                  label="R TK 2"
                  bottom={!sim.fuelR2 ? 'OFF' : undefined}
                  annTest={annTest}
                  active={sim.fuelR2}
                  onClick={() => setSim((s) => ({ ...s, fuelR2: !s.fuelR2 }))}
                />
              </div>
            </PanelBox>

            <PanelBox title="ELEC">
              <div
                className={`h-[2px] w-full mb-1 rounded-full transition-colors ${
                  sim.busTie && hasDcPower ? 'bg-emerald-400/70' : 'bg-amber-500/40'
                }`}
              />
              <div className="space-y-1 py-0.5">
                <div className="flex justify-around">
                  <KorrySwitch
                    label="BAT 1"
                    bottom={!sim.bat1 ? 'OFF' : undefined}
                    annTest={annTest}
                    active={sim.bat1}
                    onClick={() => setSim((s) => ({ ...s, bat1: !s.bat1 }))}
                  />
                  <KorrySwitch
                    label="BAT 2"
                    bottom={!sim.bat2 ? 'OFF' : undefined}
                    annTest={annTest}
                    active={sim.bat2}
                    onClick={() => setSim((s) => ({ ...s, bat2: !s.bat2 }))}
                  />
                  <KorrySwitch
                    label="BUS TIE"
                    bottom={!sim.busTie ? 'OFF' : undefined}
                    annTest={annTest}
                    active={sim.busTie}
                    onClick={() => setSim((s) => ({ ...s, busTie: !s.busTie }))}
                  />
                  <KorrySwitch
                    label="AC ESS"
                    bottom={sim.acEssFeedAltn ? 'ALTN' : undefined}
                    annTest={annTest}
                    active={sim.acEssFeedAltn}
                    onClick={() => setSim((s) => ({ ...s, acEssFeedAltn: !s.acEssFeedAltn }))}
                  />
                  <KorrySwitch
                    label="GALY"
                    bottom={!sim.galyCab ? 'OFF' : undefined}
                    annTest={annTest}
                    active={sim.galyCab}
                    onClick={() => setSim((s) => ({ ...s, galyCab: !s.galyCab }))}
                  />
                </div>
                <div className="flex justify-around">
                  <KorrySwitch
                    label="IDG 1"
                    top={sim.idg1Disc ? 'FAULT' : undefined}
                    bottom={sim.idg1Disc ? 'DISC' : undefined}
                    annTest={annTest}
                    active={!sim.idg1Disc}
                    onClick={() => setSim((s) => ({ ...s, idg1Disc: !s.idg1Disc }))}
                  />
                  <KorrySwitch
                    label="GEN 1"
                    top={(!eng1Running || sim.activeFailures.includes('GEN_1_FAULT')) && sim.gen1 && hasDcPower ? 'FAULT' : undefined}
                    bottom={!sim.gen1 ? 'OFF' : undefined}
                    annTest={annTest}
                    active={sim.gen1}
                    onClick={() => setSim((s) => ({ ...s, gen1: !s.gen1 }))}
                  />
                  <KorrySwitch
                    label="APU GEN"
                    bottom={!sim.apuGen ? 'OFF' : undefined}
                    annTest={annTest}
                    active={sim.apuGen}
                    onClick={() => setSim((s) => ({ ...s, apuGen: !s.apuGen }))}
                  />
                  <KorrySwitch
                    label="EXT PWR"
                    top={!sim.extPwr ? 'AVAIL' : undefined}
                    topColor="green"
                    bottom={sim.extPwr ? 'ON' : undefined}
                    bottomColor="cyan"
                    annTest={annTest}
                    active={sim.extPwr}
                    onClick={() => setSim((s) => ({ ...s, extPwr: !s.extPwr }))}
                  />
                  <KorrySwitch
                    label="GEN 2"
                    top={!eng2Running && sim.gen2 && hasDcPower ? 'FAULT' : undefined}
                    bottom={!sim.gen2 ? 'OFF' : undefined}
                    annTest={annTest}
                    active={sim.gen2}
                    onClick={() => setSim((s) => ({ ...s, gen2: !s.gen2 }))}
                  />
                  <KorrySwitch
                    label="IDG 2"
                    top={sim.idg2Disc ? 'FAULT' : undefined}
                    bottom={sim.idg2Disc ? 'DISC' : undefined}
                    annTest={annTest}
                    active={!sim.idg2Disc}
                    onClick={() => setSim((s) => ({ ...s, idg2Disc: !s.idg2Disc }))}
                  />
                </div>
              </div>
            </PanelBox>

            <PanelBox title="AIR COND & BLEED">
              <div className="space-y-1 py-0.5">
                <div className="flex justify-around items-center">
                  <KorrySwitch
                    label="PACK 1"
                    top={sim.activeFailures.includes('PACK_1_2_FAULT') && sim.pack1 ? 'FAULT' : undefined}
                    bottom={!sim.pack1 ? 'OFF' : undefined}
                    annTest={annTest}
                    active={sim.pack1}
                    onClick={() => setSim((s) => ({ ...s, pack1: !s.pack1 }))}
                  />
                  <RotaryKnob
                    label="FLOW"
                    options={['LO', 'NORM', 'HI']}
                    value={sim.packFlow}
                    onChange={(v) => setSim((s) => ({ ...s, packFlow: v as SimState['packFlow'] }))}
                    size="sm"
                  />
                  <KorrySwitch
                    label="ENG 1"
                    bottom={!sim.eng1Bleed ? 'OFF' : undefined}
                    annTest={annTest}
                    active={sim.eng1Bleed}
                    onClick={() => setSim((s) => ({ ...s, eng1Bleed: !s.eng1Bleed }))}
                  />
                  <KorrySwitch
                    label="APU BLD"
                    bottom={sim.apuBleed ? 'ON' : undefined}
                    bottomColor="cyan"
                    annTest={annTest}
                    active={sim.apuBleed}
                    onClick={() => setSim((s) => ({ ...s, apuBleed: !s.apuBleed }))}
                  />
                  <RotaryKnob
                    label="X BLD"
                    options={['SHUT', 'AUTO', 'OPEN']}
                    value={sim.xBleed}
                    onChange={(v) => setSim((s) => ({ ...s, xBleed: v as SimState['xBleed'] }))}
                    size="sm"
                  />
                  <KorrySwitch
                    label="ENG 2"
                    bottom={!sim.eng2Bleed ? 'OFF' : undefined}
                    annTest={annTest}
                    active={sim.eng2Bleed}
                    onClick={() => setSim((s) => ({ ...s, eng2Bleed: !s.eng2Bleed }))}
                  />
                  <KorrySwitch
                    label="PACK 2"
                    top={sim.activeFailures.includes('PACK_1_2_FAULT') && sim.pack2 ? 'FAULT' : undefined}
                    bottom={!sim.pack2 ? 'OFF' : undefined}
                    annTest={annTest}
                    active={sim.pack2}
                    onClick={() => setSim((s) => ({ ...s, pack2: !s.pack2 }))}
                  />
                </div>
              </div>
            </PanelBox>

            <div className="grid grid-cols-12 gap-1.5">
              <div className="col-span-5">
                <PanelBox title="EXT LT">
                  <div className="flex justify-around py-0.5">
                    <AirbusToggle
                      label="STRB"
                      options={['OFF', 'AUTO', 'ON']}
                      value={sim.strobe}
                      onChange={(v) => setSim((s) => ({ ...s, strobe: v as SimState['strobe'] }))}
                    />
                    <AirbusToggle
                      label="BCN"
                      options={['OFF', 'ON']}
                      value={sim.beacon ? 'ON' : 'OFF'}
                      onChange={(v) => setSim((s) => ({ ...s, beacon: v === 'ON' }))}
                    />
                    <AirbusToggle
                      label="WING"
                      options={['OFF', 'ON']}
                      value={sim.wingLt ? 'ON' : 'OFF'}
                      onChange={(v) => setSim((s) => ({ ...s, wingLt: v === 'ON' }))}
                    />
                    <AirbusToggle
                      label="LAND"
                      options={['OFF', 'ON']}
                      value={sim.landLt ? 'ON' : 'OFF'}
                      onChange={(v) => setSim((s) => ({ ...s, landLt: v === 'ON' }))}
                    />
                    <AirbusToggle
                      label="NOSE"
                      options={['OFF', 'TAXI', 'T.O']}
                      value={sim.noseLt}
                      onChange={(v) => setSim((s) => ({ ...s, noseLt: v as SimState['noseLt'] }))}
                    />
                  </div>
                </PanelBox>
              </div>
              <div className="col-span-3">
                <PanelBox title="APU">
                  <div className="flex justify-around py-0.5">
                    <KorrySwitch
                      label="MSTR"
                      bottom={sim.apuMaster ? 'ON' : undefined}
                      bottomColor="cyan"
                      annTest={annTest}
                      active={sim.apuMaster}
                      onClick={() =>
                        setSim((s) => ({
                          ...s,
                          apuMaster: !s.apuMaster,
                          apuStart: !s.apuMaster ? s.apuStart : false,
                        }))
                      }
                    />
                    <KorrySwitch
                      label={`${sim.apuN}%`}
                      top={apuAvail ? 'AVAIL' : undefined}
                      topColor="green"
                      bottom={!apuAvail && sim.apuStart ? 'ON' : undefined}
                      bottomColor="cyan"
                      annTest={annTest}
                      active={sim.apuStart}
                      onClick={() =>
                        setSim((s) => ({
                          ...s,
                          apuStart: s.apuMaster && hasDcPower ? !s.apuStart : false,
                        }))
                      }
                    />
                  </div>
                </PanelBox>
              </div>
              <div className="col-span-4">
                <PanelBox title="SIGNS & ANN LT">
                  <div className="flex justify-around py-0.5">
                    <AirbusToggle
                      label="BELTS"
                      options={['OFF', 'ON']}
                      value={sim.seatBelts ? 'ON' : 'OFF'}
                      onChange={(v) => setSim((s) => ({ ...s, seatBelts: v === 'ON' }))}
                    />
                    <AirbusToggle
                      label="SMOK"
                      options={['OFF', 'ON']}
                      value={sim.noSmoking ? 'ON' : 'OFF'}
                      onChange={(v) => setSim((s) => ({ ...s, noSmoking: v === 'ON' }))}
                    />
                    <AirbusToggle
                      label="EXIT"
                      options={['OFF', 'ARM', 'ON']}
                      value={sim.emerExit}
                      onChange={(v) => setSim((s) => ({ ...s, emerExit: v as SimState['emerExit'] }))}
                    />
                    <AirbusToggle
                      label="ANN LT"
                      options={['DIM', 'BRT', 'TEST']}
                      value={sim.annLt}
                      onChange={(v) => setSim((s) => ({ ...s, annLt: v as SimState['annLt'] }))}
                    />
                  </div>
                </PanelBox>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN */}
          <div className="col-span-3 space-y-1.5">
            <PanelBox title="ANTI ICE">
              <div className="flex justify-around py-0.5">
                <KorrySwitch
                  label="WING"
                  bottom={sim.wingAntiIce ? 'ON' : undefined}
                  bottomColor="cyan"
                  annTest={annTest}
                  active={sim.wingAntiIce}
                  onClick={() => setSim((s) => ({ ...s, wingAntiIce: !s.wingAntiIce }))}
                />
                <KorrySwitch
                  label="ENG 1"
                  bottom={sim.eng1AntiIce ? 'ON' : undefined}
                  bottomColor="cyan"
                  annTest={annTest}
                  active={sim.eng1AntiIce}
                  onClick={() => setSim((s) => ({ ...s, eng1AntiIce: !s.eng1AntiIce }))}
                />
                <KorrySwitch
                  label="ENG 2"
                  bottom={sim.eng2AntiIce ? 'ON' : undefined}
                  bottomColor="cyan"
                  annTest={annTest}
                  active={sim.eng2AntiIce}
                  onClick={() => setSim((s) => ({ ...s, eng2AntiIce: !s.eng2AntiIce }))}
                />
              </div>
            </PanelBox>

            <PanelBox title="FLT CTL (RIGHT)">
              <div className="grid grid-cols-2 gap-1.5 justify-items-center py-0.5">
                <KorrySwitch
                  label="ELAC 2"
                  bottom={!sim.elac2 ? 'OFF' : undefined}
                  annTest={annTest}
                  active={sim.elac2}
                  onClick={() => setSim((s) => ({ ...s, elac2: !s.elac2 }))}
                />
                <KorrySwitch
                  label="SEC 2"
                  bottom={!sim.sec2 ? 'OFF' : undefined}
                  annTest={annTest}
                  active={sim.sec2}
                  onClick={() => setSim((s) => ({ ...s, sec2: !s.sec2 }))}
                />
                <KorrySwitch
                  label="SEC 3"
                  bottom={!sim.sec3 ? 'OFF' : undefined}
                  annTest={annTest}
                  active={sim.sec3}
                  onClick={() => setSim((s) => ({ ...s, sec3: !s.sec3 }))}
                />
                <KorrySwitch
                  label="FAC 2"
                  bottom={!sim.fac2 ? 'OFF' : undefined}
                  annTest={annTest}
                  active={sim.fac2}
                  onClick={() => setSim((s) => ({ ...s, fac2: !s.fac2 }))}
                />
              </div>
            </PanelBox>

            <PanelBox title="CABIN TEMP">
              <div className="flex justify-around py-0.5">
                <RotaryKnob
                  label="CKPT"
                  options={['18°', '20°', '22°', '24°', '26°']}
                  value={`${sim.ckptTemp}°`}
                  onChange={(v) => setSim((s) => ({ ...s, ckptTemp: parseInt(v, 10) }))}
                  size="sm"
                />
                <RotaryKnob
                  label="FWD"
                  options={['18°', '20°', '22°', '24°', '26°']}
                  value={`${sim.fwdTemp}°`}
                  onChange={(v) => setSim((s) => ({ ...s, fwdTemp: parseInt(v, 10) }))}
                  size="sm"
                />
                <RotaryKnob
                  label="AFT"
                  options={['18°', '20°', '22°', '24°', '26°']}
                  value={`${sim.aftTemp}°`}
                  onChange={(v) => setSim((s) => ({ ...s, aftTemp: parseInt(v, 10) }))}
                  size="sm"
                />
              </div>
            </PanelBox>

            <PanelBox title="CAB PRESS & EMER ELEC">
              <div className="flex justify-around items-center py-0.5">
                <KorrySwitch
                  label="MODE SEL"
                  bottom={!sim.cabPressAuto ? 'MAN' : undefined}
                  annTest={annTest}
                  active={sim.cabPressAuto}
                  onClick={() => setSim((s) => ({ ...s, cabPressAuto: !s.cabPressAuto }))}
                />
                <RotaryKnob
                  label="LDG ELEV"
                  options={['AUTO', '0', '2000', '5000']}
                  value={sim.ldgElev}
                  onChange={(v) => setSim((s) => ({ ...s, ldgElev: v }))}
                  size="sm"
                />
                <KorrySwitch
                  label="DITCH"
                  bottom={sim.ditching ? 'ON' : undefined}
                  bottomColor="cyan"
                  annTest={annTest}
                  active={sim.ditching}
                  onClick={() => setSim((s) => ({ ...s, ditching: !s.ditching }))}
                />
                <KorrySwitch
                  label="RAT MAN"
                  top={sim.ratManOn ? 'ON' : undefined}
                  topColor="amber"
                  annTest={annTest}
                  active={sim.ratManOn}
                  onClick={() => setSim((s) => ({ ...s, ratManOn: !s.ratManOn }))}
                />
              </div>
            </PanelBox>

            <PanelBox title="CARGO SMOKE & EVAC">
              <div className="flex justify-around py-0.5">
                <KorrySwitch
                  label="FWD SMK"
                  top={sim.cargoSmokeFwdDisch ? 'DISCH' : undefined}
                  annTest={annTest}
                  active={sim.cargoSmokeFwdDisch}
                  onClick={() => setSim((s) => ({ ...s, cargoSmokeFwdDisch: !s.cargoSmokeFwdDisch }))}
                />
                <KorrySwitch
                  label="AFT SMK"
                  top={sim.cargoSmokeAftDisch ? 'DISCH' : undefined}
                  annTest={annTest}
                  active={sim.cargoSmokeAftDisch}
                  onClick={() => setSim((s) => ({ ...s, cargoSmokeAftDisch: !s.cargoSmokeAftDisch }))}
                />
                <KorrySwitch
                  label="EVAC"
                  top={sim.evacCmd ? 'EVAC' : undefined}
                  topColor="rose"
                  bottom={sim.evacCmd ? 'ON' : undefined}
                  annTest={annTest}
                  active={sim.evacCmd}
                  onClick={() => setSim((s) => ({ ...s, evacCmd: !s.evacCmd }))}
                />
              </div>
            </PanelBox>
          </div>
        </div>
      </div>
    </div>
  );
};
