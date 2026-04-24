import { useState } from "react";
import { simulateWorkflow, type SimulateStepResult } from "../api/mockApi";
import { useWorkflowStore } from "../store/workflowStore";

const FONT: React.CSSProperties = { fontFamily: "'Instrument Sans','Helvetica Neue',Arial,sans-serif" };

const STATUS_COLOR: Record<string, string> = {
  success: "#2d7a4f", warning: "#b45309", skipped: "#9b9488",
};
const STATUS_BG: Record<string, string> = {
  success: "#e8f5ee", warning: "#fef3e2", skipped: "#f5f4f2",
};
const STATUS_ICON: Record<string, string> = {
  success: "✓", warning: "!", skipped: "–",
};

export function SimulationPanel({ onClose }: { onClose: () => void }) {
  const { nodes, edges } = useWorkflowStore();
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<{ steps: SimulateStepResult[]; errors: string[]; summary: string; success: boolean } | null>(null);

  async function run() {
    setRunning(true); setResult(null);
    const res = await simulateWorkflow({
      nodes: nodes.map((n) => ({ id: n.id, type: n.type, data: n.data as unknown as Record<string, unknown> })),
      edges,
    });
    setResult(res); setRunning(false);
  }

  return (
    <div style={{
      position: "absolute", inset: 0, background: "#00000028",
      display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100,
    }}>
      <div style={{
        background: "#fff", border: "1px solid #e5e2da", borderRadius: 14,
        width: 520, maxHeight: "78vh", display: "flex", flexDirection: "column",
        overflow: "hidden", boxShadow: "0 8px 40px #0000001a, 0 2px 8px #00000010",
        ...FONT,
      }}>
        {/* Header */}
        <div style={{ padding: "16px 20px", borderBottom: "1px solid #ede9e0",
          display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#1a1814" }}>Workflow Sandbox</div>
            <div style={{ fontSize: 11, color: "#9b9488", marginTop: 1 }}>{nodes.length} nodes · {edges.length} edges</div>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#c0b9ae", cursor: "pointer", fontSize: 16 }}>✕</button>
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflowY: "auto", padding: "20px" }}>
          {!result && !running && (
            <div style={{ textAlign: "center", padding: "36px 0" }}>
              <div style={{ fontSize: 32, opacity: 0.15 }}>▶</div>
              <div style={{ color: "#b8b0a2", fontSize: 12, marginTop: 12, lineHeight: 1.8 }}>
                Run the simulation to validate your workflow.<br />
                Checks structure, connections, and node config.
              </div>
            </div>
          )}
          {running && (
            <div style={{ textAlign: "center", padding: "36px 0" }}>
              <div style={{ color: "#7c5c1e", fontSize: 12 }}>Running simulation…</div>
              <div style={{ width: "60%", height: 3, background: "#f0ece4", borderRadius: 2, margin: "14px auto 0", overflow: "hidden" }}>
                <div style={{ height: "100%", background: "#e8c87a", width: "50%", animation: "slide 0.9s ease-in-out infinite" }} />
              </div>
            </div>
          )}
          {result && (
            <div>
              <div style={{
                padding: "10px 14px", borderRadius: 8, marginBottom: 16,
                background: result.success ? "#e8f5ee" : "#fceaea",
                border: `1px solid ${result.success ? "#b6dfc7" : "#f0c0c0"}`,
                display: "flex", alignItems: "center", gap: 8,
              }}>
                <span style={{ fontSize: 16, color: result.success ? "#2d7a4f" : "#8a2020" }}>
                  {result.success ? "✓" : "✗"}
                </span>
                <span style={{ fontSize: 12, color: result.success ? "#2d5c3a" : "#6b1a1a" }}>
                  {result.summary}
                </span>
              </div>

              {result.errors.map((e, i) => (
                <div key={i} style={{ fontSize: 11, padding: "7px 11px", background: "#fff5f5",
                  border: "1px solid #f0c0c0", borderRadius: 6, marginBottom: 6, color: "#8a2020" }}>
                  ✗ {e}
                </div>
              ))}

              {result.steps.map((step, i) => (
                <div key={step.nodeId} style={{
                  display: "flex", gap: 12, padding: "9px 10px", borderRadius: 7,
                  background: i % 2 === 0 ? "#fafaf8" : "#fff", marginBottom: 2,
                }}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                    <div style={{
                      width: 22, height: 22, borderRadius: "50%",
                      background: STATUS_BG[step.status],
                      color: STATUS_COLOR[step.status],
                      fontSize: 11, fontWeight: 700,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      border: `1.5px solid ${STATUS_COLOR[step.status]}44`,
                    }}>
                      {STATUS_ICON[step.status]}
                    </div>
                    {i < result.steps.length - 1 && (
                      <div style={{ width: 1, flex: 1, background: "#e8e4da", marginTop: 4 }} />
                    )}
                  </div>
                  <div style={{ flex: 1, paddingBottom: 6 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: "#1a1814" }}>{step.label}</div>
                    <div style={{ fontSize: 10, color: "#9b9488", marginTop: 2 }}>{step.message}</div>
                  </div>
                  <div style={{ fontSize: 9, color: "#c0b9ae", paddingTop: 3, whiteSpace: "nowrap" }}>
                    {step.nodeType.replace("Node", "")}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ padding: "14px 20px", borderTop: "1px solid #ede9e0", display: "flex", gap: 10 }}>
          <button onClick={run} disabled={running} style={{
            flex: 1, padding: "9px", background: running ? "#f5f4f2" : "#2d5c3a",
            color: running ? "#b8b0a2" : "#fff", border: "none", borderRadius: 8,
            fontSize: 12, fontWeight: 600, cursor: running ? "default" : "pointer", ...FONT,
          }}>
            {running ? "running…" : "▶  Run Simulation"}
          </button>
          {result && (
            <button onClick={() => setResult(null)} style={{
              padding: "9px 16px", background: "#fafaf8", color: "#5a5248",
              border: "1px solid #e5e2da", borderRadius: 8, fontSize: 12,
              cursor: "pointer", ...FONT,
            }}>Clear</button>
          )}
        </div>
      </div>
      <style>{`@keyframes slide{0%{transform:translateX(-100%)}100%{transform:translateX(300%)}}`}</style>
    </div>
  );
}
