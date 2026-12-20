"use client";

import React from "react";

export interface IsoNodeBaseProps {
  x: number;
  y: number;
  label: string;
  sublabel?: string;
  value?: string;
  active?: boolean;
  selected?: boolean;
  dimmed?: boolean;
  fill?: string;
  onClick?: () => void;
}

/** Subtle SVG isometric grid backdrop matching Designed-to-Scale */
export function IsometricGrid({ id = "iso-grid" }: { id?: string }) {
  return (
    <g aria-hidden="true">
      <defs>
        <pattern id={id} width="40" height="23.094" patternUnits="userSpaceOnUse">
          <path
            d="M 20 0 L 40 11.547 L 20 23.094 L 0 11.547 Z"
            fill="none"
            stroke="var(--grid)"
            strokeWidth="0.9"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} opacity="0.75" />
    </g>
  );
}

/** Core 2.5D Isometric Block with Top, Left, Right faces + crisp dark navy ink outline */
export function IsoBox({
  x,
  y,
  w = 112,
  h = 62,
  depth = 16,
  fill = "var(--pastel-variables)",
  sideFill,
  frontFill,
  stroke = "var(--border-strong)",
  active = false,
  selected = false,
  dimmed = false,
  dashed = false,
  onClick,
  children,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  depth?: number;
  fill?: string;
  sideFill?: string;
  frontFill?: string;
  stroke?: string;
  active?: boolean;
  selected?: boolean;
  dimmed?: boolean;
  dashed?: boolean;
  onClick?: () => void;
  children?: React.ReactNode;
}) {
  const dx = Math.round(depth * 0.55);
  const dy = Math.round(depth * 0.72);
  const effectiveStroke = selected || active ? "var(--primary)" : stroke;
  const sw = selected || active ? 2.4 : 1.5;

  return (
    <g
      onClick={onClick}
      style={{
        cursor: onClick ? "pointer" : "default",
        opacity: dimmed ? 0.42 : 1,
        transition: "opacity 220ms ease, transform 220ms ease",
      }}
      className={active ? "svg-float" : ""}
    >
      {/* Ground shadow */}
      <rect
        x={x + dx + 3}
        y={y + dy + 4}
        width={w}
        height={h}
        rx={10}
        fill="var(--navy)"
        opacity={active || selected ? 0.22 : 0.11}
      />

      {/* Active / Selected Pulse Ring */}
      {(active || selected) && (
        <rect
          x={x - 5}
          y={y - 5}
          width={w + 10}
          height={h + 10}
          rx={14}
          fill="none"
          stroke="var(--primary)"
          strokeWidth="2"
          className="svg-pulse-ring"
        />
      )}

      {/* Right extruded side face */}
      <path
        d={`M ${x + w} ${y + 6} L ${x + w + dx} ${y + 6 + dy} L ${x + w + dx} ${y + h - 6 + dy} L ${x + w} ${y + h - 6} Z`}
        fill={sideFill || fill}
        stroke={effectiveStroke}
        strokeWidth={sw}
        strokeLinejoin="round"
        opacity="0.78"
      />

      {/* Bottom extruded front face */}
      <path
        d={`M ${x + 6} ${y + h} L ${x + 6 + dx} ${y + h + dy} L ${x + w - 6 + dx} ${y + h + dy} L ${x + w - 6} ${y + h} Z`}
        fill={frontFill || fill}
        stroke={effectiveStroke}
        strokeWidth={sw}
        strokeLinejoin="round"
        opacity="0.62"
      />

      {/* Top main isometric face */}
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={10}
        fill={fill}
        stroke={effectiveStroke}
        strokeWidth={sw}
        strokeDasharray={dashed ? "5 4" : undefined}
      />

      {/* Subtle top bevel highlight */}
      <line
        x1={x + 10}
        y1={y + 3}
        x2={x + w - 10}
        y2={y + 3}
        stroke="#FFFFFF"
        strokeWidth="1.2"
        opacity="0.55"
        strokeLinecap="round"
      />

      {children}
    </g>
  );
}

/** 1. Isometric Laptop */
export function IsometricLaptop({ x, y, label = "Editor", active, onClick }: IsoNodeBaseProps) {
  return (
    <g onClick={onClick} style={{ cursor: onClick ? "pointer" : "default" }} className={active ? "svg-float" : ""}>
      <IsoBox x={x} y={y} w={106} h={58} depth={12} fill="#E2EEFF" active={active}>
        <rect x={x + 10} y={y + 9} width={86} height={36} rx={5} fill="#0F1E36" stroke="var(--border-strong)" strokeWidth="1.2" />
        <line x1={x + 16} y1={y + 18} x2={x + 66} y2={y + 18} stroke="#60A5FA" strokeWidth="2.5" strokeLinecap="round" />
        <line x1={x + 16} y1={y + 26} x2={x + 82} y2={y + 26} stroke="#93C5FD" strokeWidth="2" strokeLinecap="round" />
        <line x1={x + 16} y1={y + 34} x2={x + 54} y2={y + 34} stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
        <text x={x + 53} y={y + 53} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--text)">
          {label}
        </text>
      </IsoBox>
    </g>
  );
}

/** 2. Source Code Document */
export function SourceDocument({ x, y, label = "script.py", sublabel, active, selected, onClick }: IsoNodeBaseProps) {
  return (
    <IsoBox x={x} y={y} w={110} h={66} depth={12} fill="var(--card)" active={active} selected={selected} onClick={onClick}>
      <path d={`M ${x + 84} ${y} L ${x + 110} ${y + 18} L ${x + 84} ${y + 18} Z`} fill="var(--pastel-variables)" stroke="var(--border-strong)" strokeWidth="1.2" />
      <text x={x + 12} y={y + 20} fontSize="10.5" fontWeight="700" fill="var(--text)">{label}</text>
      <line x1={x + 12} y1={y + 31} x2={x + 76} y2={y + 31} stroke="var(--primary)" strokeWidth="2.2" strokeLinecap="round" />
      <line x1={x + 12} y1={y + 40} x2={x + 92} y2={y + 40} stroke="var(--text-secondary)" strokeWidth="2" strokeLinecap="round" />
      <line x1={x + 12} y1={y + 49} x2={x + 62} y2={y + 49} stroke="var(--text-secondary)" strokeWidth="2" strokeLinecap="round" />
      {sublabel && <text x={x + 12} y={y + 60} fontSize="9" fontWeight="600" fill="var(--primary)">{sublabel}</text>}
    </IsoBox>
  );
}

/** 3. Python Interpreter Engine */
export function PythonInterpreter({ x, y, label = "Python VM", sublabel = "Line by line", active, selected, onClick }: IsoNodeBaseProps) {
  return (
    <IsoBox x={x} y={y} w={122} h={68} depth={16} fill="var(--pastel-loops)" active={active} selected={selected} onClick={onClick}>
      <circle cx={x + 24} cy={y + 24} r={10} fill="#FFFFFF" stroke="var(--border-strong)" strokeWidth="1.5" />
      <path d={`M ${x + 20} ${y + 24} L ${x + 23} ${y + 27} L ${x + 29} ${y + 20}`} fill="none" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" />
      <text x={x + 42} y={y + 27} fontSize="11.5" fontWeight="800" fill="var(--text)">{label}</text>
      <text x={x + 61} y={y + 48} textAnchor="middle" fontSize="10" fontWeight="600" fill="var(--text-secondary)">{sublabel}</text>
    </IsoBox>
  );
}

/** 4. Memory Block */
export function MemoryBlock({ x, y, label, value, sublabel, active, selected, fill = "var(--pastel-memory)", onClick }: IsoNodeBaseProps) {
  return (
    <IsoBox x={x} y={y} w={116} h={64} depth={15} fill={fill} active={active} selected={selected} onClick={onClick}>
      <text x={x + 58} y={y + 18} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--text-secondary)">
        {label}
      </text>
      <text x={x + 58} y={y + 40} textAnchor="middle" fontSize="15" fontWeight="800" fill="var(--text)">
        {value ?? "—"}
      </text>
      {sublabel && (
        <text x={x + 58} y={y + 56} textAnchor="middle" fontSize="9" fontWeight="600" fill="var(--primary)">
          {sublabel}
        </text>
      )}
    </IsoBox>
  );
}

/** 5. Variable Container / Label Tag */
export function VariableNode({ x, y, label, value, sublabel, active, selected, onClick }: IsoNodeBaseProps) {
  return (
    <IsoBox x={x} y={y} w={104} h={56} depth={12} fill="var(--pastel-variables)" active={active} selected={selected} onClick={onClick}>
      <rect x={x + 8} y={y + 7} width={88} height={16} rx={5} fill="var(--card)" stroke="var(--border-strong)" strokeWidth="1" />
      <text x={x + 52} y={y + 18} textAnchor="middle" fontSize="10" fontWeight="800" fill="var(--primary)">
        {label}
      </text>
      <text x={x + 52} y={y + 41} textAnchor="middle" fontSize="13.5" fontWeight="800" fill="var(--text)">
        {value ?? "?"}
      </text>
      {sublabel && (
        <text x={x + 52} y={y + 52} textAnchor="middle" fontSize="8.5" fill="var(--text-secondary)">
          {sublabel}
        </text>
      )}
    </IsoBox>
  );
}

/** 6. Number Block */
export function NumberBlock({ x, y, label, value, active, selected, dimmed, fill = "var(--pastel-variables)", onClick }: IsoNodeBaseProps) {
  return (
    <IsoBox x={x} y={y} w={62} h={46} depth={11} fill={fill} active={active} selected={selected} dimmed={dimmed} onClick={onClick}>
      <text x={x + 31} y={y + 26} textAnchor="middle" fontSize="14" fontWeight="800" fill="var(--text)">
        {value ?? label}
      </text>
      <text x={x + 31} y={y + 39} textAnchor="middle" fontSize="8.5" fontWeight="600" fill="var(--text-secondary)">
        {label}
      </text>
    </IsoBox>
  );
}

/** 7. String Character Tile (shows +index top, char center, -index bottom) */
export function StringTile({
  x,
  y,
  char,
  posIdx,
  negIdx,
  active,
  selected,
  dimmed,
  onClick,
}: {
  x: number;
  y: number;
  char: string;
  posIdx: number;
  negIdx: number;
  active?: boolean;
  selected?: boolean;
  dimmed?: boolean;
  onClick?: () => void;
}) {
  return (
    <g>
      <text x={x + 24} y={y - 7} textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--primary)">
        {posIdx}
      </text>
      <IsoBox
        x={x}
        y={y}
        w={48}
        h={48}
        depth={10}
        fill={selected ? "var(--pastel-conditions)" : "var(--pastel-variables)"}
        active={active}
        selected={selected}
        dimmed={dimmed}
        onClick={onClick}
      >
        <text x={x + 24} y={y + 30} textAnchor="middle" fontSize="16" fontWeight="800" fill="var(--text)">
          {char === " " ? "␣" : char}
        </text>
      </IsoBox>
      <text x={x + 24} y={y + 68} textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--text-secondary)">
        {negIdx}
      </text>
    </g>
  );
}

/** 8. Boolean Switch */
export function BooleanSwitch({ x, y, label, isTrue, active, onClick }: { x: number; y: number; label: string; isTrue: boolean; active?: boolean; onClick?: () => void }) {
  return (
    <IsoBox
      x={x}
      y={y}
      w={110}
      h={50}
      depth={10}
      fill={isTrue ? "var(--pastel-lists)" : "var(--pastel-exceptions)"}
      active={active}
      onClick={onClick}
    >
      <text x={x + 55} y={y + 20} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--text-secondary)">{label}</text>
      <text x={x + 55} y={y + 38} textAnchor="middle" fontSize="13" fontWeight="800" fill="var(--text)">
        {isTrue ? "TRUE" : "FALSE"}
      </text>
    </IsoBox>
  );
}

/** 9. List Container Cell */
export function ListContainer({ x, y, index, value, active, fill = "var(--pastel-lists)", onClick }: { x: number; y: number; index: number; value: string; active?: boolean; fill?: string; onClick?: () => void }) {
  return (
    <IsoBox x={x} y={y} w={68} h={52} depth={12} fill={fill} active={active} onClick={onClick}>
      <text x={x + 34} y={y + 16} textAnchor="middle" fontSize="9" fontWeight="700" fill="var(--text-secondary)">
        [{index}]
      </text>
      <text x={x + 34} y={y + 37} textAnchor="middle" fontSize="13" fontWeight="800" fill="var(--text)">
        {value}
      </text>
    </IsoBox>
  );
}

/** 10. Tuple Container (Locked Immutable) */
export function TupleContainer({ x, y, items, label = "tuple (immutable)", active, onClick }: { x: number; y: number; items: string[]; label?: string; active?: boolean; onClick?: () => void }) {
  return (
    <IsoBox x={x} y={y} w={Math.max(180, items.length * 64 + 30)} h={72} depth={14} fill="var(--pastel-objects)" active={active} onClick={onClick}>
      <text x={x + 14} y={y + 18} fontSize="10" fontWeight="700" fill="var(--text)">🔒 {label}</text>
      {items.map((it, idx) => (
        <g key={idx}>
          <rect x={x + 14 + idx * 62} y={y + 26} width={54} height={34} rx={7} fill="var(--card)" stroke="var(--border-strong)" strokeWidth="1.2" />
          <text x={x + 41 + idx * 62} y={y + 47} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--text)">{it}</text>
        </g>
      ))}
    </IsoBox>
  );
}

/** 11. Dictionary Cabinet */
export function DictionaryCabinet({ x, y, label = "dict {}", entries, activeKey, onClick }: { x: number; y: number; label?: string; entries: Array<{ key: string; value: string }>; activeKey?: string; onClick?: () => void }) {
  const height = Math.max(76, 36 + entries.length * 26);
  return (
    <IsoBox x={x} y={y} w={196} h={height} depth={16} fill="var(--pastel-memory)" onClick={onClick}>
      <text x={x + 14} y={y + 20} fontSize="11" fontWeight="800" fill="var(--text)">{label}</text>
      {entries.slice(0, 6).map((e, i) => {
        const isHit = e.key === activeKey;
        return (
          <g key={e.key}>
            <rect
              x={x + 12}
              y={y + 28 + i * 26}
              width={172}
              height={22}
              rx={6}
              fill={isHit ? "var(--pastel-conditions)" : "var(--card)"}
              stroke={isHit ? "var(--primary)" : "var(--border-strong)"}
              strokeWidth={isHit ? 1.8 : 1.1}
            />
            <text x={x + 22} y={y + 43 + i * 26} fontSize="11" fontWeight="700" fill="var(--primary)">{e.key}</text>
            <text x={x + 174} y={y + 43 + i * 26} textAnchor="end" fontSize="11" fontWeight="800" fill="var(--text)">{e.value}</text>
          </g>
        );
      })}
    </IsoBox>
  );
}

/** 12. Set Venn Container */
export function SetVennContainer({ x, y, labelA, labelB, onlyA, both, onlyB }: { x: number; y: number; labelA: string; labelB: string; onlyA: string[]; both: string[]; onlyB: string[] }) {
  return (
    <g>
      <circle cx={x + 95} cy={y + 85} r={74} fill="var(--pastel-variables)" fillOpacity="0.6" stroke="var(--border-strong)" strokeWidth="2" />
      <circle cx={x + 185} cy={y + 85} r={74} fill="var(--pastel-lists)" fillOpacity="0.6" stroke="var(--border-strong)" strokeWidth="2" />
      <text x={x + 58} y={y + 28} textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--text)">{labelA}</text>
      <text x={x + 222} y={y + 28} textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--text)">{labelB}</text>
      <text x={x + 60} y={y + 86} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--text)">{onlyA.join(", ") || "—"}</text>
      <text x={x + 140} y={y + 86} textAnchor="middle" fontSize="12.5" fontWeight="800" fill="var(--primary)">{both.join(", ") || "—"}</text>
      <text x={x + 220} y={y + 86} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--text)">{onlyB.join(", ") || "—"}</text>
    </g>
  );
}

/** 13. Function Processing Machine */
export function FunctionMachine({ x, y, label, sublabel, value, active, selected, onClick }: IsoNodeBaseProps) {
  return (
    <IsoBox x={x} y={y} w={176} h={84} depth={18} fill="var(--pastel-functions)" active={active} selected={selected} onClick={onClick}>
      <rect x={x + 14} y={y + 10} width={148} height={22} rx={6} fill="var(--card)" stroke="var(--border-strong)" strokeWidth="1.2" />
      <text x={x + 88} y={y + 25} textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--primary)">{label}</text>
      <text x={x + 88} y={y + 50} textAnchor="middle" fontSize="13.5" fontWeight="800" fill="var(--text)">{value || "processing..."}</text>
      {sublabel && <text x={x + 88} y={y + 70} textAnchor="middle" fontSize="9.5" fontWeight="600" fill="var(--text-secondary)">{sublabel}</text>}
    </IsoBox>
  );
}

/** 14. Call Stack Frame */
export function CallStackFrame({ x, y, label, sublabel, isTop, isBase, onClick }: { x: number; y: number; label: string; sublabel: string; isTop?: boolean; isBase?: boolean; onClick?: () => void }) {
  return (
    <IsoBox
      x={x}
      y={y}
      w={210}
      h={44}
      depth={12}
      fill={isBase ? "var(--pastel-conditions)" : isTop ? "var(--pastel-functions)" : "var(--pastel-variables)"}
      active={isTop}
      onClick={onClick}
    >
      <text x={x + 14} y={y + 20} fontSize="12" fontWeight="800" fill="var(--text)">{label}</text>
      <text x={x + 14} y={y + 35} fontSize="10" fontWeight="600" fill="var(--text-secondary)">{sublabel}</text>
    </IsoBox>
  );
}

/** 15. Class Blueprint (dashed architectural blueprint) */
export function ClassBlueprint({ x, y, label, sublabel, active, selected, onClick }: IsoNodeBaseProps) {
  return (
    <IsoBox x={x} y={y} w={174} h={74} depth={12} fill="var(--pastel-objects)" active={active} selected={selected} dashed onClick={onClick}>
      <text x={x + 87} y={y + 21} textAnchor="middle" fontSize="9.5" fontWeight="800" fill="var(--primary)">CLASS BLUEPRINT</text>
      <text x={x + 87} y={y + 42} textAnchor="middle" fontSize="13.5" fontWeight="800" fill="var(--text)">{label}</text>
      {sublabel && <text x={x + 87} y={y + 60} textAnchor="middle" fontSize="10" fontWeight="600" fill="var(--text-secondary)">{sublabel}</text>}
    </IsoBox>
  );
}

/** 16. Object Instance */
export function ObjectInstance({ x, y, label, attrs, isSelf, active, onClick }: { x: number; y: number; label: string; attrs: Array<[string, string]>; isSelf?: boolean; active?: boolean; onClick?: () => void }) {
  const h = Math.max(66, 36 + attrs.length * 18);
  return (
    <IsoBox
      x={x}
      y={y}
      w={156}
      h={h}
      depth={14}
      fill={isSelf ? "var(--pastel-conditions)" : "var(--pastel-variables)"}
      active={active}
      onClick={onClick}
    >
      <text x={x + 12} y={y + 20} fontSize="11.5" fontWeight="800" fill="var(--text)">
        {label} {isSelf ? "(self)" : ""}
      </text>
      <line x1={x + 10} y1={y + 26} x2={x + 146} y2={y + 26} stroke="var(--border-strong)" strokeWidth="1" opacity="0.3" />
      {attrs.map(([k, v], i) => (
        <text key={k} x={x + 12} y={y + 42 + i * 17} fontSize="10.5" fontWeight="600" fill="var(--text)">
          .{k} = {v}
        </text>
      ))}
    </IsoBox>
  );
}

/** 17. Inheritance Relationship Connector */
export function InheritanceLink({ x1, y1, x2, y2, active, label }: { x1: number; y1: number; x2: number; y2: number; active?: boolean; label?: string }) {
  return (
    <g>
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={active ? "var(--primary)" : "var(--border-strong)"}
        strokeWidth={active ? 2.6 : 1.6}
        className={active ? "svg-flow" : ""}
      />
      <polygon
        points={`${x2},${y2} ${x2 - 6},${y2 + 10} ${x2 + 6},${y2 + 10}`}
        fill="var(--card)"
        stroke={active ? "var(--primary)" : "var(--border-strong)"}
        strokeWidth="1.6"
      />
      {label && (
        <text x={(x1 + x2) / 2 + 6} y={(y1 + y2) / 2} fontSize="9.5" fontWeight="700" fill="var(--primary)">
          {label}
        </text>
      )}
    </g>
  );
}

/** 18. Condition Gate */
export function ConditionGate({ x, y, label, sublabel, result, active, dimmed, onClick }: { x: number; y: number; label: string; sublabel?: string; result?: "true" | "false" | "idle"; active?: boolean; dimmed?: boolean; onClick?: () => void }) {
  const fill =
    result === "true"
      ? "var(--pastel-lists)"
      : result === "false"
      ? "var(--pastel-exceptions)"
      : "var(--pastel-conditions)";
  return (
    <IsoBox x={x} y={y} w={132} h={60} depth={14} fill={fill} active={active} dimmed={dimmed} onClick={onClick}>
      <text x={x + 66} y={y + 24} textAnchor="middle" fontSize="11.5" fontWeight="800" fill="var(--text)">{label}</text>
      <text x={x + 66} y={y + 44} textAnchor="middle" fontSize="10" fontWeight="700" fill={result === "true" ? "var(--success)" : result === "false" ? "var(--error)" : "var(--text-secondary)"}>
        {sublabel || (result === "true" ? "TRUE ✓" : result === "false" ? "FALSE ✕" : "check")}
      </text>
    </IsoBox>
  );
}

/** 19. Loop Track Node */
export function LoopTrackNode({ x, y, label, sublabel, active, onClick }: IsoNodeBaseProps) {
  return (
    <IsoBox x={x} y={y} w={134} h={62} depth={14} fill="var(--pastel-loops)" active={active} onClick={onClick}>
      <text x={x + 67} y={y + 25} textAnchor="middle" fontSize="12" fontWeight="800" fill="var(--text)">{label}</text>
      {sublabel && <text x={x + 67} y={y + 45} textAnchor="middle" fontSize="10" fontWeight="600" fill="var(--primary)">{sublabel}</text>}
    </IsoBox>
  );
}

/** 20. Exception Warning Node */
export function ExceptionWarning({ x, y, label, sublabel, active, onClick }: IsoNodeBaseProps) {
  return (
    <IsoBox x={x} y={y} w={136} h={62} depth={14} fill="var(--pastel-exceptions)" active={active} onClick={onClick}>
      <text x={x + 68} y={y + 24} textAnchor="middle" fontSize="11.5" fontWeight="800" fill="var(--error)">⚠ {label}</text>
      {sublabel && <text x={x + 68} y={y + 44} textAnchor="middle" fontSize="10" fontWeight="600" fill="var(--text)">{sublabel}</text>}
    </IsoBox>
  );
}

/** 21. File Storage Node */
export function FileStorageNode({ x, y, label = "data.txt", sublabel, active, onClick }: IsoNodeBaseProps) {
  return (
    <IsoBox x={x} y={y} w={130} h={66} depth={16} fill="var(--pastel-output)" active={active} onClick={onClick}>
      <text x={x + 65} y={y + 25} textAnchor="middle" fontSize="11.5" fontWeight="800" fill="var(--text)">{label}</text>
      {sublabel && <text x={x + 65} y={y + 46} textAnchor="middle" fontSize="10" fontWeight="600" fill="var(--text-secondary)">{sublabel}</text>}
    </IsoBox>
  );
}

/** 22. Module Package */
export function ModulePackage({ x, y, label = "math", sublabel, active, onClick }: IsoNodeBaseProps) {
  return (
    <IsoBox x={x} y={y} w={128} h={64} depth={16} fill="var(--pastel-functions)" active={active} onClick={onClick}>
      <text x={x + 64} y={y + 24} textAnchor="middle" fontSize="11.5" fontWeight="800" fill="var(--text)">pkg: {label}</text>
      {sublabel && <text x={x + 64} y={y + 45} textAnchor="middle" fontSize="9.5" fontWeight="600" fill="var(--primary)">{sublabel}</text>}
    </IsoBox>
  );
}

/** 23. Terminal Output Console */
export function TerminalOutput({ x, y, w = 136, h = 64, label = "Terminal", value, active, onClick }: IsoNodeBaseProps & { w?: number; h?: number }) {
  return (
    <IsoBox x={x} y={y} w={w} h={h} depth={14} fill="var(--pastel-output)" active={active} onClick={onClick}>
      <rect x={x + 8} y={y + 20} width={w - 16} height={h - 28} rx={6} fill="#0F1E36" />
      <text x={x + 12} y={y + 15} fontSize="9.5" fontWeight="800" fill="var(--text)">{label}</text>
      <text x={x + 16} y={y + 42} fontSize="12" fontWeight="700" fill="#5EEAD4">
        {value ? `> ${value}` : "> ..."}
      </text>
    </IsoBox>
  );
}

/** 24 & 25. Animated Connector + Animated Data Token */
export function AnimatedConnector({
  id,
  d,
  active,
  dashed,
  label,
  labelX,
  labelY,
  tokenValue,
  tokenColor = "var(--pastel-conditions)",
  durationSec = 0.85,
}: {
  id: string;
  d: string;
  active?: boolean;
  dashed?: boolean;
  label?: string;
  labelX?: number;
  labelY?: number;
  tokenValue?: string;
  tokenColor?: string;
  durationSec?: number;
}) {
  return (
    <g>
      <path
        id={id}
        d={d}
        fill="none"
        stroke={active ? "var(--primary)" : "var(--border)"}
        strokeWidth={active ? 2.5 : 1.7}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={dashed ? "5 4" : undefined}
        className={active && !dashed ? "svg-flow" : ""}
      />
      {active && tokenValue !== undefined && (
        <AnimatedDataToken pathD={d} value={tokenValue} color={tokenColor} durationSec={durationSec} />
      )}
      {label && labelX !== undefined && labelY !== undefined && (
        <g transform={`translate(${labelX}, ${labelY})`}>
          <rect
            x={-28}
            y={-10}
            width={56}
            height={18}
            rx={6}
            fill="var(--card)"
            stroke={active ? "var(--primary)" : "var(--border)"}
            strokeWidth="1.1"
          />
          <text
            textAnchor="middle"
            y="2.5"
            fontSize="9.5"
            fontWeight="700"
            fill={active ? "var(--primary)" : "var(--text-secondary)"}
          >
            {label}
          </text>
        </g>
      )}
    </g>
  );
}

export function AnimatedDataToken({
  pathD,
  value,
  color = "var(--pastel-conditions)",
  durationSec = 0.9,
}: {
  pathD: string;
  value?: string;
  color?: string;
  durationSec?: number;
}) {
  return (
    <g>
      <circle r={value && value.length <= 4 ? 11 : 7} fill={color} stroke="var(--border-strong)" strokeWidth="1.6">
        <animateMotion dur={`${durationSec}s`} repeatCount="indefinite" path={pathD} />
      </circle>
      {value && value.length <= 4 && (
        <text textAnchor="middle" y="3.5" fontSize="9.5" fontWeight="800" fill="#10233F">
          {value}
          <animateMotion dur={`${durationSec}s`} repeatCount="indefinite" path={pathD} />
        </text>
      )}
    </g>
  );
}
