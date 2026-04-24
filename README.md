# HR Workflow Designer

A visual workflow builder for HR processes — drag-and-drop nodes, configure each step, and simulate execution in a sandbox.

Built for the Tredence Studio Full Stack Engineering Internship case study.

---

## Running locally

```bash
npm install
npm run dev
```

Opens at `http://localhost:5173`. To build for production: `npm run build && npm run preview`.

---

## Architecture

```
src/
  api/
    mockApi.ts          — GET /automations and POST /simulate, fully local mocks
  components/
    nodes/
      CustomNodes.tsx   — five typed React Flow node renderers
    NodeEditPanel.tsx   — right-side config forms (one per node type)
    NodeSidebar.tsx     — left panel with draggable node palette
    SimulationPanel.tsx — modal sandbox: serialise → validate → step-by-step log
  store/
    workflowStore.ts    — Zustand store: nodes, edges, selected node, CRUD ops
  types/
    workflow.ts         — TypeScript interfaces for all node data shapes
  App.tsx               — React Flow canvas, drop handler, topbar
```

### Design decisions

**State with Zustand** — one flat store. No prop drilling, no context pyramid. Components call `useWorkflowStore()` and pick what they need.

**Mock API is a real abstraction** — `mockApi.ts` exports `getAutomations()` and `simulateWorkflow()`, both async with delays for real loading states. Swapping in a real FastAPI backend means touching one file.

**Simulation uses BFS + DFS** — DFS for cycle detection (O(V+E)), BFS for traversal order from the start node. Disconnected node checks run before graph traversal. All validation runs on serialised JSON, not React Flow state directly.

**Per-type data shapes** — each node type has its own TypeScript interface. Adding a new node type: add interface → add form component → register in `nodeTypes` → add default in store. Nothing else changes.

**Dynamic forms in AutomatedStepNode** — action params are rendered from the API response. Selecting a new action resets `actionParams: {}` so stale values from the previous action don't bleed over.

---

## What's done

- Five node types: Start, Task, Approval, Automated Step, End
- Drag-and-drop from sidebar onto canvas
- Animated edge connections
- Per-node config forms with controlled state and type safety
- Dynamic action params in Automated Step (from mock API)
- Key-value metadata and custom fields editors
- Workflow simulation with step-by-step execution log
- Cycle detection (DFS) and disconnected node validation
- Export workflow as JSON
- MiniMap + zoom controls

## What I'd add with more time

- **Undo/redo** — Zustand's `temporal` middleware (zundo) slots in with no refactoring
- **Import JSON** — pair to the existing export
- **Visual error badges on nodes** — show validation failures in-place on canvas
- **Auto-layout** — Dagre or ELK for structured layout
- **Workflow templates** — pre-built onboarding / leave / offboarding graphs
- **Backend persistence** — replace `mockApi.ts` with real FastAPI + PostgreSQL

---

## Stack

React 19 · TypeScript · Vite · @xyflow/react v12 · Zustand · DM Mono
No UI library — all styles inline for full control.
