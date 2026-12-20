import { useId, type ReactNode } from "react";
import { PythonMark } from "./PythonMark";
import type { VisualStep } from "@/lib/visual-lessons";
import type { SelectedNodeInfo } from "@/components/visualiser/scenes/CoreBasicsScenes";

const ink = "#302b37";

function Platform({ x, y, scale, top, edge }: {
  x: number; y: number; scale: number; top: string; edge: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path fill="#422e1c" stroke="none" opacity=".13" transform="translate(2 20)"
        d="M-93 9Q-108 0-93-9L-12-50Q0-56 12-50L93-9Q108 0 93 9L12 50Q0 56-12 50Z" />
      <path fill={edge} d="M-101 0V12Q-101 18-93 22L-12 63Q0 69 12 63L93 22Q101 18 101 12V0Z" />
      <path fill={top} d="M-93 9Q-109 0-93-9L-12-50Q0-56 12-50L93-9Q109 0 93 9L12 50Q0 56-12 50Z" />
      <path fill="none" stroke="white" opacity=".8" strokeWidth="2.3" d="M-95 3L-10 46Q0 51 10 46L94 3" />
      <path fill={ink} stroke="none" opacity=".09" d="M-70 0L-5-34L68 1L5 35Z" />
    </g>
  );
}

function SourceFile() {
  return (
    <>
      <Platform x={123} y={198} scale={0.82} top="#e6dcff" edge="#afa0db" />
      <g transform="matrix(1 -.32 0 1 84 109)">
        <path fill="#ad9bd9" d="M0 0L-7-6Q-11-6-11 1V94Q-11 99-6 102L1 108L13 97V0Z" />
        <path fill="#d1bffa" d="M-9-5L-4-8H50L60 0L35 9L0 2Z" />
        <path fill="#fffcf6" d="M1 108Q-3 108-3 102V6Q-3 0 3 0H59L82 26V102Q82 108 76 108Z" />
        <path fill="#c5afea" d="M59 0V21Q59 26 64 26H82Z" />
        <path stroke="#8673bb" strokeWidth="4" d="M10 22H38M10 34H23M10 58H23" />
        <path stroke="#5e6474" strokeWidth="3.5" d="M32 34H60M16 46H33M43 46H67M32 58H50" />
        <rect x="9" y="70" width="45" height="26" rx="5" fill="#cab9fc" />
        <text x="31" y="89" fill={ink} textAnchor="middle" stroke="none" fontSize="19" fontWeight="700">.py</text>
      </g>
    </>
  );
}

function Interpreter({ running }: { running: boolean }) {
  return (
    <>
      <Platform x={380} y={183} scale={1.18} top="#ffebaf" edge="#e6b561" />
      <path fill="#b9a68d" d="M326 149V165L409 194L450 175V141Z" />
      <path fill="#e0d0b4" d="M410 84L467 57V146Q467 152 460 155L424 174L405 172Z" />
      <path fill="#fff8e5" d="M305 44L345 25Q351 22 361 25L459 53Q471 57 464 63L423 83Z" />
      <path fill="#f9eacb" d="M313 43L416 74Q427 77 427 88V165Q427 177 414 173L313 143Q301 139 301 129V52Q301 39 313 43Z" />
      <path fill="none" stroke="#fffaf1" strokeWidth="4" d="M306 128V53Q306 45 313 48L415 79Q422 81 422 90" />
      <g transform="matrix(1 .298 0 1 312 58)">
        <rect width="104" height="65" rx="10" fill="#b6a68e" />
        <rect x="4" y="4" width="96" height="57" rx="8" fill="#333748" />
        <path fill="#53566c" stroke="none" d="M6 40V13Q6 6 13 6H65L41 20Z" />
        <g transform="translate(31 11)"><PythonMark size={43} /></g>
        <path d="M75 48H84" className="terminal-cursor" strokeWidth="2.5" stroke="#fcf9ec" />
        <rect x="5" y="73" width="14" height="6" rx="2" strokeWidth="1.5" fill={running ? "#7ddfab" : "#fb9875"} />
        <path strokeWidth="4" d="M65 76H98" />
        <path strokeWidth="1.5" d="M26 75H39M26 78H35" />
      </g>
      {Array.from({ length: 5 }, (_, i) => (
        <path key={i} d={`M${436 + i * 5} ${121 - i * 2.45}v23`} strokeWidth="2.4" stroke="#655a53" />
      ))}
      <g transform="matrix(1 .308 -.95 .52 314 158)">
        <rect width="102" height="36" y="5" rx="5" fill="#c8b8a3" />
        <rect width="102" height="36" rx="5" fill="#fff8e8" />
        {Array.from({ length: 3 }, (_, row) =>
          Array.from({ length: 10 }, (_, col) => (
            <rect key={row * 10 + col} x={5 + 9.3 * col} y={4 + 7 * row} width="7.5" height="5.5" rx="1.5"
              fill={row === 0 && col === 0 ? "#fe9c71" : "#e6ddcf"} strokeWidth="1" />
          ))
        )}
        <rect x="26" y="25" width="47" height="6" rx="1.6" fill="#ded5c5" strokeWidth="1" />
      </g>
      <path fill="#fff8e8" d="M394 210Q389 205 397 200L408 194Q414 190 422 194Q434 199 425 206L412 213Q403 217 394 210Z" />
      <path fill="none" d="M407 195L420 201M413 198L418 195" strokeWidth="1.4" />
    </>
  );
}

function Terminal({ output }: { output: string }) {
  return (
    <>
      <Platform x={637} y={198} scale={0.82} top="#c1f1d9" edge="#7fbc9e" />
      <g transform="matrix(1 .25 0 1 566 96)">
        <path d="M7 0L17-8Q20-10 25-10H135Q146-10 146 0V79Q146 84 142 87L132 96Z" fill="#7cb89f" />
        <rect width="135" height="97" rx="9" fill="#abdfc8" />
        <path d="M135 21H0M132 3L141-5" />
        {[12, 24, 36].map((x, i) => <circle key={x} cx={x} cy="11" r="3.2" strokeWidth="1.4" fill={["#ff9875","#ffe291","#fcfafa"][i]} />)}
        <rect x="7" y="28" width="121" height="61" rx="5" strokeWidth="1.5" fill="#2e3941" />
        <path d="M19 41L27 48L19 55" fill="none" stroke="#9ee9c1" strokeWidth="3.5" />
        <path d="M35 55H48" fill="none" stroke="#fffbef" strokeWidth="3" className="terminal-cursor" />
        {output && <text x="16" y="76" fontSize="12" stroke="none" fontWeight="600" fill="#cbffdd">
          {Array.from(output).length > 14 ? Array.from(output).slice(0, 13).join("") + "…" : output}
        </text>}
      </g>
    </>
  );
}

const nodes = [
  { id: "source", x: 123, label: "Source code", value: "main.py", purpose: "This file holds your Python instructions. Edit the message in the guide to change what the program prints." },
  { id: "interpreter", x: 380, label: "Interpreter", value: "Python", purpose: "Python reads the file and runs each instruction. Here, it calls print() once." },
  { id: "output", x: 637, label: "Output", value: "Terminal", purpose: "This is where the message appears when print() runs." },
];

export function ExecutionScene({ step, inspect }: {
  step: VisualStep;
  inspect: (node: SelectedNodeInfo) => void;
}) {
  const id = useId();
  const intro = step.sceneState?.greeting !== undefined;
  const output = step.output === "—" ? "" : step.output;
  const illustrations: ReactNode[] = [<SourceFile key="file" />, <Interpreter key="pc" running={step.index > 0} />, <Terminal key="term" output={output} />];
  return (
    <svg viewBox="0 0 760 318" className="execution-scene" aria-label="Explore how Python runs a file"
      stroke={ink} strokeWidth="2.35" strokeLinejoin="round" strokeLinecap="round" fill="none">
      <defs>
        <marker id={id} markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
          <path d="M1 1L5 3.5L1 6" stroke="var(--ink)" strokeWidth="1.3" />
        </marker>
      </defs>
      <g stroke="var(--ink)" strokeWidth="2.1">
        <path d="M193 144 Q237 118 283 133" strokeDasharray="5 7" markerEnd={`url(#${id})`} />
        <path d="M485 125 Q520 112 550 145" strokeDasharray="5 7" markerEnd={`url(#${id})`} />
        <circle className="data-dot to-python" r="5.5" fill="#bba3f9" />
        <circle className="data-dot to-output" r="5.5" fill="#94d5ae" />
        <path fill="#ffd777" d="M222 60Q224 73 234 74Q224 76 222 89Q220 76 210 74Q220 73 222 60Z" />
        <path fill="#ccb2fc" d="M509 43Q511 53 518 54Q511 55 509 66Q507 55 500 54Q507 53 509 43Z" />
        <path d="M237 51V60M232 55H242M534 70V80M529 75H539" />
      </g>
      {nodes.map((node, i) => {
        const active = intro ? step.focusNodes.includes(node.id) : i === (output ? 2 : step.index ? 1 : 0);
        const select = () => inspect({
          ...node, code: step.codeSnippet, analogy: "",
          value: i === 2 ? output || "No output yet" : node.value,
          purpose: intro ? node.purpose : [step.codeSnippet, step.explanation, "The terminal shows text printed by your program."][i],
        });
        return (
          <g key={node.id} role="button" aria-label={`Inspect ${node.label}`} tabIndex={0}
            className="execution-node" data-active={active} onClick={select}
            onKeyDown={event => {
              if (event.key === "Enter" || event.key === " ") { event.preventDefault(); select(); }
            }}>
            <rect x={node.x - 99} y="35" width="198" height="265" fill="transparent" stroke="none" />
            <g className="node-art">{illustrations[i]}</g>
            <g className="node-tag" transform={`translate(${node.x} 288)`}>
              <rect x={i === 2 ? -49 : -74} y="-16" width={i === 2 ? 98 : 148} height="34" rx="17"
                fill={active ? ["#d7c7ff", "#ffe49d", "#bcf2d5"][i] : "#fffdf6"} strokeWidth="2" />
              <text y="7" textAnchor="middle" fontWeight="650" fontSize="17" fill={ink} stroke="none">{node.label}</text>
            </g>
          </g>
        );
      })}
    </svg>
  );
}
