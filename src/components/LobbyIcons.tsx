interface IconProps {
  className?: string;
}

/* ==================== MINECRAFT CURRENCY ICONS ==================== */

/** Minecraft Gold Ingot — classic voxel slanted bar with metallic amber facets */
export function MinecraftGoldIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" className={className} shapeRendering="crispEdges" aria-hidden="true">
      {/* Hard outer dark outline */}
      <path
        d="M11 6h12l2 2v2l2 2v6l-2 2v2l-2 2h-4v2H9l-2-2v-2l-2-2v-6l2-2V10l2-2h2V6z"
        fill="#0F172A"
      />
      {/* Deep bronze underside */}
      <path d="M7 18h14l2-2v4l-2 2H9l-2-2v-2z" fill="#92400E" />
      <path d="M9 22h10v2H9v-2z" fill="#78350F" />
      {/* Right side face */}
      <path d="M21 12h4v6l-2 2h-2v-8z" fill="#B45309" />
      <path d="M21 10h2v2h-2v-2z" fill="#D97706" />
      {/* Front bevel */}
      <path d="M7 14h14v4H7v-4z" fill="#F59E0B" />
      <path d="M9 16h10v2H9v-2z" fill="#D97706" />
      {/* Top sunlit gold plane */}
      <path d="M11 8h10v2h2v2h-2v2H9v-2H7v-2h4V8z" fill="#FACC15" />
      {/* Specular shine */}
      <path d="M11 9h7v2h-7V9z" fill="#FEF08A" />
      <path d="M10 11h4v2h-4v-2z" fill="#FEF9C3" />
      <path d="M18 11h2v2h-2v-2z" fill="#FDE047" />
      {/* Crisp glint pixel */}
      <rect x="13" y="9" width="2" height="2" fill="#FFFFFF" />
      <rect x="21" y="13" width="2" height="3" fill="#F59E0B" />
    </svg>
  );
}

/** Minecraft Diamond — faceted voxel cyan crystal with sharp white rim */
export function MinecraftDiamondIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" className={className} shapeRendering="crispEdges" aria-hidden="true">
      {/* Dark voxel outline */}
      <path
        d="M11 4h10l2 2h2l2 2v4l2 2v4l-2 2v2l-2 2h-2v2h-2v2h-6v-2h-2v-2H9v-2H7v-2H5v-4l2-2V8h2V6h2V4z"
        fill="#0F172A"
      />
      {/* Outer deep teal crystal */}
      <path d="M7 12h18v6h-2v2h-2v2h-2v2h-6v-2h-2v-2H9v-2H7v-6z" fill="#0891B2" />
      {/* Lower bright aqua facets */}
      <path d="M9 14h14v4h-2v2h-2v2h-6v-2h-2v-2H9v-4z" fill="#06B6D4" />
      <path d="M11 16h10v2h-2v2h-6v-2h-2v-2z" fill="#22D3EE" />
      {/* Upper diamond crown */}
      <path d="M11 6h10v2h2v2h2v2H7v-2h2V8h2V6z" fill="#22D3EE" />
      <path d="M11 8h10v2h2v2H9v-2h2V8z" fill="#67E8F9" />
      {/* Left/center bright specular facets */}
      <path d="M11 8h5v4h-5V8z" fill="#A5F3FC" />
      <path d="M10 10h2v2h-2v-2z" fill="#CFFAFE" />
      <path d="M11 12h4v4h-4v-4z" fill="#67E8F9" />
      <path d="M13 18h4v2h-4v-2z" fill="#A5F3FC" />
      {/* Pure white edge glint */}
      <rect x="12" y="8" width="3" height="2" fill="#FFFFFF" />
      <rect x="11" y="10" width="2" height="2" fill="#ECFEFF" />
      {/* Dark shadow corner */}
      <path d="M21 12h2v4h-2v-4z" fill="#0E7490" />
      <path d="M17 20h2v2h-2v-2z" fill="#0E7490" />
    </svg>
  );
}

/** Minecraft Netherite Ingot — heavy dark charcoal-plum metallic bar */
export function MinecraftNetheriteIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" className={className} shapeRendering="crispEdges" aria-hidden="true">
      {/* Dark outer silhouette */}
      <path
        d="M11 6h12l2 2v2l2 2v6l-2 2v2l-2 2h-4v2H9l-2-2v-2l-2-2v-6l2-2V10l2-2h2V6z"
        fill="#0F172A"
      />
      {/* Deep obsidian base */}
      <path d="M7 18h14l2-2v4l-2 2H9l-2-2v-2z" fill="#292524" />
      <path d="M9 22h10v2H9v-2z" fill="#1C1917" />
      {/* Right heavy edge */}
      <path d="M21 12h4v6l-2 2h-2v-8z" fill="#3B333B" />
      <path d="M21 10h2v2h-2v-2z" fill="#574A54" />
      {/* Front bevel */}
      <path d="M7 14h14v4H7v-4z" fill="#4B4047" />
      <path d="M9 16h10v2H9v-2z" fill="#382F36" />
      {/* Top brushed Netherite surface */}
      <path d="M11 8h10v2h2v2h-2v2H9v-2H7v-2h4V8z" fill="#6D5C66" />
      {/* Subtle ancient bronze-purple sheen */}
      <path d="M11 9h8v2h-8V9z" fill="#8D7A85" />
      <path d="M10 11h4v2h-4v-2z" fill="#A896A1" />
      <path d="M17 11h3v2h-3v-2z" fill="#7D6976" />
      {/* Crisp enchanted lavender-silver glint */}
      <rect x="12" y="9" width="2" height="2" fill="#E9D5FF" />
      <rect x="16" y="14" width="3" height="2" fill="#6B5865" />
    </svg>
  );
}

/* ==================== CUSTOM GAME-ART LOBBY BUTTON ICONS ==================== */

/** Đội hình: Voxel Iron Shield + Crossed Diamond Sword & Commander Crest */
export function LobbySquadIcon({ className = 'w-9 h-9' }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" className={className} shapeRendering="crispEdges" aria-hidden="true">
      {/* Diagonal Diamond Sword behind shield */}
      <path d="M28 4h6v6l-4 4-4-4 2-6z" fill="#0F172A" />
      <path d="M29 6h3v3l-4 4-2-2 3-5z" fill="#67E8F9" />
      <path d="M30 6h2v2l-2 2-1-1 1-3z" fill="#FFFFFF" />
      <path d="M7 29l5-5 4 4-5 5-4-4z" fill="#0F172A" />
      <path d="M9 30l3-3 2 2-3 3-2-2z" fill="#78350F" />
      <path d="M11 25l6 6-2 2-6-6 2-2z" fill="#F59E0B" />
      {/* Main Voxel Shield */}
      <path
        d="M10 9h20v14l-2 4-4 4-4 3-4-3-4-4-2-4V9z"
        fill="#0F172A"
      />
      <path d="M12 11h16v11l-2 3-6 5-6-5-2-3V11z" fill="#475569" />
      {/* Shield wood/iron quartering */}
      <path d="M14 13h12v9l-2 2-4 4-4-4-2-2v-9z" fill="#0284C7" />
      <path d="M14 13h6v7h-6v-7z" fill="#38BDF8" />
      <path d="M20 20h6v2l-2 2-4 4v-8z" fill="#0369A1" />
      {/* Helmet-style Gold Cross Emblem */}
      <rect x="18" y="13" width="4" height="14" fill="#FACC15" />
      <rect x="14" y="18" width="12" height="4" fill="#FACC15" />
      <rect x="18" y="13" width="2" height="5" fill="#FEF08A" />
      <rect x="14" y="18" width="5" height="2" fill="#FEF08A" />
      {/* Corner rivets */}
      <rect x="13" y="12" width="2" height="2" fill="#CBD5E1" />
      <rect x="25" y="12" width="2" height="2" fill="#CBD5E1" />
    </svg>
  );
}

/** Nâng cấp: Minecraft Iron Anvil with Rising Gold/Emerald Upgrade Arrow */
export function LobbyUpgradeIcon({ className = 'w-9 h-9' }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" className={className} shapeRendering="crispEdges" aria-hidden="true">
      {/* Rising power arrow */}
      <path d="M20 3l8 8h-4v7h-8v-7h-4l8-8z" fill="#0F172A" />
      <path d="M20 5l5 5h-3v7h-4v-7h-3l5-5z" fill="#FACC15" />
      <path d="M19 7h2v9h-2V7z" fill="#FEF9C3" />
      {/* Enchant sparks */}
      <rect x="9" y="11" width="3" height="3" fill="#A7F3D0" stroke="#0F172A" strokeWidth="1" />
      <rect x="29" y="9" width="3" height="3" fill="#FEF08A" stroke="#0F172A" strokeWidth="1" />
      {/* Minecraft Anvil */}
      <path d="M5 19h30v6h-5v3h-4v3h6v5H8v-5h6v-3h-4v-3H5v-6z" fill="#0F172A" />
      {/* Top anvil face */}
      <path d="M7 21h26v3H7v-3z" fill="#64748B" />
      <path d="M9 21h20v1.5H9V21z" fill="#CBD5E1" />
      {/* Anvil neck */}
      <path d="M12 24h16v3H12v-3z" fill="#334155" />
      <path d="M15 27h10v4H15v-4z" fill="#1E293B" />
      {/* Anvil base */}
      <path d="M10 31h20v3H10v-3z" fill="#475569" />
      <path d="M10 31h14v1.5H10V31z" fill="#94A3B8" />
      {/* Glint rune */}
      <rect x="18" y="25" width="4" height="3" fill="#34D399" />
    </svg>
  );
}

/** Chiêu mộ: Glowing Minecraft Treasure Chest & Nether Star Aura */
export function LobbySummonIcon({ className = 'w-9 h-9' }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" className={className} shapeRendering="crispEdges" aria-hidden="true">
      {/* Nether Star bursting above chest */}
      <path d="M20 2l3 6 6 3-6 3-3 6-3-6-6-3 6-3 3-6z" fill="#0F172A" />
      <path d="M20 4l2.2 5 5 2-5 2.2L20 18l-2.2-4.8-5-2.2 5-2L20 4z" fill="#FDE047" />
      <rect x="18" y="9" width="4" height="4" fill="#FFFFFF" />
      {/* Minecraft Wooden Chest */}
      <path d="M6 16h28v18H6V16z" fill="#0F172A" />
      {/* Chest lid */}
      <path d="M8 18h24v6H8v-6z" fill="#B45309" />
      <path d="M8 18h24v2H8v-2z" fill="#D97706" />
      {/* Chest lower body */}
      <path d="M8 25h24v7H8v-7z" fill="#92400E" />
      {/* Gold iron trim */}
      <rect x="8" y="23" width="24" height="2" fill="#0F172A" />
      <rect x="8" y="18" width="2" height="14" fill="#F59E0B" />
      <rect x="30" y="18" width="2" height="14" fill="#F59E0B" />
      {/* Glowing gap */}
      <rect x="10" y="23" width="20" height="2" fill="#FDE047" />
      {/* Latch */}
      <rect x="17" y="21" width="6" height="6" fill="#0F172A" />
      <rect x="18" y="22" width="4" height="4" fill="#E2E8F0" />
      <rect x="19" y="23" width="2" height="2" fill="#FFFFFF" />
      {/* Floating gem sparks */}
      <rect x="6" y="10" width="3" height="3" fill="#67E8F9" />
      <rect x="31" y="12" width="3" height="3" fill="#E879F9" />
    </svg>
  );
}

/** Nhiệm vụ: Minecraft Enchanted Quest Book & Ribbon Seal */
export function LobbyQuestsIcon({ className = 'w-9 h-9' }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" className={className} shapeRendering="crispEdges" aria-hidden="true">
      {/* Book shadow silhouette */}
      <path d="M7 7h24l2 2v24l-2 2H9l-2-2V7z" fill="#0F172A" />
      {/* Spine */}
      <path d="M9 9h5v22H9V9z" fill="#7C2D12" />
      <path d="M9 9h2v22H9V9z" fill="#9A3412" />
      {/* Front leather cover */}
      <path d="M14 9h16v22H14V9z" fill="#B45309" />
      {/* Cream parchment pages edge */}
      <path d="M29 11h2v20h-2V11z" fill="#FEF3C7" />
      <path d="M11 31h20v2H11v-2z" fill="#FDE68A" />
      {/* Cover gold border & crest */}
      <rect x="15" y="11" width="13" height="17" fill="#D97706" />
      <rect x="16" y="12" width="11" height="15" fill="#92400E" />
      {/* Quest checkmark scroll seal */}
      <rect x="17" y="14" width="9" height="9" fill="#FEF3C7" />
      <path d="M18.5 18.5l2 2 4-4" stroke="#16A34A" strokeWidth="2.5" fill="none" />
      {/* Red ribbon bookmark hanging out */}
      <path d="M21 27h6v10l-3-2.5L21 37V27z" fill="#0F172A" />
      <path d="M22 27h4v8l-2-1.8L22 35v-8z" fill="#DC2626" />
      <rect x="22" y="27" width="1.5" height="6" fill="#F87171" />
      {/* Gold clasp */}
      <rect x="28" y="18" width="4" height="5" fill="#0F172A" />
      <rect x="29" y="19" width="2" height="3" fill="#FACC15" />
    </svg>
  );
}

/** Cài đặt: Voxel Redstone Machine Block & Steel Gear */
export function LobbySettingsIcon({ className = 'w-9 h-9' }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" className={className} shapeRendering="crispEdges" aria-hidden="true">
      {/* Outer voxel gear teeth */}
      <path
        d="M16 4h8v4h4l4 4v4h4v8h-4v4l-4 4h-4v4h-8v-4h-4l-4-4v-4H4v-8h4v-4l4-4h4V4z"
        fill="#0F172A"
      />
      {/* Metallic iron gear rim */}
      <path
        d="M17 6h6v4h4l3 3v4h4v6h-4v4l-3 3h-4v4h-6v-4h-4l-3-3v-4H6v-6h4v-4l3-3h4V6z"
        fill="#64748B"
      />
      {/* Top light bevel */}
      <path d="M17 6h6v3h-6V6z" fill="#CBD5E1" />
      <path d="M10 13h4v4h-4v-4z" fill="#94A3B8" />
      <path d="M6 17h4v6H6v-6z" fill="#94A3B8" />
      <path d="M26 13h4v4h-4v-4z" fill="#475569" />
      <path d="M17 31h6v3h-6v-3z" fill="#334155" />
      {/* Inner recessed housing */}
      <rect x="13" y="13" width="14" height="14" fill="#0F172A" />
      <rect x="14" y="14" width="12" height="12" fill="#1E293B" />
      {/* Glowing Redstone core */}
      <rect x="16" y="16" width="8" height="8" fill="#DC2626" />
      <rect x="17" y="17" width="4" height="4" fill="#F87171" />
      <rect x="18" y="18" width="2" height="2" fill="#FECACA" />
      {/* Corner redstone dust pins */}
      <rect x="14" y="14" width="2" height="2" fill="#EF4444" />
      <rect x="24" y="14" width="2" height="2" fill="#EF4444" />
      <rect x="14" y="24" width="2" height="2" fill="#991B1B" />
      <rect x="24" y="24" width="2" height="2" fill="#991B1B" />
    </svg>
  );
}

/* ==================== HANDCRAFTED VOXEL GAME-ART UI ICONS ==================== */

/** Voxel Back Arrow (used in SubViewShell header) */
export function VoxelBackIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} shapeRendering="crispEdges" aria-hidden="true">
      <path d="M11 4h2v3h-2v2h7v6h-7v2h2v3h-2l-2-2H7v-2H5v-2H3v-4h2V8h2V6h2V4h2z" fill="#0F172A" />
      <path d="M11 6h1v4h6v4h-6v4h-1l-2-2H7v-2H5v-4h2V8h2V6h2z" fill="#FFFFFF" />
      <rect x="12" y="10" width="6" height="2" fill="#E2E8F0" />
      <rect x="8" y="8" width="2" height="2" fill="#FFFFFF" />
      <rect x="9" y="14" width="3" height="2" fill="#CBD5E1" />
    </svg>
  );
}

/** Voxel Crossed Swords (white blade game emblem for Chiến đấu & equipped badge) */
export function VoxelCrossedSwordsIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} shapeRendering="crispEdges" aria-hidden="true">
      {/* Dark voxel silhouettes */}
      <path
        d="M3 3h4v2h2v2h2v2h2V7h2V5h2V3h4v4h-2v2h-2v2h-2v2h2v2h2v2h2v4h-4v-2h-2v-2h-2v-2h-2v2H9v2H7v2H3v-4h2v-2h2v-2h2v-2H7V9H5V7H3V3z"
        fill="#0F172A"
      />
      {/* Right-to-left blade */}
      <path d="M18 4h2v2l-10 10-2-2L18 4z" fill="#FFFFFF" />
      <path d="M18 5h1v1l-8 8-1-1 8-8z" fill="#E2E8F0" />
      {/* Left-to-right blade */}
      <path d="M4 4h2l10 10-2 2L4 6V4z" fill="#FFFFFF" />
      {/* Hilts */}
      <rect x="4" y="14" width="4" height="2" fill="#FFFFFF" />
      <rect x="6" y="16" width="2" height="4" fill="#E2E8F0" />
      <rect x="16" y="14" width="4" height="2" fill="#FFFFFF" />
      <rect x="16" y="16" width="2" height="4" fill="#E2E8F0" />
      {/* Pommels */}
      <rect x="4" y="18" width="2" height="2" fill="#FFFFFF" />
      <rect x="18" y="18" width="2" height="2" fill="#FFFFFF" />
    </svg>
  );
}

/** Voxel 4-Point Nether Star (crisp white summon emblem for Chiêu mộ button) */
export function VoxelSummonStarIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} shapeRendering="crispEdges" aria-hidden="true">
      <path d="M10 2h4v4h2v2h2v2h4v4h-4v2h-2v2h-2v4h-4v-4H8v-2H6v-2H2v-4h4V8h2V6h2V2z" fill="#0F172A" />
      <path d="M11 4h2v5h2v2h5v2h-5v2h-2v5h-2v-5H9v-2H4v-2h5V9h2V4z" fill="#FFFFFF" />
      <rect x="10" y="10" width="4" height="4" fill="#E2E8F0" />
      <rect x="11" y="11" width="2" height="2" fill="#FFFFFF" />
      <rect x="4" y="4" width="2" height="2" fill="#FFFFFF" />
      <rect x="18" y="18" width="2" height="2" fill="#FFFFFF" />
    </svg>
  );
}

/** Voxel Iron Padlock (closed) */
export function VoxelLockIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" className={className} shapeRendering="crispEdges" aria-hidden="true">
      <path d="M6 2h8v2h2v4h2v10H2V8h2V4h2V2z" fill="#0F172A" />
      <path d="M7 4h6v4h-2V6H9v2H7V4z" fill="#CBD5E1" />
      <rect x="4" y="9" width="12" height="7" fill="#FFFFFF" />
      <rect x="4" y="14" width="12" height="2" fill="#CBD5E1" />
      <rect x="9" y="11" width="2" height="3" fill="#0F172A" />
    </svg>
  );
}

/** Voxel Iron Padlock (open) */
export function VoxelUnlockIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" className={className} shapeRendering="crispEdges" aria-hidden="true">
      <path d="M6 1h8v2h2v3h-4V4H8v4h10v10H2V8h4V1z" fill="#0F172A" />
      <path d="M7 2h6v3h-2V4H8v4H6V2h1z" fill="#CBD5E1" />
      <rect x="4" y="9" width="12" height="7" fill="#FFFFFF" />
      <rect x="4" y="14" width="12" height="2" fill="#CBD5E1" />
      <rect x="9" y="11" width="2" height="3" fill="#0F172A" />
    </svg>
  );
}

/** Voxel Up Arrow — Nạp vào đội hình */
export function VoxelDeployIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" className={className} shapeRendering="crispEdges" aria-hidden="true">
      <path d="M8 2h4v2h2v2h2v2h2v4h-4v6H6v-6H2V8h2V6h2V4h2V2z" fill="#0F172A" />
      <path d="M9 4h2v2h2v2h2v2h-3v6H8v-6H5V8h2V6h2V4z" fill="#FFFFFF" />
      <rect x="8" y="14" width="4" height="2" fill="#CBD5E1" />
    </svg>
  );
}

/** Voxel Down Arrow — Rút khỏi đội hình */
export function VoxelRecallIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" className={className} shapeRendering="crispEdges" aria-hidden="true">
      <path d="M6 2h8v6h4v4h-2v2h-2v2h-2v2H8v-2H6v-2H4v-2H2V8h4V2z" fill="#0F172A" />
      <path d="M8 4h4v6h3v2h-2v2h-2v2H9v-2H7v-2H5v-2h3V4z" fill="#FFFFFF" />
      <rect x="8" y="4" width="4" height="2" fill="#CBD5E1" />
    </svg>
  );
}

/** Voxel Twin-Chevron Boost — Nâng cấp */
export function VoxelUpgradeArrowIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" className={className} shapeRendering="crispEdges" aria-hidden="true">
      <path d="M8 2h4v2h2v2h2v4h-2v2h2v4H4v-4h2v-2H4V6h2V4h2V2z" fill="#0F172A" />
      <path d="M9 4h2v2h2v2h-2V7H9v1H7V6h2V4z" fill="#FFFFFF" />
      <path d="M9 9h2v2h2v2h2v1h-2v-1h-2v2H9v-2H7v1H5v-1h2v-2h2V9z" fill="#FFFFFF" />
    </svg>
  );
}

/** Voxel Cross Close (X) */
export function VoxelCloseIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" className={className} shapeRendering="crispEdges" aria-hidden="true">
      <path d="M3 3h4v2h2v2h2V5h2V3h4v4h-2v2h-2v2h2v2h2v4h-4v-2h-2v-2H9v2H7v2H3v-4h2v-2h2V9H5V7H3V3z" fill="#0F172A" />
      <path d="M5 5h2v2h2v2h2V7h2V5h2v2h-2v2h-2v2h2v2h2v2h-2v-2h-2v-2H9v2H7v2H5v-2h2v-2h2V9H7V7H5V5z" fill="#FFFFFF" />
    </svg>
  );
}

/** Voxel Directional Chevron (for horizontal card rail) */
export function VoxelChevronIcon({
  dir = 'right',
  className = 'w-5 h-5',
}: IconProps & { dir?: 'left' | 'right' }) {
  return (
    <svg
      viewBox="0 0 20 20"
      className={`${className} ${dir === 'left' ? 'scale-x-[-1]' : ''}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path d="M6 2h4v2h2v2h2v2h2v4h-2v2h-2v2h-2v2H6v-4h2v-2h2v-2h1v-2h-1V8H8V6H6V2z" fill="#0F172A" />
      <path d="M7 4h2v2h2v2h2v4h-2v2H9v2H7v-2h2v-2h2V8H9V6H7V4z" fill="#FFFFFF" />
    </svg>
  );
}

/** Voxel Checkmark (for selected cards) */
export function VoxelCheckIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" className={className} shapeRendering="crispEdges" aria-hidden="true">
      <path
        d="M15 3h3v4h-2v2h-2v2h-2v2h-2v2H8v2H6v-2H4v-2H2V9h4v2h2v-2h2V7h2V5h2V3h1z"
        fill="#0F172A"
      />
      <path d="M15 5h2v2h-2v2h-2v2h-2v2H9v2H7v-2H5v-2H4v-1h2v1h1v1h2v-2h2V9h2V7h2V5z" fill="#FFFFFF" />
    </svg>
  );
}

/* ==================== 8 HANDCRAFTED VOXEL UPGRADE CARD ICONS ==================== */

/** 1. Tốc độ sản xuất khoáng: Emerald/Diamond Ore Crystal + Rising Speed Bolt */
export function UpgradeMineralRateIcon({ className = 'w-14 h-14' }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" className={className} shapeRendering="crispEdges" aria-hidden="true">
      {/* Stone ore block base */}
      <rect x="6" y="28" width="36" height="14" fill="#0F172A" />
      <rect x="8" y="30" width="32" height="10" fill="#475569" />
      <rect x="8" y="30" width="32" height="3" fill="#64748B" />
      <rect x="14" y="34" width="6" height="4" fill="#334155" />
      <rect x="28" y="35" width="8" height="3" fill="#334155" />
      {/* Center glowing cyan crystal */}
      <path d="M18 6h12v6h2v18H16V12h2V6z" fill="#0F172A" />
      <rect x="20" y="8" width="8" height="20" fill="#06B6D4" />
      <rect x="20" y="10" width="4" height="14" fill="#67E8F9" />
      <rect x="21" y="10" width="2" height="6" fill="#FFFFFF" />
      {/* Side emerald crystals */}
      <path d="M9 16h9v14H9V16z" fill="#0F172A" />
      <rect x="11" y="18" width="5" height="10" fill="#10B981" />
      <rect x="11" y="18" width="2" height="6" fill="#6EE7B7" />
      <path d="M30 14h9v16h-9V14z" fill="#0F172A" />
      <rect x="32" y="16" width="5" height="12" fill="#22D3EE" />
      <rect x="32" y="16" width="2" height="6" fill="#A5F3FC" />
      {/* Speed chevron badge */}
      <path d="M34 4l8 8h-4v8h-8v-8h-4l8-8z" fill="#0F172A" />
      <path d="M34 6.5l5 5h-3v6.5h-4v-6.5h-3l5-5z" fill="#FACC15" />
      <rect x="33" y="9" width="2" height="7" fill="#FEF9C3" />
    </svg>
  );
}

/** 2. Kho chứa khoáng: Voxel Minecart / Vault overflowing with glowing cyan energy crystals */
export function UpgradeMineralCapIcon({ className = 'w-14 h-14' }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" className={className} shapeRendering="crispEdges" aria-hidden="true">
      {/* Overflowing cyan crystals */}
      <rect x="12" y="10" width="8" height="12" fill="#0F172A" />
      <rect x="14" y="12" width="4" height="8" fill="#22D3EE" />
      <rect x="14" y="12" width="2" height="4" fill="#CFFAFE" />
      <rect x="20" y="6" width="10" height="16" fill="#0F172A" />
      <rect x="22" y="8" width="6" height="12" fill="#06B6D4" />
      <rect x="22" y="8" width="3" height="8" fill="#67E8F9" />
      <rect x="23" y="9" width="2" height="3" fill="#FFFFFF" />
      <rect x="30" y="12" width="8" height="10" fill="#0F172A" />
      <rect x="32" y="14" width="4" height="6" fill="#38BDF8" />
      {/* Heavy iron minecart body */}
      <path d="M4 18h40v8l-4 14H8L4 26v-8z" fill="#0F172A" />
      <path d="M6 20h36v6l-3 12H9L6 26v-6z" fill="#64748B" />
      <rect x="6" y="20" width="36" height="4" fill="#94A3B8" />
      <rect x="10" y="26" width="28" height="10" fill="#334155" />
      {/* Energy gauge window */}
      <rect x="14" y="28" width="20" height="6" fill="#0F172A" />
      <rect x="16" y="30" width="16" height="2" fill="#22D3EE" />
      <rect x="16" y="30" width="8" height="2" fill="#A5F3FC" />
      {/* Wheels */}
      <rect x="10" y="38" width="8" height="6" fill="#0F172A" />
      <rect x="12" y="40" width="4" height="2" fill="#CBD5E1" />
      <rect x="30" y="38" width="8" height="6" fill="#0F172A" />
      <rect x="32" y="40" width="4" height="2" fill="#CBD5E1" />
    </svg>
  );
}

/** 3. Tốc độ hồi TNT: Golden Minecraft Clock + Mini TNT Fuse */
export function UpgradeTntCooldownIcon({ className = 'w-14 h-14' }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" className={className} shapeRendering="crispEdges" aria-hidden="true">
      {/* Golden clock outer frame */}
      <path d="M12 6h18v4h4v4h4v18h-4v4h-4v4H12v-4H8v-4H4V14h4v-4h4V6z" fill="#0F172A" />
      <path d="M14 8h14v4h4v4h4v14h-4v4h-4v4H14v-4h-4v-4H6V16h4v-4h4V8z" fill="#F59E0B" />
      <rect x="14" y="8" width="14" height="3" fill="#FEF08A" />
      {/* Inner dial */}
      <path d="M14 14h14v2h4v14h-4v2H14v-2h-4V16h4v-2z" fill="#1E293B" />
      <rect x="12" y="16" width="18" height="14" fill="#334155" />
      {/* Sun/moon voxel hands */}
      <rect x="20" y="16" width="2" height="8" fill="#FFFFFF" />
      <rect x="20" y="22" width="7" height="2" fill="#FACC15" />
      <rect x="19" y="21" width="4" height="4" fill="#FDE047" />
      {/* Mini TNT strapped at bottom right */}
      <rect x="28" y="26" width="16" height="16" fill="#0F172A" />
      <rect x="30" y="28" width="12" height="12" fill="#DC2626" />
      <rect x="30" y="32" width="12" height="4" fill="#F8FAFC" />
      <rect x="32" y="28" width="2" height="12" fill="#B91C1C" />
      <rect x="38" y="28" width="2" height="12" fill="#B91C1C" />
      {/* Lit spark on fuse */}
      <rect x="34" y="22" width="4" height="4" fill="#FACC15" stroke="#0F172A" strokeWidth="1" />
    </svg>
  );
}

/** 4. Sát thương TNT: Classic Minecraft TNT Block exploding with bright blast sparks */
export function UpgradeTntDamageIcon({ className = 'w-14 h-14' }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" className={className} shapeRendering="crispEdges" aria-hidden="true">
      {/* Explosive jagged blast aura */}
      <path d="M24 2l6 8 10-4-3 10 9 4-8 6 4 10-10-2-6 8-6-8-10 2 4-10-8-6 9-4-3-10 10 4 6-8z" fill="#0F172A" />
      <path d="M24 5l5 7 8-3-2 8 7 4-7 5 3 8-8-2-6 6-6-6-8 2 3-8-7-5 7-4-2-8 8 3 5-7z" fill="#F97316" />
      {/* TNT cube */}
      <rect x="11" y="13" width="26" height="24" fill="#0F172A" />
      <rect x="13" y="15" width="22" height="20" fill="#DC2626" />
      {/* Dark red stick stripes */}
      <rect x="16" y="15" width="3" height="20" fill="#991B1B" />
      <rect x="23" y="15" width="2" height="20" fill="#991B1B" />
      <rect x="29" y="15" width="3" height="20" fill="#991B1B" />
      {/* White label band */}
      <rect x="13" y="21" width="22" height="8" fill="#F8FAFC" />
      <text
        x="24"
        y="27.5"
        textAnchor="middle"
        fontSize="7"
        fontWeight="900"
        fill="#0F172A"
        fontFamily="monospace"
      >
        TNT
      </text>
      {/* Bright spark pixels */}
      <rect x="22" y="7" width="4" height="4" fill="#FEF08A" />
      <rect x="8" y="10" width="3" height="3" fill="#FDE047" />
      <rect x="37" y="11" width="3" height="3" fill="#FEF9C3" />
    </svg>
  );
}

/** 5. Máu nhà chính: Stone Brick Fortress Tower + Crimson Heart Shield */
export function UpgradeBaseHpIcon({ className = 'w-14 h-14' }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" className={className} shapeRendering="crispEdges" aria-hidden="true">
      {/* Castle battlements */}
      <path d="M6 8h10v6h4V8h8v6h4V8h10v34H6V8z" fill="#0F172A" />
      {/* Stone body */}
      <rect x="8" y="16" width="32" height="24" fill="#64748B" />
      <rect x="8" y="10" width="6" height="6" fill="#CBD5E1" />
      <rect x="21" y="10" width="6" height="6" fill="#CBD5E1" />
      <rect x="34" y="10" width="6" height="6" fill="#CBD5E1" />
      <rect x="8" y="16" width="32" height="4" fill="#94A3B8" />
      {/* Brick seams */}
      <rect x="16" y="20" width="2" height="6" fill="#334155" />
      <rect x="30" y="20" width="2" height="6" fill="#334155" />
      {/* Oak gate */}
      <rect x="18" y="28" width="12" height="12" fill="#0F172A" />
      <rect x="20" y="30" width="8" height="10" fill="#78350F" />
      <rect x="20" y="30" width="2" height="10" fill="#B45309" />
      {/* Prominent Voxel Heart Shield badge */}
      <path d="M27 22h16v10l-3 5-5 4-5-4-3-5V22z" fill="#0F172A" />
      <path d="M29 24h12v7l-2 4-4 3-4-3-2-4v-7z" fill="#EF4444" />
      <rect x="31" y="26" width="3" height="3" fill="#FCA5A5" />
      <rect x="34" y="29" width="3" height="3" fill="#B91C1C" />
    </svg>
  );
}

/** 6. Giới hạn kho thẻ: Minecraft Oak Chest with Diamond/Iron Lock & Plus Gem */
export function UpgradeStorageIcon({ className = 'w-14 h-14' }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" className={className} shapeRendering="crispEdges" aria-hidden="true">
      {/* Wooden chest outer silhouette */}
      <rect x="6" y="10" width="36" height="30" fill="#0F172A" />
      {/* Lid */}
      <rect x="8" y="12" width="32" height="11" fill="#D97706" />
      <rect x="8" y="12" width="32" height="3" fill="#FBBF24" />
      {/* Lower body */}
      <rect x="8" y="25" width="32" height="13" fill="#92400E" />
      <rect x="8" y="23" width="32" height="2" fill="#0F172A" />
      {/* Iron corner straps */}
      <rect x="8" y="12" width="3" height="26" fill="#B45309" />
      <rect x="37" y="12" width="3" height="26" fill="#B45309" />
      {/* Silver clasp */}
      <rect x="20" y="20" width="8" height="9" fill="#0F172A" />
      <rect x="22" y="22" width="4" height="5" fill="#E2E8F0" />
      <rect x="22" y="22" width="2" height="3" fill="#FFFFFF" />
      {/* Cyan Diamond Plus Badge (matching Diamond upgrade currency!) */}
      <rect x="31" y="28" width="14" height="14" fill="#0F172A" />
      <rect x="33" y="30" width="10" height="10" fill="#06B6D4" />
      <rect x="37" y="32" width="2" height="6" fill="#FFFFFF" />
      <rect x="35" y="34" width="6" height="2" fill="#FFFFFF" />
    </svg>
  );
}

/** 7. Sát thương tia sét: High-Voltage Cyan/Gold Jagged Voxel Lightning Strike */
export function UpgradeLightningDmgIcon({ className = 'w-14 h-14' }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" className={className} shapeRendering="crispEdges" aria-hidden="true">
      {/* Ground impact ring */}
      <rect x="10" y="36" width="28" height="6" fill="#0F172A" />
      <rect x="12" y="38" width="24" height="2" fill="#38BDF8" />
      {/* Main lightning silhouette */}
      <path d="M22 2h16l-6 14h8L18 42l4-16H12L22 2z" fill="#0F172A" />
      {/* Vivid electric bolt */}
      <path d="M24 5h10l-6 13h8L21 37l4-13H15L24 5z" fill="#FACC15" />
      <path d="M25 7h6l-5 11h5L23 32l3-10h-7l6-15z" fill="#FEF9C3" />
      {/* Cyan electric sparks */}
      <rect x="8" y="14" width="4" height="4" fill="#38BDF8" stroke="#0F172A" strokeWidth="1" />
      <rect x="36" y="26" width="4" height="4" fill="#67E8F9" stroke="#0F172A" strokeWidth="1" />
      <rect x="20" y="36" width="8" height="4" fill="#E0F2FE" />
    </svg>
  );
}

/** 8. Số lượng tia sét: Storm Cloud dropping Triple Parallel Voxel Lightning Bolts */
export function UpgradeLightningCountIcon({ className = 'w-14 h-14' }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" className={className} shapeRendering="crispEdges" aria-hidden="true">
      {/* Dark storm cloud */}
      <path d="M12 6h22v4h6v12H8V10h4V6z" fill="#0F172A" />
      <rect x="14" y="8" width="18" height="12" fill="#64748B" />
      <rect x="10" y="12" width="28" height="8" fill="#475569" />
      <rect x="14" y="8" width="14" height="3" fill="#CBD5E1" />
      {/* Left bolt */}
      <path d="M12 20h6l-2 8h4l-7 14 2-10h-4l1-12z" fill="#0F172A" />
      <path d="M13 22h3l-1.5 6h2.5L13 36l1.5-6h-2.5l1-8z" fill="#38BDF8" />
      {/* Center tall bolt */}
      <path d="M22 20h8l-3 9h5l-9 17 3-13h-5l1-13z" fill="#0F172A" />
      <path d="M23.5 22h4.5l-2.5 8h4l-6 11 2.2-9H22l1.5-10z" fill="#FACC15" />
      <rect x="24" y="24" width="2" height="6" fill="#FFFFFF" />
      {/* Right bolt */}
      <path d="M33 20h6l-2 8h4l-7 14 2-10h-4l1-12z" fill="#0F172A" />
      <path d="M34 22h3l-1.5 6h2.5L34 36l1.5-6h-2.5l1-8z" fill="#67E8F9" />
    </svg>
  );
}

/* ==================== 4 HANDCRAFTED VOXEL QUEST ICONS ==================== */

/** PvP Crossed Swords (vibrant diamond & ruby/gold blades with duel clash sparks) */
export function QuestPvpSwordsIcon({ className = 'w-11 h-11' }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" className={className} shapeRendering="crispEdges" aria-hidden="true">
      <rect x="18" y="18" width="12" height="12" fill="#F97316" opacity="0.35" />
      {/* Left sword (Ruby/Red) */}
      <path d="M6 6h9v3h3v3h3v3h3v3h3v3l-6 6-3-3-3-3-3-3-3-3-3-3V6z" fill="#0F172A" />
      <path d="M8 8h5l12 12-4 4L9 12V8z" fill="#F87171" />
      <path d="M8 8h3l11 11-2 2L8 9V8z" fill="#FECACA" />
      {/* Right sword (Diamond/Cyan) */}
      <path d="M33 6h9v9h-3v3h-3v3h-3v3h-3v3l-6-6 3-3 3-3 3-3 3-3 3-3V6z" fill="#0F172A" />
      <path d="M35 8h5v4L28 24l-4-4L35 8z" fill="#22D3EE" />
      <path d="M37 8h3v2L29 21l-2-2L37 8z" fill="#CFFAFE" />
      {/* Center clash spark */}
      <rect x="21" y="17" width="6" height="6" fill="#0F172A" />
      <rect x="22" y="18" width="4" height="4" fill="#FEF08A" />
      {/* Crossguards & hilts */}
      <rect x="10" y="28" width="10" height="4" fill="#FACC15" stroke="#0F172A" strokeWidth="1.5" />
      <rect x="8" y="32" width="6" height="8" fill="#78350F" stroke="#0F172A" strokeWidth="1.5" />
      <rect x="6" y="36" width="6" height="6" fill="#F59E0B" stroke="#0F172A" strokeWidth="1.5" />
      <rect x="28" y="28" width="10" height="4" fill="#FACC15" stroke="#0F172A" strokeWidth="1.5" />
      <rect x="34" y="32" width="6" height="8" fill="#78350F" stroke="#0F172A" strokeWidth="1.5" />
      <rect x="36" y="36" width="6" height="6" fill="#F59E0B" stroke="#0F172A" strokeWidth="1.5" />
      {/* Top duel sparks */}
      <rect x="22" y="4" width="4" height="5" fill="#FDE047" />
      <rect x="20" y="6" width="8" height="2" fill="#FEF9C3" />
    </svg>
  );
}

/** Daily Quest Board / Calendar (emerald header, parchment rows, glowing star seal) */
export function QuestDailyCalendarIcon({ className = 'w-11 h-11' }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" className={className} shapeRendering="crispEdges" aria-hidden="true">
      <rect x="12" y="4" width="6" height="8" fill="#0F172A" />
      <rect x="14" y="6" width="2" height="6" fill="#E2E8F0" />
      <rect x="30" y="4" width="6" height="8" fill="#0F172A" />
      <rect x="32" y="6" width="2" height="6" fill="#E2E8F0" />
      <rect x="6" y="8" width="36" height="34" fill="#0F172A" />
      <rect x="8" y="10" width="32" height="9" fill="#10B981" />
      <rect x="8" y="10" width="32" height="3" fill="#6EE7B7" />
      <rect x="8" y="19" width="32" height="21" fill="#FEF3C7" />
      <rect x="8" y="37" width="32" height="3" fill="#F59E0B" />
      <rect x="12" y="23" width="5" height="5" fill="#10B981" />
      <rect x="19" y="24" width="16" height="3" fill="#92400E" />
      <rect x="12" y="30" width="5" height="5" fill="#10B981" />
      <rect x="19" y="31" width="11" height="3" fill="#92400E" />
      <path d="M35 26l3 6 6 1-4 4 1 6-6-3-6 3 1-6-4-4 6-1 3-6z" fill="#0F172A" />
      <path d="M35 28.5l2 4.2 4.5.7-3.2 3.2.8 4.4-4.1-2.1-4.1 2.1.8-4.4-3.2-3.2 4.5-.7 2-4.2z" fill="#FACC15" />
    </svg>
  );
}

/** Map Clear Scroll (Minecraft biome treasure map with red flag pin) */
export function QuestMapFlagIcon({ className = 'w-11 h-11' }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" className={className} shapeRendering="crispEdges" aria-hidden="true">
      <rect x="6" y="8" width="36" height="32" fill="#0F172A" />
      <rect x="8" y="10" width="32" height="28" fill="#FDE68A" />
      <rect x="10" y="12" width="14" height="10" fill="#4ADE80" />
      <rect x="12" y="14" width="8" height="6" fill="#22C55E" />
      <rect x="26" y="22" width="12" height="14" fill="#38BDF8" />
      <rect x="28" y="24" width="8" height="10" fill="#0284C7" />
      <rect x="10" y="26" width="14" height="10" fill="#D97706" />
      <rect x="14" y="22" width="4" height="2" fill="#78350F" />
      <rect x="20" y="20" width="4" height="2" fill="#78350F" />
      <rect x="24" y="18" width="4" height="2" fill="#78350F" />
      <rect x="24" y="4" width="4" height="19" fill="#0F172A" />
      <rect x="25" y="6" width="2" height="15" fill="#E2E8F0" />
      <rect x="27" y="4" width="15" height="11" fill="#0F172A" />
      <rect x="28" y="6" width="12" height="7" fill="#EF4444" />
      <rect x="28" y="6" width="12" height="2" fill="#FCA5A5" />
    </svg>
  );
}

/** Account Level Up Badge (Amethyst/Gold XP Shield with golden crown & up arrow) */
export function QuestLevelBadgeIcon({ className = 'w-11 h-11' }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" className={className} shapeRendering="crispEdges" aria-hidden="true">
      <path d="M12 10h6v4h4V6h4v8h4v-4h6v10H12V10z" fill="#0F172A" />
      <rect x="14" y="12" width="4" height="6" fill="#FACC15" />
      <rect x="22" y="8" width="4" height="10" fill="#FEF08A" />
      <rect x="30" y="12" width="4" height="6" fill="#FACC15" />
      <path d="M8 16h32v14l-6 8-10 6-10-6-6-8V16z" fill="#0F172A" />
      <path d="M10 18h28v11l-5 7-9 5-9-5-5-7V18z" fill="#7C3AED" />
      <path d="M12 20h24v8l-4 6-8 4.5L16 34l-4-6v-8z" fill="#8B5CF6" />
      <rect x="12" y="20" width="24" height="3" fill="#C4B5FD" />
      <path d="M24 21l8 8h-5v8h-6v-8h-5l8-8z" fill="#0F172A" />
      <path d="M24 23.5l5 5h-3v6.5h-4v-6.5h-3l5-5z" fill="#FACC15" />
      <rect x="23" y="26" width="2" height="7" fill="#FEF9C3" />
    </svg>
  );
}


