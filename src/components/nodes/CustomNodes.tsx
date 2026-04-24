import { Handle, Position, type NodeProps } from "@xyflow/react";
import type { StartNodeData, TaskNodeData, ApprovalNodeData, AutomatedStepNodeData, EndNodeData } from "../../types/workflow";
import { useWorkflowStore } from "../../store/workflowStore";

const NODE_STYLES: Record<string, { color: string; bg: string; border: string; icon: string }> = {
  startNode:         { color: "#2d7a4f", bg: "#f0faf4", border: "#b6dfc7", icon: "⬤" },
  taskNode:          { color: "#7c5c1e", bg: "#fffbf3", border: "#e8d4a8", icon: "▣" },
  approvalNode:      { color: "#4a3a8a", bg: "#f5f3ff", border: "#cdc8f0", icon: "◈" },
  automatedStepNode: { color: "#1a5f8a", bg: "#f0f8ff", border: "#b3d9f0", icon: "◎" },
  endNode:           { color: "#8a2020", bg: "#fff5f5", border: "#f0c0c0", icon: "■" },
};

function NodeShell({
  id, selected, type, label, subtitle,
  hasTarget = true, hasSource = true,
}: {
  id: string; selected: boolean; type: string;
  label: string; subtitle?: string;
  hasTarget?: boolean; hasSource?: boolean;
}) {
  const { setSelectedNode, deleteNode } = useWorkflowStore();
  const s = NODE_STYLES[type] ?? { color: "#555", bg: "#fafafa", border: "#ddd", icon: "?" };

  return (
    <div
      onClick={() => setSelectedNode(id)}
      style={{
        width: 210,
        background: selected ? s.bg : "#ffffff",
        border: selected ? `2px solid ${s.color}` : `1.5px solid ${s.border}`,
        borderRadius: 10,
        padding: "11px 13px",
        cursor: "pointer",
        boxShadow: selected
          ? `0 0 0 3px ${s.color}18, 0 4px 16px ${s.color}14`
          : "0 1px 4px #0000000d, 0 2px 8px #0000000a",
        transition: "all 0.15s",
        position: "relative",
        fontFamily: "'Instrument Sans', 'Helvetica Neue', Arial, sans-serif",
      }}
    >
      {hasTarget && (
        <Handle type="target" position={Position.Top}
          style={{ background: s.color, width: 9, height: 9, border: "2px solid #fff", top: -5 }} />
      )}

      <div style={{ display: "flex", alignItems: "flex-start", gap: 9 }}>
        <span style={{
          background: s.color + "18", color: s.color,
          borderRadius: 6, padding: "3px 6px", fontSize: 13,
          marginTop: 1, flexShrink: 0,
        }}>
          {s.icon}
        </span>
        <div style={{ minWidth: 0 }}>
          <div style={{ color: "#1a1814", fontSize: 12, fontWeight: 600, lineHeight: 1.3, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 150 }}>
            {label}
          </div>
          {subtitle && (
            <div style={{ color: "#9b9488", fontSize: 10, marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 150 }}>
              {subtitle}
            </div>
          )}
        </div>
      </div>

      <button
        onClick={(e) => { e.stopPropagation(); deleteNode(id); }}
        style={{
          position: "absolute", top: 5, right: 6,
          background: "none", border: "none", color: "#ccc",
          fontSize: 11, cursor: "pointer", padding: "2px 4px", lineHeight: 1,
        }}
        onMouseEnter={(e) => ((e.target as HTMLElement).style.color = "#c0392b")}
        onMouseLeave={(e) => ((e.target as HTMLElement).style.color = "#ccc")}
      >✕</button>

      {hasSource && (
        <Handle type="source" position={Position.Bottom}
          style={{ background: s.color, width: 9, height: 9, border: "2px solid #fff", bottom: -5 }} />
      )}
    </div>
  );
}

export function StartNode({ id, selected, data }: NodeProps) {
  const d = data as unknown as StartNodeData;
  return <NodeShell id={id} selected={!!selected} type="startNode"
    label={d.startTitle || "Start"}
    subtitle={d.metadata?.map((m: {key:string;value:string}) => `${m.key}: ${m.value}`).join(" · ")}
    hasTarget={false} />;
}
export function TaskNode({ id, selected, data }: NodeProps) {
  const d = data as unknown as TaskNodeData;
  return <NodeShell id={id} selected={!!selected} type="taskNode"
    label={d.title || "Task"} subtitle={d.assignee ? `→ ${d.assignee}` : undefined} />;
}
export function ApprovalNode({ id, selected, data }: NodeProps) {
  const d = data as unknown as ApprovalNodeData;
  return <NodeShell id={id} selected={!!selected} type="approvalNode"
    label={d.title || "Approval"} subtitle={d.approverRole} />;
}
export function AutomatedStepNode({ id, selected, data }: NodeProps) {
  const d = data as unknown as AutomatedStepNodeData;
  return <NodeShell id={id} selected={!!selected} type="automatedStepNode"
    label={d.title || "Automated Step"} subtitle={d.actionId || "no action set"} />;
}
export function EndNode({ id, selected, data }: NodeProps) {
  const d = data as unknown as EndNodeData;
  return <NodeShell id={id} selected={!!selected} type="endNode"
    label={d.endMessage || "End"} hasSource={false} />;
}
