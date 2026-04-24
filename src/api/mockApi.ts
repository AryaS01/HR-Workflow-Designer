export interface AutomationParam {
  key: string;
  label: string;
  type: "text" | "email" | "select";
  options?: string[];
}

export interface AutomationAction {
  id: string;
  label: string;
  description: string;
  params: AutomationParam[];
}

export interface SimulateRequest {
  nodes: { id: string; type: string; data: Record<string, unknown> }[];
  edges: { id: string; source: string; target: string }[];
}

export interface SimulateStepResult {
  nodeId: string;
  nodeType: string;
  label: string;
  status: "success" | "warning" | "skipped";
  message: string;
  timestamp: string;
}

export interface SimulateResponse {
  success: boolean;
  steps: SimulateStepResult[];
  errors: string[];
  summary: string;
}

const MOCK_AUTOMATIONS: AutomationAction[] = [
  {
    id: "send_email",
    label: "Send Email",
    description: "Dispatch an email to a specified recipient",
    params: [
      { key: "to", label: "Recipient", type: "email" },
      { key: "subject", label: "Subject", type: "text" },
      { key: "template", label: "Template", type: "select", options: ["welcome", "reminder", "approval_request", "rejection"] },
    ],
  },
  {
    id: "generate_doc",
    label: "Generate Document",
    description: "Create a PDF document from a template",
    params: [
      { key: "template", label: "Template", type: "select", options: ["offer_letter", "nda", "onboarding_checklist", "exit_form"] },
      { key: "recipient", label: "Recipient Name", type: "text" },
    ],
  },
  {
    id: "slack_notify",
    label: "Slack Notification",
    description: "Post a message to a Slack channel",
    params: [
      { key: "channel", label: "Channel", type: "text" },
      { key: "message", label: "Message", type: "text" },
    ],
  },
  {
    id: "update_hris",
    label: "Update HRIS Record",
    description: "Sync employee record in the HR system",
    params: [
      { key: "field", label: "Field", type: "select", options: ["status", "department", "role", "manager"] },
      { key: "value", label: "New Value", type: "text" },
    ],
  },
];

// GET /automations
export async function getAutomations(): Promise<AutomationAction[]> {
  await delay(120);
  return structuredClone(MOCK_AUTOMATIONS);
}

// POST /simulate
export async function simulateWorkflow(req: SimulateRequest): Promise<SimulateResponse> {
  await delay(600);

  const errors: string[] = [];
  const steps: SimulateStepResult[] = [];

  const startNodes = req.nodes.filter((n) => n.type === "startNode");
  const endNodes = req.nodes.filter((n) => n.type === "endNode");

  if (startNodes.length === 0) errors.push("Workflow must have a Start node.");
  if (startNodes.length > 1) errors.push("Only one Start node is allowed.");
  if (endNodes.length === 0) errors.push("Workflow must have an End node.");

  // Detect cycles via DFS
  const adjList: Record<string, string[]> = {};
  req.nodes.forEach((n) => (adjList[n.id] = []));
  req.edges.forEach((e) => adjList[e.source]?.push(e.target));

  const visited = new Set<string>();
  const inStack = new Set<string>();
  let hasCycle = false;

  function dfs(nodeId: string) {
    visited.add(nodeId);
    inStack.add(nodeId);
    for (const neighbor of adjList[nodeId] ?? []) {
      if (!visited.has(neighbor)) dfs(neighbor);
      else if (inStack.has(neighbor)) hasCycle = true;
    }
    inStack.delete(nodeId);
  }

  req.nodes.forEach((n) => { if (!visited.has(n.id)) dfs(n.id); });
  if (hasCycle) errors.push("Cycle detected in workflow graph.");

  // Check disconnected nodes
  const connectedIds = new Set<string>();
  req.edges.forEach((e) => { connectedIds.add(e.source); connectedIds.add(e.target); });
  const nonStartEnd = req.nodes.filter((n) => n.type !== "startNode" && n.type !== "endNode");
  nonStartEnd.forEach((n) => {
    if (!connectedIds.has(n.id)) errors.push(`Node "${String(n.data.title || n.id)}" is disconnected.`);
  });

  if (errors.length > 0) {
    return { success: false, steps: [], errors, summary: "Workflow validation failed." };
  }

  // BFS execution order from start
  const queue = [startNodes[0].id];
  const visited2 = new Set<string>();
  const orderedIds: string[] = [];

  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (visited2.has(cur)) continue;
    visited2.add(cur);
    orderedIds.push(cur);
    (adjList[cur] ?? []).forEach((next) => queue.push(next));
  }

  const nodeMap = Object.fromEntries(req.nodes.map((n) => [n.id, n]));

  for (const id of orderedIds) {
    const node = nodeMap[id];
    if (!node) continue;
    const label = String(node.data.title || node.data.startTitle || node.data.endMessage || node.type);

    const result = simulateNode(node);
    steps.push({
      nodeId: id,
      nodeType: node.type,
      label,
      status: result.status,
      message: result.message,
      timestamp: new Date().toISOString(),
    });
  }

  return {
    success: true,
    steps,
    errors: [],
    summary: `Executed ${steps.length} nodes successfully.`,
  };
}

function simulateNode(node: SimulateRequest["nodes"][0]): { status: "success" | "warning" | "skipped"; message: string } {
  switch (node.type) {
    case "startNode":
      return { status: "success", message: `Workflow started: "${node.data.startTitle || "Untitled"}"` };
    case "taskNode":
      if (!node.data.assignee) return { status: "warning", message: `Task "${node.data.title}" has no assignee — proceeding anyway.` };
      return { status: "success", message: `Task "${node.data.title}" assigned to ${node.data.assignee}.` };
    case "approvalNode": {
      const threshold = Number(node.data.autoApproveThreshold ?? 0);
      if (threshold > 0) return { status: "success", message: `Auto-approved by threshold (${threshold}) for role: ${node.data.approverRole || "Manager"}.` };
      return { status: "success", message: `Approval requested from ${node.data.approverRole || "Manager"}.` };
    }
    case "automatedStepNode":
      if (!node.data.actionId) return { status: "warning", message: `Automated step "${node.data.title}" has no action selected.` };
      return { status: "success", message: `Executed action: "${node.data.actionId}" on "${node.data.title}".` };
    case "endNode":
      return { status: "success", message: `Workflow complete. ${node.data.endMessage || ""}` };
    default:
      return { status: "skipped", message: `Unknown node type: ${node.type}` };
  }
}

function delay(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}
