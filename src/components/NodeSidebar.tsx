const NODE_TYPES = [
  { type: "startNode",         label: "Start",     icon: "⬤",  color: "#2d7a4f", bg: "#e8f5ee", desc: "Workflow entry" },
  { type: "taskNode",          label: "Task",      icon: "▣",  color: "#7c5c1e", bg: "#fef3e2", desc: "Human action" },
  { type: "approvalNode",      label: "Approval",  icon: "◈",  color: "#4a3a8a", bg: "#eeecf8", desc: "Sign-off step" },
  { type: "automatedStepNode", label: "Automated", icon: "◎",  color: "#1a5f8a", bg: "#e5f3fb", desc: "System action" },
  { type: "endNode",           label: "End",       icon: "■",  color: "#8a2020", bg: "#fceaea", desc: "Completion" },
] as const;

export function NodeSidebar() {
  const onDragStart = (e: React.DragEvent, nodeType: string) => {
    e.dataTransfer.setData("nodeType", nodeType);
    e.dataTransfer.effectAllowed = "move";
  };

  return (
    <div style={{
      width: 190,
      background: "#fafaf8",
      borderRight: "1px solid #e5e2da",
      display: "flex",
      flexDirection: "column",
      fontFamily: "'Instrument Sans', 'Helvetica Neue', Arial, sans-serif",
    }}>
      <div style={{ padding: "20px 18px 14px", borderBottom: "1px solid #ede9e0" }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: "#1a1814", letterSpacing: "-0.01em" }}>
          Workflow
        </div>
        <div style={{ fontSize: 11, color: "#9b9488", marginTop: 2 }}>HR Designer</div>
      </div>

      <div style={{ padding: "14px 12px" }}>
        <div style={{ fontSize: 10, fontWeight: 600, color: "#b8b0a2", letterSpacing: "0.07em", textTransform: "uppercase", marginBottom: 10 }}>
          Nodes
        </div>
        {NODE_TYPES.map((n) => (
          <div
            key={n.type}
            draggable
            onDragStart={(e) => onDragStart(e, n.type)}
            style={{
              display: "flex", alignItems: "center", gap: 10,
              padding: "9px 10px", borderRadius: 8, marginBottom: 4,
              border: "1px solid #e8e4da", background: "#fff",
              cursor: "grab", transition: "all 0.12s",
            }}
            onMouseEnter={(e) => {
              const el = e.currentTarget as HTMLDivElement;
              el.style.background = n.bg;
              el.style.borderColor = n.color + "55";
            }}
            onMouseLeave={(e) => {
              const el = e.currentTarget as HTMLDivElement;
              el.style.background = "#fff";
              el.style.borderColor = "#e8e4da";
            }}
          >
            <span style={{ color: n.color, fontSize: 13 }}>{n.icon}</span>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: "#2a2720" }}>{n.label}</div>
              <div style={{ fontSize: 10, color: "#a8a098" }}>{n.desc}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ flex: 1 }} />
      <div style={{ padding: "12px 14px", borderTop: "1px solid #ede9e0" }}>
        <div style={{ fontSize: 10, color: "#c0b9ae", lineHeight: 1.8 }}>
          Drag to canvas<br />Click to edit<br />Drag handles to connect
        </div>
      </div>
    </div>
  );
}
