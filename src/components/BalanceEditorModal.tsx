import {
  Check,
  Coins,
  Copy,
  RotateCcw,
  Shield,
  Sliders,
  Sparkles,
  Swords,
  Unlock,
  X,
} from 'lucide-react';
import { useState } from 'react';
import {
  BalanceConfig,
  buildEffectiveStageConfig,
  getEffectiveEnemyDef,
  loadBalanceConfig,
  resetBalanceConfig,
  saveBalanceConfig,
} from '../data/balanceStore';
import {
  ALL_UNIT_IDS,
  ENEMY_DEFINITIONS,
  getEconomyBaselineForMap,
  STAGES,
  UNIT_DEFINITIONS,
} from '../data/gameData';
import { DistanceLevel, EnemyId, UnitId } from '../types/game';
import { ChibiPortrait } from './ChibiPortrait';

interface BalanceEditorModalProps {
  onClose: () => void;
  onGrantTestResources: () => void;
  onConfigChanged: () => void;
}

export function BalanceEditorModal({
  onClose,
  onGrantTestResources,
  onConfigChanged,
}: BalanceEditorModalProps) {
  const [tab, setTab] = useState<'ENEMIES' | 'STAGES' | 'UNITS'>('ENEMIES');
  const [selectedMapId, setSelectedMapId] = useState<number>(1);
  const [selectedSubStage, setSelectedSubStage] = useState<number>(1);
  const [config, setConfig] = useState<BalanceConfig>(() => loadBalanceConfig());
  const [copied, setCopied] = useState(false);

  const selectedMap = STAGES.find((s) => s.id === selectedMapId) ?? STAGES[0];
  const stagePreview = buildEffectiveStageConfig(selectedMapId, selectedSubStage);

  const commit = (updater: (prev: BalanceConfig) => BalanceConfig) => {
    setConfig((prev) => {
      const next = updater(prev);
      saveBalanceConfig(next);
      onConfigChanged();
      return next;
    });
  };

  const updateEnemyField = (
    enemyId: EnemyId,
    field:
      | 'hp'
      | 'damage'
      | 'speed'
      | 'range'
      | 'attackRate'
      | 'aoeRadius'
      | 'knockback'
      | 'goldReward'
      | 'rewardEnergy',
    value: number
  ) => {
    if (!Number.isFinite(value)) return;
    commit((prev) => ({
      ...prev,
      enemies: {
        ...prev.enemies,
        [enemyId]: {
          ...(prev.enemies[enemyId] ?? {}),
          [field]: Math.max(field === 'attackRate' ? 0.25 : 0, value),
        },
      },
    }));
  };

  const updateUnitField = (
    unitId: UnitId,
    field: 'hp' | 'damage' | 'cost' | 'cooldown' | 'speed' | 'range',
    value: number
  ) => {
    if (!Number.isFinite(value)) return;
    commit((prev) => ({
      ...prev,
      units: {
        ...prev.units,
        [unitId]: {
          ...(prev.units[unitId] ?? {}),
          [field]: Math.max(field === 'cooldown' ? 0.4 : 1, value),
        },
      },
    }));
  };

  const updateMapField = (
    field:
      | 'enemyBaseHp'
      | 'hpMult'
      | 'atkMult'
      | 'hpGrowthPerSubStage'
      | 'enemyStatGrowthPerSubStage'
      | 'spawnIntervalScale',
    value: number
  ) => {
    if (!Number.isFinite(value)) return;
    commit((prev) => ({
      ...prev,
      maps: {
        ...prev.maps,
        [selectedMapId]: {
          ...(prev.maps[selectedMapId] ?? {}),
          [field]: value,
        },
      },
    }));
  };

  const updateSubStageField = (
    field: 'distanceLevel' | 'enemyBaseHp' | 'enemyStatScale' | 'rewardGold' | 'rewardDiamonds',
    value: number | DistanceLevel | undefined
  ) => {
    const key = `${selectedMapId}-${selectedSubStage}`;
    commit((prev) => ({
      ...prev,
      subStages: {
        ...prev.subStages,
        [key]: {
          ...(prev.subStages[key] ?? {}),
          [field]: value,
        },
      },
    }));
  };

  const handleReset = () => {
    const fresh = resetBalanceConfig();
    setConfig(fresh);
    onConfigChanged();
  };

  const handleCopyJson = () => {
    navigator.clipboard?.writeText(JSON.stringify(config, null, 2)).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const mapOv = config.maps[selectedMapId] ?? {};
  const econ = getEconomyBaselineForMap(selectedMapId);
  const subKey = `${selectedMapId}-${selectedSubStage}`;
  const subOv = config.subStages[subKey] ?? {};

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-2 sm:p-4">
      <div className="voxel-panel w-full max-w-4xl h-[92dvh] rounded-2xl bg-slate-900 text-slate-100 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="shrink-0 flex items-center justify-between gap-2 px-4 py-2.5 bg-slate-950 border-b-2 border-[#0F172A]">
          <div className="flex items-center gap-2 min-w-0">
            <Sliders className="w-5 h-5 text-amber-400 shrink-0" />
            <div className="min-w-0">
              <h3 className="font-display font-bold text-sm sm:text-base text-white truncate">
                Bảng Điều Chỉnh Thông Số (Dev & Test)
              </h3>
              <p className="text-[10px] text-slate-400 truncate">
                Chỉnh xong tự lưu & áp dụng ngay vào trận đấu
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                commit((prev) => ({
                  ...prev,
                  unlockAllTestMode: !prev.unlockAllTestMode,
                }))
              }
              className={`voxel-btn px-2.5 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                config.unlockAllTestMode
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-800 text-slate-300'
              }`}
            >
              <Unlock className="w-3.5 h-3.5" />
              {config.unlockAllTestMode ? 'Đang mở hết 200 màn' : 'Mở hết để Test'}
            </button>

            <button
              type="button"
              onClick={onGrantTestResources}
              className="voxel-btn hidden sm:flex px-2.5 py-1.5 rounded-xl bg-amber-500 text-slate-950 text-[11px] font-bold items-center gap-1 cursor-pointer"
            >
              <Coins className="w-3.5 h-3.5" />
              +50k Vàng / +1k KC
            </button>

            <button
              type="button"
              onClick={handleCopyJson}
              className="voxel-btn px-2.5 py-1.5 rounded-xl bg-sky-700 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Đã chép' : 'JSON'}
            </button>

            <button
              type="button"
              onClick={handleReset}
              title="Khôi phục mặc định"
              className="voxel-btn px-2.5 py-1.5 rounded-xl bg-rose-800 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Mặc định
            </button>

            <button
              type="button"
              onClick={onClose}
              className="voxel-btn w-8 h-8 rounded-xl bg-slate-700 text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Sub Tabs */}
        <div className="shrink-0 flex items-center gap-2 px-4 py-2 bg-slate-900 border-b border-slate-800">
          {[
            { id: 'ENEMIES', label: '40 Quái Vật (Theo 10 Map)', icon: Swords },
            { id: 'STAGES', label: '10 Map & 200 Màn (Độ dài / Nhà)', icon: Shield },
            { id: 'UNITS', label: '10 Tướng Đồng Minh', icon: Sparkles },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as typeof tab)}
                className={`voxel-btn px-3 py-1.5 rounded-xl text-xs font-display font-bold flex items-center gap-1.5 cursor-pointer ${
                  tab === t.id ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-300'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Tab Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-4 flex flex-col gap-3">
          {(tab === 'ENEMIES' || tab === 'STAGES') && (
            <div className="flex flex-wrap gap-1.5">
              {STAGES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedMapId(m.id)}
                  className={`voxel-btn px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                    selectedMapId === m.id
                      ? 'bg-sky-600 text-white'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {m.id}. {m.name}
                </button>
              ))}
            </div>
          )}

          {/* TAB 1: 40 MONSTERS BY MAP */}
          {tab === 'ENEMIES' && (
            <div className="flex flex-col gap-2.5">
              <div className="voxel-panel px-3 py-2 rounded-xl bg-slate-950/90 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-display font-bold text-amber-300 shrink-0">
                    Map {selectedMap.id}. {selectedMap.name}
                  </span>
                  <span className="text-slate-300 truncate">{selectedMap.themeNote}</span>
                  {selectedMap.milestoneReward && (
                    <span className="px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-amber-200 font-bold text-[10px]">
                      {selectedMap.milestoneReward === 'mid_relic'
                        ? 'Mốc: Di vật cổ đại'
                        : 'Mốc: Kho báu cổ đại'}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3 font-mono-num text-[10px] shrink-0">
                  <span className="text-rose-300 font-bold">
                    HP Map: x{mapOv.hpMult ?? selectedMap.hpMult}
                  </span>
                  <span className="text-orange-300 font-bold">
                    ATK Map: x{mapOv.atkMult ?? selectedMap.atkMult}
                  </span>
                  <span className="text-cyan-300 font-bold">
                    Kinh tế: +{econ.energyPerSec}/s · Max {econ.maxEnergy}⚡
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {selectedMap.enemyIds.map((eid) => {
                  const eff = getEffectiveEnemyDef(eid);
                  const def = ENEMY_DEFINITIONS[eid];
                  return (
                    <div
                      key={eid}
                      className="voxel-panel p-3 rounded-xl bg-slate-950 flex flex-col gap-2"
                    >
                      <div className="flex items-start gap-2.5">
                        <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center shrink-0">
                          <ChibiPortrait kind={eid} size={44} scale={0.44} animate={false} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-display font-bold text-sm text-white truncate">
                              {eff.name}
                            </span>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-[9px] font-bold text-emerald-300">
                                {def.role}
                              </span>
                              <span className="text-[10px] font-mono-num text-amber-300">
                                {def.slot}/4
                              </span>
                            </div>
                          </div>
                          <div className="text-[11px] text-cyan-300 leading-snug mt-0.5">
                            Chiêu: {def.special}
                          </div>
                          <div className="text-[10px] text-slate-400 leading-snug">
                            Mẹo: {def.tactic}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-4 gap-1.5 text-[10px] font-mono-num">
                        {[
                          { key: 'hp' as const, label: 'Máu gốc', val: eff.hp },
                          { key: 'damage' as const, label: 'Công gốc', val: eff.damage },
                          { key: 'speed' as const, label: 'Tốc chạy', val: eff.speed },
                          { key: 'range' as const, label: 'Tầm đánh', val: eff.range },
                          {
                            key: 'attackRate' as const,
                            label: 'Nhịp(s)',
                            val: eff.attackRate,
                            step: 0.05,
                          },
                          {
                            key: 'rewardEnergy' as const,
                            label: 'Năng lượng⚡',
                            val: eff.rewardEnergy,
                          },
                          { key: 'goldReward' as const, label: 'Thưởng Vàng', val: eff.goldReward },
                          { key: 'knockback' as const, label: 'Đẩy lùi', val: eff.knockback },
                        ].map((f) => (
                          <label key={f.key} className="flex flex-col gap-0.5">
                            <span className="text-[9px] text-slate-400 truncate">{f.label}</span>
                            <input
                              type="number"
                              step={f.step ?? 5}
                              value={f.val}
                              onChange={(e) => updateEnemyField(eid, f.key, Number(e.target.value))}
                              className="px-1.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-white font-bold w-full"
                            />
                          </label>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: MAP + 20 STAGES + 3 LENGTH TIERS */}
          {tab === 'STAGES' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Map Global Settings */}
              <div className="voxel-panel p-3.5 rounded-xl bg-slate-950 flex flex-col gap-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-display font-bold text-sm text-amber-300">
                      Cấu Hình Chung Map {selectedMap.id}. {selectedMap.name}
                    </h4>
                    <p className="text-[11px] text-slate-300 mt-0.5">
                      {selectedMap.themeNote} · Kinh tế +{econ.energyPerSec}/s (Max {econ.maxEnergy}⚡)
                    </p>
                  </div>
                  {selectedMap.milestoneReward && (
                    <span className="px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-amber-200 text-[10px] font-bold shrink-0">
                      {selectedMap.milestoneReward === 'mid_relic'
                        ? 'Di vật cổ đại'
                        : 'Kho báu cổ đại'}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2.5 text-xs font-mono-num">
                  <label className="flex flex-col gap-1">
                    <span className="text-[10px] text-slate-400">Hệ số Máu Map (hpMult)</span>
                    <input
                      type="number"
                      step={0.1}
                      value={mapOv.hpMult ?? selectedMap.hpMult}
                      onChange={(e) => updateMapField('hpMult', Number(e.target.value))}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-rose-300 font-bold"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-[10px] text-slate-400">Hệ số Công Map (atkMult)</span>
                    <input
                      type="number"
                      step={0.1}
                      value={mapOv.atkMult ?? selectedMap.atkMult}
                      onChange={(e) => updateMapField('atkMult', Number(e.target.value))}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-orange-300 font-bold"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-[10px] text-slate-400">Máu Nhà Địch gốc (Màn 1)</span>
                    <input
                      type="number"
                      step={100}
                      value={mapOv.enemyBaseHp ?? selectedMap.enemyBaseHp}
                      onChange={(e) => updateMapField('enemyBaseHp', Number(e.target.value))}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-bold"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-[10px] text-slate-400">Tăng máu Nhà / màn (0.085 = +8.5%)</span>
                    <input
                      type="number"
                      step={0.01}
                      value={mapOv.hpGrowthPerSubStage ?? 0.085}
                      onChange={(e) => updateMapField('hpGrowthPerSubStage', Number(e.target.value))}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-bold"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-[10px] text-slate-400">Tăng HP & Công Quái / màn</span>
                    <input
                      type="number"
                      step={0.01}
                      value={mapOv.enemyStatGrowthPerSubStage ?? 0.045}
                      onChange={(e) =>
                        updateMapField('enemyStatGrowthPerSubStage', Number(e.target.value))
                      }
                      className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-bold"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-[10px] text-slate-400">Nhịp ra quái (&lt;1 nhanh hơn)</span>
                    <input
                      type="number"
                      step={0.05}
                      value={mapOv.spawnIntervalScale ?? 1}
                      onChange={(e) => updateMapField('spawnIntervalScale', Number(e.target.value))}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-bold"
                    />
                  </label>
                </div>
              </div>

              {/* Per-SubStage Override (1..20) */}
              <div className="voxel-panel p-3.5 rounded-xl bg-slate-950 flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-display font-bold text-sm text-sky-300">
                    Riêng Màn {selectedMap.id}-{selectedSubStage}
                  </h4>
                  <div className="flex flex-wrap gap-1">
                    {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setSelectedSubStage(n)}
                        className={`w-6 h-6 rounded text-[10px] font-mono-num font-bold cursor-pointer ${
                          selectedSubStage === n
                            ? 'bg-amber-400 text-slate-950'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3 Distance Tiers selector */}
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] text-slate-400 font-bold">
                    Cấp Độ Dài Chiến Trường (1 / 2 / 3)
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 1, label: '1. Bình thường (Thấy 2 nhà)' },
                        { id: 2, label: '2. Gần nhau (<1/2 đường)' },
                        { id: 3, label: '3. Xa gấp đôi (+Phóng rộng)' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updateSubStageField('distanceLevel', opt.id)}
                        className={`voxel-btn px-2 py-1.5 rounded-lg text-[10px] font-bold cursor-pointer ${
                          stagePreview.distanceLevel === opt.id
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs font-mono-num">
                  <label className="flex flex-col gap-0.5">
                    <span className="text-[10px] text-slate-400">HP Nhà Địch màn này</span>
                    <input
                      type="number"
                      step={100}
                      value={subOv.enemyBaseHp ?? stagePreview.enemyBaseHp}
                      onChange={(e) => updateSubStageField('enemyBaseHp', Number(e.target.value))}
                      className="px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 text-white font-bold"
                    />
                  </label>
                  <label className="flex flex-col gap-0.5">
                    <span className="text-[10px] text-slate-400">Hệ số Quái (1.0 = gốc)</span>
                    <input
                      type="number"
                      step={0.05}
                      value={subOv.enemyStatScale ?? stagePreview.enemyStatScale ?? 1}
                      onChange={(e) => updateSubStageField('enemyStatScale', Number(e.target.value))}
                      className="px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 text-white font-bold"
                    />
                  </label>
                  <label className="flex flex-col gap-0.5">
                    <span className="text-[10px] text-slate-400">Thưởng Vàng</span>
                    <input
                      type="number"
                      step={20}
                      value={subOv.rewardGold ?? stagePreview.rewardGold}
                      onChange={(e) => updateSubStageField('rewardGold', Number(e.target.value))}
                      className="px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 text-white font-bold"
                    />
                  </label>
                  <label className="flex flex-col gap-0.5">
                    <span className="text-[10px] text-slate-400">Thưởng Kim Cương</span>
                    <input
                      type="number"
                      step={5}
                      value={subOv.rewardDiamonds ?? stagePreview.rewardDiamonds}
                      onChange={(e) => updateSubStageField('rewardDiamonds', Number(e.target.value))}
                      className="px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 text-white font-bold"
                    />
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: ALLY UNITS */}
          {tab === 'UNITS' && (
            ALL_UNIT_IDS.length === 0 ? (
              <div className="voxel-panel p-6 rounded-2xl bg-slate-950 text-center flex flex-col items-center gap-2">
                <div className="font-display font-bold text-sm text-amber-300">
                  Chưa có nhân vật phe ta nào
                </div>
                <p className="text-xs text-slate-400 max-w-md">
                  Danh sách 10 nhân vật đã được dọn sạch để bạn thêm từng con theo thiết kế mới (bắt đầu từ LBom).
                </p>
              </div>
            ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {ALL_UNIT_IDS.map((uid) => {
                const base = UNIT_DEFINITIONS[uid];
                if (!base) return null;
                const ov = config.units[uid] ?? {};
                return (
                  <div
                    key={uid}
                    className="voxel-panel p-2.5 rounded-xl bg-slate-950 flex flex-col gap-2"
                  >
                    <div className="flex items-center gap-2">
                      <ChibiPortrait kind={uid} size={38} scale={0.38} animate={false} tierLevel={1001} />
                      <div className="min-w-0">
                        <div className="font-display font-bold text-xs text-white truncate">
                          {base.name}
                        </div>
                        <div className="text-[9px] text-amber-300 font-mono-num">
                          1★ → {base.maxStar}★
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 text-[10px] font-mono-num">
                      {[
                        { key: 'hp' as const, label: 'HP gốc', val: ov.hp ?? base.hp },
                        { key: 'damage' as const, label: 'Công gốc', val: ov.damage ?? base.damage },
                        { key: 'cost' as const, label: 'Khoáng', val: ov.cost ?? base.cost },
                        { key: 'cooldown' as const, label: 'Hồi(s)', val: ov.cooldown ?? base.cooldown, step: 0.1 },
                      ].map((f) => (
                        <label key={f.key} className="flex flex-col gap-0.5">
                          <span className="text-slate-400">{f.label}</span>
                          <input
                            type="number"
                            step={f.step ?? 5}
                            value={f.val}
                            onChange={(e) => updateUnitField(uid, f.key, Number(e.target.value))}
                            className="px-1.5 py-1 rounded bg-slate-900 border border-slate-700 text-white font-bold w-full"
                          />
                        </label>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}
