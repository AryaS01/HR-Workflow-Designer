import { create } from "zustand";
import {
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  type Connection,
  type NodeChange,
  type EdgeChange,
} from "@xyflow/react";
import type { WorkflowNode, WorkflowEdge, AnyNodeData } from "../types/workflow";

let nodeCounter = 10;
function genId() {
  return `node_${++nodeCounter}_${Math.random().toString(36).slice(2, 6)}`;
}

interface WorkflowStore {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  selectedNodeId: string | null;

  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;

  addNode: (type: WorkflowNode["type"], position: { x: number; y: number }) => void;
  updateNodeData: (id: string, data: Partial<AnyNodeData>) => void;
  setSelectedNode: (id: string | null) => void;
  deleteNode: (id: string) => void;
}

function defaultData(type: WorkflowNode["type"]): AnyNodeData {
  switch (type) {
    case "startNode":
      return { startTitle: "Start", metadata: [] };
    case "taskNode":
      return { title: "New Task", description: "", assignee: "", dueDate: "", customFields: [] };
    case "approvalNode":
      return { title: "Approval", approverRole: "Manager", autoApproveThreshold: 0 };
    case "automatedStepNode":
      return { title: "Automated Step", actionId: "", actionParams: {} };
    case "endNode":
      return { endMessage: "Workflow complete", showSummary: false };
  }
}

const INITIAL_NODES: WorkflowNode[] = [
  {
    id: "node_start",
    type: "startNode",
    position: { x: 320, y: 80 },
    data: { startTitle: "Employee Onboarding", metadata: [{ key: "department", value: "Engineering" }] },
  },
  {
    id: "node_task1",
    type: "taskNode",
    position: { x: 300, y: 230 },
    data: { title: "Collect Documents", description: "Gather ID, degree cert, address proof", assignee: "HR Coordinator", dueDate: "2025-08-01", customFields: [] },
  },
  {
    id: "node_approval",
    type: "approvalNode",
    position: { x: 300, y: 390 },
    data: { title: "Manager Approval", approverRole: "HRBP", autoApproveThreshold: 0 },
  },
  {
    id: "node_auto",
    type: "automatedStepNode",
    position: { x: 300, y: 550 },
    data: { title: "Send Welcome Email", actionId: "send_email", actionParams: { to: "employee@co.com", subject: "Welcome aboard!", template: "welcome" } },
  },
  {
    id: "node_end",
    type: "endNode",
    position: { x: 320, y: 700 },
    data: { endMessage: "Onboarding complete!", showSummary: true },
  },
];

const INITIAL_EDGES: WorkflowEdge[] = [
  { id: "e1", source: "node_start", target: "node_task1", animated: true },
  { id: "e2", source: "node_task1", target: "node_approval", animated: true },
  { id: "e3", source: "node_approval", target: "node_auto", animated: true },
  { id: "e4", source: "node_auto", target: "node_end", animated: true },
];

export const useWorkflowStore = create<WorkflowStore>((set) => ({
  nodes: INITIAL_NODES,
  edges: INITIAL_EDGES,
  selectedNodeId: null,

  onNodesChange: (changes) =>
    set((s) => ({ nodes: applyNodeChanges(changes, s.nodes as never) as unknown as WorkflowNode[] })),

  onEdgesChange: (changes) =>
    set((s) => ({ edges: applyEdgeChanges(changes, s.edges as never) as unknown as WorkflowEdge[] })),

  onConnect: (connection) =>
    set((s) => ({ edges: addEdge({ ...connection, animated: true }, s.edges as never) as unknown as WorkflowEdge[] })),

  addNode: (type, position) => {
    const id = genId();
    const newNode: WorkflowNode = { id, type, position, data: defaultData(type) };
    set((s) => ({ nodes: [...s.nodes, newNode], selectedNodeId: id }));
  },

  updateNodeData: (id, data) =>
    set((s) => ({
      nodes: s.nodes.map((n) => (n.id === id ? { ...n, data: { ...n.data, ...data } } : n)),
    })),

  setSelectedNode: (id) => set({ selectedNodeId: id }),

  deleteNode: (id) =>
    set((s) => ({
      nodes: s.nodes.filter((n) => n.id !== id),
      edges: s.edges.filter((e) => e.source !== id && e.target !== id),
      selectedNodeId: s.selectedNodeId === id ? null : s.selectedNodeId,
    })),
}));
