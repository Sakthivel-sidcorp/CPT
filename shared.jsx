// Shared utilities, icons, seed data (no real client names)

const uid = () => Math.random().toString(36).slice(2, 8).toUpperCase();

const pad2 = (n) => String(n).padStart(2, "0");
const fmtDate = (value) => {
  if (!value) return "—";
  const d = value instanceof Date ? value : new Date(`${String(value).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(d.getTime())) return "—";
  const yy = String(d.getFullYear()).slice(-2);
  return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${yy}`;
};

const fmtDateTime = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  const yy = String(d.getFullYear()).slice(-2);
  return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${yy}`;
};

const Icon = ({ name, size = 16, ...rest }) => {
  const p = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round", ...rest };
  switch (name) {
    case "home": return <svg {...p}><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/></svg>;
    case "inbox": return <svg {...p}><path d="M3 13l3-8h12l3 8"/><path d="M3 13v6h18v-6"/><path d="M8 13a4 4 0 0 0 8 0"/></svg>;
    case "list": return <svg {...p}><path d="M4 6h16M4 12h16M4 18h10"/></svg>;
    case "plus": return <svg {...p}><path d="M12 5v14M5 12h14"/></svg>;
    case "search": return <svg {...p}><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>;
    case "check": return <svg {...p}><path d="M20 6L9 17l-5-5"/></svg>;
    case "chevron-right": return <svg {...p}><path d="M9 6l6 6-6 6"/></svg>;
    case "arrow-left": return <svg {...p}><path d="M19 12H5M12 19l-7-7 7-7"/></svg>;
    case "bell": return <svg {...p}><path d="M18 16v-5a6 6 0 0 0-12 0v5l-2 2h16l-2-2z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>;
    case "settings": return <svg {...p}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3h0a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9v0a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>;
    case "clock": return <svg {...p}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>;
    case "lock": return <svg {...p}><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>;
    case "wand": return <svg {...p}><path d="M14 4V2M18 8h2M15 5l1.5-1.5M20 10l1.5-1.5M3 21l9-9M13 9l2 2"/></svg>;
    case "file": return <svg {...p}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg>;
    case "user": return <svg {...p}><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>;
    case "dot": return <svg {...p}><circle cx="12" cy="12" r="3" fill="currentColor"/></svg>;
    case "x": return <svg {...p}><path d="M18 6L6 18M6 6l12 12"/></svg>;
    case "sparkles": return <svg {...p}><path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></svg>;
    case "moon": return <svg {...p}><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>;
    case "sun": return <svg {...p}><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>;
    case "calendar": return <svg {...p}><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>;
    default: return null;
    }
    };


const USERS = {
  u1: { id: "u1", name: "Operation", role: "Operations", initials: "OP" },
  u2: { id: "u2", name: "Finance", role: "Finance", initials: "FI" },
};

const CLIENT_CATALOG = [
  { name: "Client A", id: "CL-0001" },
  { name: "Client B", id: "CL-0002" },
  { name: "Client C", id: "CL-0003" },
  { name: "Client D", id: "CL-0004" },
  { name: "Client E", id: "CL-0005" },
  { name: "Client F", id: "CL-0006" },
];

const clientIdForName = (name) => {
  const match = CLIENT_CATALOG.find(c => c.name === name);
  return match ? match.id : "";
};

const syncClientByName = (client, name) => ({
  ...client,
  clientName: name,
  clientId: clientIdForName(name),
});

const workflowTypeLabel = (type) => type === "access" ? "Assess" : type === "mobilize" ? "Mobilize" : (type || "");

const MODULES = ["MAP 2.0", "MAP Lite", "AMM", "POA", "POC"];
const WORKFLOW_MODULES = ["MAP 2.0", "MAP Lite", "AMM"];

const STATUS = {
  "CREATED": { label: "Created", cls: "in-progress" },
  "OPERATIONS_SUBMITTED": { label: "Operations Submitted", cls: "pending-u2" },
  "FINANCE_PENDING": { label: "Finance Pending", cls: "pending-u2" },
  "FINANCE_SUBMITTED": { label: "Finance Submitted", cls: "pending-u2" },
  "FINANCE_ONLY_PENDING": { label: "Pending", cls: "pending-u2" },
  "CLOSED": { label: "Completed", cls: "completed" },
  // Keep some old ones for compatibility if needed, or map them
  "in-progress": { label: "In Progress", cls: "in-progress" },
  "pending-u1": { label: "Pending · Operations", cls: "pending-u1" },
  "pending-u2": { label: "Pending · Finance", cls: "pending-u2" },
  "completed":  { label: "Completed", cls: "completed" },
};

const StatusPill = ({ status }) => {
  const s = STATUS[status] || STATUS["in-progress"];
  return <span className={`pill ${s.cls}`}><span className="dot" /> {s.label}</span>;
};

const Avatar = ({ user, size = "" }) => {
  const u = typeof user === "string" ? USERS[user] : user;
  if (!u) return null;
  return <span className={`avatar ${u.id} ${size}`}>{u.initials}</span>;
};

const OwnerBadge = ({ userId }) => {
  const u = USERS[userId];
  if (!u) return <span className="muted">—</span>;
  return <span className="owner-badge"><Avatar user={u} size="sm" />{u.name}</span>;
};

// Seed a small set — no real client names, just generic placeholders.
const now = new Date();
const daysAgo = (n) => new Date(now.getTime() - n * 86400000).toISOString();

const SEED_RECORDS = [
  {
    id: "CPT-00481", module: "MAP 2.0", createdBy: "u1",
    createdAt: daysAgo(1), updatedAt: daysAgo(0), status: "OPERATIONS_SUBMITTED",
    u1_submitted: true, u2_submitted: false,
    client: { clientName: "Client A", projectName: "Project Alpha", clientId: "CL-0001", description: "Detailed MAP 2.0 Assess scope and finance handoff for Client A." },
    program: {
      frId: "FR-9041", type: "access", accessOwner: "u1",
      access: { vendorId: "VN-3302", vendorName: "Vendor One", company: "Redington", poValue: 185000, poNumber: "PO-123", softwareOneValue: "", paymentReceived: "", vendorInvoiceNumber: "", vendorInvoiceValue: "" },
      mobilize: { vendorId: "VN-3302", vendorName: "Vendor One", company: "Redington", poValue: 185000, poNumber: "PO-123", softwareOneValue: "", paymentReceived: "", vendorInvoiceNumber: "", vendorInvoiceValue: "" },
    },
  },
  {
    id: "CPT-00480", module: "POA", createdBy: "u1",
    createdAt: daysAgo(2), updatedAt: daysAgo(1), status: "OPERATIONS_SUBMITTED",
    u1_submitted: true, u2_submitted: false,
    client: { clientName: "Client B", projectName: "Project Beta", clientId: "CL-0002", description: "POA request with estimated due date control before closure." },
    program: { poGenerateDate: daysAgo(3).slice(0,10), estimatedDueDate: daysAgo(-10).slice(0,10), poValue: 940000, poNumber: "PO-82/2026", invoiceDate: "", oemInvoiceNumber: "", oemInvoiceValue: "", paymentReceived: "" },
  },
  {
    id: "CPT-00479", module: "POC", createdBy: "u2",
    createdAt: daysAgo(3), updatedAt: daysAgo(2), status: "CREATED",
    u1_submitted: false, u2_submitted: false,
    client: { clientName: "Client C", projectName: "Project Gamma", clientId: "CL-0003", description: "POC record retained without program-specific changes." },
    program: { pocCode: "POC-2226", pocClient: "Client C", pocValue: 220000, poApplied: "yes", invoiceDate: "", invoiceValue: "", paymentReceived: "" },
  },
  {
    id: "CPT-00478", module: "MAP Lite", createdBy: "u2",
    createdAt: daysAgo(5), updatedAt: daysAgo(0), status: "CLOSED",
    u1_submitted: true, u2_submitted: true,
    client: { clientName: "Client D", projectName: "Project Delta", clientId: "CL-0004", description: "Completed MAP Lite mobilize closure with payment received." },
    program: {
      frId: "FR-8810", type: "mobilize", mobilizeOwner: "u2",
      mobilize: { company: "softwareone", poValue: "", poNumber: "", softwareOneValue: 92000, paymentReceived: "yes", vendorInvoiceNumber: "OEM-1121", vendorInvoiceValue: 92000 },
      closure: { finalClosedAt: daysAgo(0) },
    },
  },
  {
    id: "CPT-00477", module: "AMM", createdBy: "u1",
    createdAt: daysAgo(6), updatedAt: daysAgo(4), status: "CREATED",
    u1_submitted: false, u2_submitted: false,
    client: { clientName: "Client E", projectName: "Project Epsilon", clientId: "CL-0005", description: "AMM Assess record pending operations input." },
    program: { ammId: "AMM-2041", type: "access", accessOwner: "u1",
      access: { vendorId: "", vendorName: "", company: "", softwareOneValue: "", paymentReceived: "", vendorInvoiceNumber: "", vendorInvoiceValue: "" } },
  },
];

const Field = ({ label, required, hint, autofilled, owner, children }) => (
  <div className="field">
    <div className="field-label">
      <span>{label}{required && <span className="req"> *</span>}</span>
      {autofilled && (<span className="field-badge"><Icon name="wand" size={10} /> auto-filled</span>)}
      {owner && <span className="spacer" />}
      {owner && <OwnerBadge userId={owner} />}
    </div>
    {children}
    {hint && <div className="field-hint">{hint}</div>}
  </div>
);

const DateInput = ({ value, onChange, disabled, placeholder = "DD/MM/YY" }) => {
  const ref = React.useRef();
  const displayValue = fmtDate(value) === "—" ? "" : fmtDate(value);
  return (
    <div className="row" style={{ position: "relative", flex: 1 }}>
      <input
        className="input"
        style={{ flex: 1, paddingRight: 34, cursor: disabled ? "not-allowed" : "pointer" }}
        type="text"
        placeholder={placeholder}
        value={displayValue}
        readOnly
        onClick={() => !disabled && ref.current && ref.current.showPicker()}
        disabled={disabled}
      />
      <input 
        ref={ref}
        type="date"
        style={{ position: "absolute", opacity: 0, pointerEvents: "none", width: 0, height: 0, top: 0, left: 0 }}
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
      />
      <button 
        type="button" 
        style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", color: "var(--ink-3)", background: "none", border: "none", padding: 0, display: "grid", placeItems: "center" }}
        onClick={() => !disabled && ref.current && ref.current.showPicker()}
        disabled={disabled}
      >
        <Icon name="calendar" size={14} /> 
      </button>
    </div>
  );
};

const isFilled = (v) => v !== undefined && v !== null && (typeof v !== "string" || v.trim() !== "");
const isYesNo = (v) => v === "yes" || v === "no";
const normalizeCompanyValue = (value) => typeof value === "string" ? value.trim().toLowerCase() : "";
const isWorkflowModule = (record) => !!record && WORKFLOW_MODULES.includes(record.module);
const getWorkflowType = (record) => record && record.program && record.program.type ? record.program.type : "access";
const isAccessOpsSubmitted = (record) => {
  if (!record) return false;
  return !!(record.program && record.program.accessOpsSubmitted) || !!record.u1_submitted;
};
const isMobilizeOpsSubmitted = (record) => !!(record && record.program && record.program.mobilizeOpsSubmitted);
const isCurrentOpsStageSubmitted = (record) => {
  if (!isWorkflowModule(record)) return !!(record && record.u1_submitted);
  return getWorkflowType(record) === "mobilize" ? isMobilizeOpsSubmitted(record) : isAccessOpsSubmitted(record);
};
const isAccessFinanceSubmitted = (record) => {
  if (!record) return false;
  return !!(record.program && record.program.accessFinanceSubmitted) || !!record.u2_submitted;
};
const isMobilizeFinanceSubmitted = (record) => !!(record && record.program && record.program.mobilizeFinanceSubmitted);
const isCurrentFinanceStageSubmitted = (record) => {
  if (!isWorkflowModule(record)) return !!(record && record.u2_submitted);
  return getWorkflowType(record) === "mobilize" ? isMobilizeFinanceSubmitted(record) : isAccessFinanceSubmitted(record);
};
const hasFinancePending = (record) => {
  if (!record) return false;
  if (record.status === "CLOSED" || record.status === "completed") return false;
  if (!record.u1_submitted) return false;
  if (!isWorkflowModule(record)) return !record.u2_submitted;
  return getWorkflowType(record) === "mobilize" ? !isMobilizeFinanceSubmitted(record) : !isAccessFinanceSubmitted(record);
};
const isDateReached = (dateValue) => {
  if (!dateValue) return false;
  const due = new Date(`${dateValue}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return !Number.isNaN(due.getTime()) && due <= today;
};
const stageValueDone = (d = {}) => {
  const company = normalizeCompanyValue(d.company);
  return (company === "redington" && isFilled(d.poValue) && isFilled(d.poNumber)) ||
    (company === "softwareone" && isFilled(d.softwareOneValue)) ||
    (company === "others" && isFilled(d.otherCompany) && isFilled(d.poValue) && isFilled(d.poNumber));
};
const stageDetailsDone = (d, moduleName) => {
  return isFilled(d.company) && stageValueDone(d);
};
const financeDone = (d) => {
  if (!isYesNo(d.paymentReceived)) return false;
  if (d.paymentReceived === "no") return true;
  return isFilled(d.vendorInvoiceNumber) && isFilled(d.vendorInvoiceValue);
};
const poaFinanceDone = (p) => isFilled(p.invoiceDate) && isFilled(p.oemInvoiceNumber) && isFilled(p.oemInvoiceValue) && isYesNo(p.paymentReceived) && p.paymentReceived === "yes";
const pocFinanceDone = (p) => isFilled(p.invoiceDate) && isFilled(p.invoiceValue) && isYesNo(p.paymentReceived) && p.paymentReceived === "yes";

Object.assign(window, { uid, fmtDate, fmtDateTime, Icon, USERS, CLIENT_CATALOG, clientIdForName, syncClientByName, workflowTypeLabel, MODULES, WORKFLOW_MODULES, STATUS, StatusPill, Avatar, OwnerBadge, SEED_RECORDS, Field, DateInput, isFilled, isYesNo, normalizeCompanyValue, isWorkflowModule, getWorkflowType, isAccessOpsSubmitted, isMobilizeOpsSubmitted, isCurrentOpsStageSubmitted, isAccessFinanceSubmitted, isMobilizeFinanceSubmitted, isCurrentFinanceStageSubmitted, hasFinancePending, isDateReached, stageValueDone, stageDetailsDone, financeDone, poaFinanceDone, pocFinanceDone });
