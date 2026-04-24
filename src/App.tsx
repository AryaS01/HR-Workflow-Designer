import { useCallback, useState, useRef } from "react";
import {
  ReactFlow, Background, Controls, MiniMap,
  BackgroundVariant, type NodeTypes,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { useWorkflowStore } from "./store/workflowStore";
import { NodeSidebar } from "./components/NodeSidebar";
import { NodeEditPanel } from "./components/NodeEditPanel";
import { SimulationPanel } from "./components/SimulationPanel";
import { StartNode, TaskNode, ApprovalNode, AutomatedStepNode, EndNode } from "./components/nodes/CustomNodes";

const nodeTypes: NodeTypes = {
  startNode: StartNode, taskNode: TaskNode, approvalNode: ApprovalNode,
  automatedStepNode: AutomatedStepNode, endNode: EndNode,
};

const FONT = "'Instrument Sans','Helvetica Neue',Arial,sans-serif";

export default function App() {
  const { nodes, edges, onNodesChange, onEdgesChange, onConnect, addNode, setSelectedNode } = useWorkflowStore();
  const [showSim, setShowSim] = useState(false);
  const rfWrapper = useRef<HTMLDivElement>(null);
  const [rfi, setRfi] = useState<{ screenToFlowPosition: (p:{x:number;y:number}) => {x:number;y:number} } | null>(null);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const nodeType = e.dataTransfer.getData("nodeType") as Parameters<typeof addNode>[0];
    if (!nodeType || !rfWrapper.current) return;
    const bounds = rfWrapper.current.getBoundingClientRect();
    const position = rfi
      ? rfi.screenToFlowPosition({ x: e.clientX - bounds.left, y: e.clientY - bounds.top })
      : { x: e.clientX - bounds.left - 105, y: e.clientY - bounds.top - 30 };
    addNode(nodeType, position);
  }, [addNode, rfi]);

  return (
    <div style={{ display: "flex", width: "100vw", height: "100vh", background: "#f5f3ef", overflow: "hidden", fontFamily: FONT }}>
      <NodeSidebar />

      <div style={{ flex: 1, display: "flex", flexDirection: "column", position: "relative" }}>
        {/* Topbar */}
        <div style={{
          height: 48, borderBottom: "1px solid #e5e2da", background: "#fff",
          display: "flex", alignItems: "center", padding: "0 20px",
          justifyContent: "space-between",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#1a1814", letterSpacing: "-0.01em" }}>
              HR Workflow Designer
            </div>
            <div style={{ width: 1, height: 16, background: "#e5e2da" }} />
            <div style={{ fontSize: 11, color: "#b8b0a2" }}>
              {nodes.length} nodes · {edges.length} edges
            </div>
          </div>

          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <button
              onClick={() => {
                const blob = new Blob([JSON.stringify({ nodes, edges }, null, 2)], { type: "application/json" });
                const a = document.createElement("a");
                a.href = URL.createObjectURL(blob); a.download = "workflow.json"; a.click();
              }}
              style={{
                background: "none", border: "1px solid #e5e2da", color: "#5a5248",
                padding: "6px 13px", borderRadius: 7, fontSize: 11, cursor: "pointer", fontFamily: FONT,
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "#fafaf8")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "none")}
            >
              ↓ Export JSON
            </button>
            <button
              onClick={() => setShowSim(true)}
              style={{
                background: "#2d5c3a", border: "none", color: "#fff",
                padding: "6px 15px", borderRadius: 7, fontSize: 12,
                fontWeight: 600, cursor: "pointer", fontFamily: FONT,
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "#236048")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "#2d5c3a")}
            >
              ▶ Simulate
            </button>
          </div>
        </div>

        {/* Canvas */}
        <div ref={rfWrapper} style={{ flex: 1 }} onDrop={onDrop} onDragOver={(e) => e.preventDefault()}>
          <ReactFlow
            nodes={nodes as never} edges={edges as never}
            nodeTypes={nodeTypes}
            onNodesChange={onNodesChange as never}
            onEdgesChange={onEdgesChange as never}
            onConnect={onConnect}
            onInit={(i) => setRfi(i as never)}
            onPaneClick={() => setSelectedNode(null)}
            fitView fitViewOptions={{ padding: 0.3 }}
            style={{ background: "#f5f3ef" }}
            defaultEdgeOptions={{ animated: true, style: { stroke: "#b5c8a0", strokeWidth: 2.5 } }}
          >
            <Background variant={BackgroundVariant.Dots} color="#dbd7cf" gap={22} size={1.5} />
            <Controls style={{ background: "#fff", border: "1px solid #e5e2da", borderRadius: 8, boxShadow: "0 1px 4px #00000010" }} />
            <MiniMap
              style={{ background: "#fff", border: "1px solid #e5e2da", borderRadius: 8 }}
              nodeColor={(n) => {
                const m: Record<string,string> = { startNode:"#2d7a4f",taskNode:"#c8913a",approvalNode:"#6b5dba",automatedStepNode:"#3a87b8",endNode:"#b83838" };
                return m[n.type ?? ""] ?? "#b8b0a2";
              }}
              maskColor="#f5f3ef88"
            />
          </ReactFlow>
        </div>

        {showSim && <SimulationPanel onClose={() => setShowSim(false)} />}
      </div>

      <NodeEditPanel />
    </div>
  );
}
