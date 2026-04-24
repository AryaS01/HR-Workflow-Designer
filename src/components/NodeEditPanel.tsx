import { useEffect, useState } from "react";
import { useWorkflowStore } from "../store/workflowStore";
import type { StartNodeData, TaskNodeData, ApprovalNodeData, AutomatedStepNodeData, EndNodeData, KeyValue } from "../types/workflow";
import { getAutomations, type AutomationAction } from "../api/mockApi";

const F = "font-family: 'Instrument Sans','Helvetica Neue',Arial,sans-serif";
void F;

const FONT: React.CSSProperties = { fontFamily: "'Instrument Sans','Helvetica Neue',Arial,sans-serif" };

function Label({ text }: { text: string }) {
  return <div style={{ fontSize: 10, fontWeight: 600, color: "#9b9488", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 5, ...FONT }}>{text}</div>;
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input {...props} style={{
      width: "100%", background: "#fff", border: "1.5px solid #e5e2da",
      borderRadius: 7, color: "#1a1814", padding: "7px 10px", fontSize: 12,
      outline: "none", boxSizing: "border-box", ...FONT, transition: "border-color 0.12s",
      ...props.style,
    }}
    onFocus={(e) => { e.target.style.borderColor = "#7c9bbf"; }}
    onBlur={(e) => { e.target.style.borderColor = "#e5e2da"; }}
    />
  );
}

function Select(props: React.SelectHTMLAttributes<HTMLSelectElement> & { children: React.ReactNode }) {
  const { children, ...rest } = props;
  return (
    <select {...rest} style={{
      width: "100%", background: "#fff", border: "1.5px solid #e5e2da",
      borderRadius: 7, color: "#1a1814", padding: "7px 10px", fontSize: 12,
      outline: "none", boxSizing: "border-box", ...FONT,
    }}
    onFocus={(e) => { e.target.style.borderColor = "#7c9bbf"; }}
    onBlur={(e) => { e.target.style.borderColor = "#e5e2da"; }}
    >
      {children}
    </select>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <Label text={label} />
      {children}
    </div>
  );
}

function KVEditor({ pairs, onChange }: { pairs: KeyValue[]; onChange: (p: KeyValue[]) => void }) {
  return (
    <div>
      {pairs.map((p, i) => (
        <div key={i} style={{ display: "flex", gap: 5, marginBottom: 5, alignItems: "center" }}>
          <Input placeholder="key" value={p.key} onChange={(e) => { const n = [...pairs]; n[i] = { ...p, key: e.target.value }; onChange(n); }} />
          <Input placeholder="value" value={p.value} onChange={(e) => { const n = [...pairs]; n[i] = { ...p, value: e.target.value }; onChange(n); }} />
          <button onClick={() => onChange(pairs.filter((_, j) => j !== i))}
            style={{ background: "none", border: "none", color: "#ccc", cursor: "pointer", fontSize: 13, padding: "2px 4px", flexShrink: 0 }}
            onMouseEnter={(e) => ((e.target as HTMLElement).style.color = "#c0392b")}
            onMouseLeave={(e) => ((e.target as HTMLElement).style.color = "#ccc")}
          >✕</button>
        </div>
      ))}
      <button onClick={() => onChange([...pairs, { key: "", value: "" }])}
        style={{ fontSize: 11, color: "#7c9bbf", background: "none", border: "1px dashed #b3cfe0", borderRadius: 5, padding: "4px 10px", cursor: "pointer", ...FONT }}>
        + add row
      </button>
    </div>
  );
}

function StartForm({ id, data }: { id: string; data: StartNodeData }) {
  const { updateNodeData } = useWorkflowStore();
  const u = (p: Partial<StartNodeData>) => updateNodeData(id, p);
  return (<>
    <Field label="Workflow Title"><Input value={data.startTitle} onChange={(e) => u({ startTitle: e.target.value })} placeholder="e.g. Employee Onboarding" /></Field>
    <Field label="Metadata"><KVEditor pairs={data.metadata} onChange={(m) => u({ metadata: m })} /></Field>
  </>);
}

function TaskForm({ id, data }: { id: string; data: TaskNodeData }) {
  const { updateNodeData } = useWorkflowStore();
  const u = (p: Partial<TaskNodeData>) => updateNodeData(id, p);
  return (<>
    <Field label="Title *"><Input value={data.title} onChange={(e) => u({ title: e.target.value })} /></Field>
    <Field label="Description"><Input value={data.description} onChange={(e) => u({ description: e.target.value })} placeholder="What needs to be done?" /></Field>
    <Field label="Assignee"><Input value={data.assignee} onChange={(e) => u({ assignee: e.target.value })} placeholder="Name or role" /></Field>
    <Field label="Due Date"><Input type="date" value={data.dueDate} onChange={(e) => u({ dueDate: e.target.value })} /></Field>
    <Field label="Custom Fields"><KVEditor pairs={data.customFields} onChange={(c) => u({ customFields: c })} /></Field>
  </>);
}

function ApprovalForm({ id, data }: { id: string; data: ApprovalNodeData }) {
  const { updateNodeData } = useWorkflowStore();
  const u = (p: Partial<ApprovalNodeData>) => updateNodeData(id, p);
  return (<>
    <Field label="Title"><Input value={data.title} onChange={(e) => u({ title: e.target.value })} /></Field>
    <Field label="Approver Role">
      <Select value={data.approverRole} onChange={(e) => u({ approverRole: e.target.value })}>
        {["Manager","HRBP","Director","CEO","Legal"].map((r) => <option key={r} value={r}>{r}</option>)}
      </Select>
    </Field>
    <Field label="Auto-approve threshold (0 = off)">
      <Input type="number" min={0} value={data.autoApproveThreshold} onChange={(e) => u({ autoApproveThreshold: Number(e.target.value) })} />
    </Field>
  </>);
}

function AutomatedForm({ id, data }: { id: string; data: AutomatedStepNodeData }) {
  const { updateNodeData } = useWorkflowStore();
  const [actions, setActions] = useState<AutomationAction[]>([]);
  useEffect(() => { getAutomations().then(setActions); }, []);
  const u = (p: Partial<AutomatedStepNodeData>) => updateNodeData(id, p);
  const selected = actions.find((a) => a.id === data.actionId);
  return (<>
    <Field label="Step Title"><Input value={data.title} onChange={(e) => u({ title: e.target.value })} /></Field>
    <Field label="Action">
      <Select value={data.actionId} onChange={(e) => u({ actionId: e.target.value, actionParams: {} })}>
        <option value="">— select action —</option>
        {actions.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
      </Select>
      {selected && <div style={{ fontSize: 10, color: "#a8a098", marginTop: 4 }}>{selected.description}</div>}
    </Field>
    {selected?.params.map((p) => (
      <Field key={p.key} label={p.label}>
        {p.type === "select" && p.options
          ? <Select value={data.actionParams[p.key] ?? ""} onChange={(e) => u({ actionParams: { ...data.actionParams, [p.key]: e.target.value } })}>
              <option value="">— select —</option>
              {p.options.map((o) => <option key={o} value={o}>{o}</option>)}
            </Select>
          : <Input type={p.type === "email" ? "email" : "text"} value={data.actionParams[p.key] ?? ""} onChange={(e) => u({ actionParams: { ...data.actionParams, [p.key]: e.target.value } })} />
        }
      </Field>
    ))}
  </>);
}

function EndForm({ id, data }: { id: string; data: EndNodeData }) {
  const { updateNodeData } = useWorkflowStore();
  const u = (p: Partial<EndNodeData>) => updateNodeData(id, p);
  return (<>
    <Field label="End Message"><Input value={data.endMessage} onChange={(e) => u({ endMessage: e.target.value })} /></Field>
    <Field label="Options">
      <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "#5a5248", cursor: "pointer", ...FONT }}>
        <input type="checkbox" checked={data.showSummary} onChange={(e) => u({ showSummary: e.target.checked })} style={{ accentColor: "#4a3a8a", width: 14, height: 14 }} />
        Show execution summary
      </label>
    </Field>
  </>);
}

const TYPE_META: Record<string, { label: string; color: string; icon: string }> = {
  startNode:         { label: "Start Node",     color: "#2d7a4f", icon: "⬤" },
  taskNode:          { label: "Task Node",       color: "#7c5c1e", icon: "▣" },
  approvalNode:      { label: "Approval Node",   color: "#4a3a8a", icon: "◈" },
  automatedStepNode: { label: "Automated Step",  color: "#1a5f8a", icon: "◎" },
  endNode:           { label: "End Node",        color: "#8a2020", icon: "■" },
};

export function NodeEditPanel() {
  const { nodes, selectedNodeId, setSelectedNode } = useWorkflowStore();
  const node = nodes.find((n) => n.id === selectedNodeId);

  if (!node) {
    return (
      <div style={{ width: 256, background: "#fafaf8", borderLeft: "1px solid #e5e2da",
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        gap: 8, padding: 28, ...FONT }}>
        <div style={{ fontSize: 26, opacity: 0.18, color: "#7c5c1e" }}>◈</div>
        <div style={{ color: "#c0b9ae", fontSize: 12, textAlign: "center", lineHeight: 1.7 }}>
          Select a node<br />to configure it
        </div>
      </div>
    );
  }

  const meta = TYPE_META[node.type] ?? { label: node.type, color: "#555", icon: "?" };

  return (
    <div style={{ width: 256, background: "#fafaf8", borderLeft: "1px solid #e5e2da",
      display: "flex", flexDirection: "column", overflow: "hidden", ...FONT }}>
      {/* Header */}
      <div style={{ padding: "14px 16px", borderBottom: "1px solid #ede9e0",
        display: "flex", justifyContent: "space-between", alignItems: "center",
        background: "#fff" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ background: meta.color + "18", color: meta.color, borderRadius: 5, padding: "3px 7px", fontSize: 13 }}>
            {meta.icon}
          </span>
          <span style={{ color: "#1a1814", fontSize: 12, fontWeight: 600 }}>{meta.label}</span>
        </div>
        <button onClick={() => setSelectedNode(null)}
          style={{ background: "none", border: "none", color: "#c0b9ae", cursor: "pointer", fontSize: 14 }}>
          ✕
        </button>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "16px 16px 20px" }}>
        {node.type === "startNode"         && <StartForm id={node.id} data={node.data as StartNodeData} />}
        {node.type === "taskNode"          && <TaskForm id={node.id} data={node.data as TaskNodeData} />}
        {node.type === "approvalNode"      && <ApprovalForm id={node.id} data={node.data as ApprovalNodeData} />}
        {node.type === "automatedStepNode" && <AutomatedForm id={node.id} data={node.data as AutomatedStepNodeData} />}
        {node.type === "endNode"           && <EndForm id={node.id} data={node.data as EndNodeData} />}
      </div>

      <div style={{ padding: "8px 16px", borderTop: "1px solid #ede9e0", color: "#d0c8be", fontSize: 9, background: "#fafaf8" }}>
        {node.id}
      </div>
    </div>
  );
}
