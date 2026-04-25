// Main App — dashboard, list, detail, wizard, toasts, tweaks
const { useState, useEffect } = React;
const RECORDS_STORAGE_KEY = "cpt_records_v2";

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "accent": "green",
  "theme": "light"
}/*EDITMODE-END*/;

const ACCENT_PRESETS = {
  green: { accent: "#1F6F4A", accentSoft: "#E6F0EA", accentInk: "#0E3A26", darkAccent: "#4FAE7E", darkAccentSoft: "#16271E", darkAccentInk: "#B8E6CF" },
  blue:  { accent: "#2E6BE6", accentSoft: "#E7EEFB", accentInk: "#16356F", darkAccent: "#6E9BDB", darkAccentSoft: "#172134", darkAccentInk: "#BFD4F1" },
  violet:{ accent: "#7B3FE4", accentSoft: "#EFE8FC", accentInk: "#3A1C6E", darkAccent: "#A684F0", darkAccentSoft: "#1F1633", darkAccentInk: "#D4C4F5" },
  orange:{ accent: "#C84F1D", accentSoft: "#FBECE2", accentInk: "#5E240A", darkAccent: "#E8856A", darkAccentSoft: "#2A1A12", darkAccentInk: "#F4C7B5" },
  slate: { accent: "#2B3A4A", accentSoft: "#E6EAEE", accentInk: "#0F1A26", darkAccent: "#8EA2B8", darkAccentSoft: "#1A2028", darkAccentInk: "#CBD6E3" },
};

function applyTweaks({ accent, theme }) {
  const preset = ACCENT_PRESETS[accent] || ACCENT_PRESETS.green;
  const root = document.documentElement;
  root.setAttribute("data-theme", theme === "dark" ? "dark" : "light");
  if (theme === "dark") {
    root.style.setProperty("--accent", preset.darkAccent);
    root.style.setProperty("--accent-soft", preset.darkAccentSoft);
    root.style.setProperty("--accent-ink", preset.darkAccentInk);
  } else {
    root.style.setProperty("--accent", preset.accent);
    root.style.setProperty("--accent-soft", preset.accentSoft);
    root.style.setProperty("--accent-ink", preset.accentInk);
  }
}

function Sidebar({ view, listPreset, onNavigate, counts, currentUserId, setCurrentUserId }) {
  const cu = USERS[currentUserId];
  const otherId = currentUserId === "u1" ? "u2" : "u1";
  const isAllRecords = view === "records" && listPreset.moduleFilter === "all" && listPreset.statusFilter === "all";
  return (
    <aside className="sidebar">
      <div className="brand" style={{ paddingTop: 2, paddingBottom: 12 }}>
        <img src="marslab-logo.png" alt="MarsLab" style={{ height: 36, width: "auto", display: "block" }}/>
      </div>
      <div className="nav-section">Workspace</div>
      <button type="button" className={`nav-item ${view === "dashboard" ? "active" : ""}`} onClick={()=>onNavigate({ view: "dashboard" })}><Icon name="home" size={14} /> Dashboard</button>
      <button type="button" className={`nav-item ${isAllRecords ? "active" : ""}`} onClick={()=>onNavigate({ view: "records", moduleFilter: "all", statusFilter: "all" })}><Icon name="list" size={14} /> All Records<span className="count">{counts.all}</span></button>
      <button type="button" className={`nav-item ${view === "inbox" ? "active" : ""}`} onClick={()=>onNavigate({ view: "inbox", moduleFilter: "all", statusFilter: "all" })}><Icon name="inbox" size={14} /> My Inbox<span className="count">{counts.mine}</span></button>
      <div className="nav-section">Programs</div>
      {MODULES.map(m => (
        <button type="button" key={m} className={`nav-item ${view === "records" && listPreset.moduleFilter === m ? "active" : ""}`} onClick={()=>onNavigate({ view: "records", moduleFilter: m, statusFilter: "all" })}><span className="nav-dot" /> {m}</button>
      ))}
      <div className="nav-section">Workflow</div>
      <button type="button" className={`nav-item ${view === "records" && listPreset.statusFilter === "in-progress" ? "active" : ""}`} onClick={()=>onNavigate({ view: "records", moduleFilter: "all", statusFilter: "in-progress" })}><Icon name="clock" size={14} /> In Progress<span className="count">{counts["in-progress"]}</span></button>
      <button type="button" className={`nav-item ${view === "records" && listPreset.statusFilter === "finance-only-pending" ? "active" : ""}`} onClick={()=>onNavigate({ view: "records", moduleFilter: "all", statusFilter: "finance-only-pending" })}><Icon name="clock" size={14} /> Pending<span className="count">{counts["finance-only-pending"]}</span></button>
      <button type="button" className={`nav-item ${view === "records" && listPreset.statusFilter === "completed" ? "active" : ""}`} onClick={()=>onNavigate({ view: "records", moduleFilter: "all", statusFilter: "completed" })}><Icon name="check" size={14} /> Completed<span className="count">{counts.completed}</span></button>
      <div className="nav-section">Reference</div>
      <button type="button" className={`nav-item ${view === "system" ? "active" : ""}`} onClick={()=>onNavigate({ view: "system" })}><Icon name="file" size={14} /> System Design</button>

      <div className="sidebar-footer">
        <div style={{ fontSize: 10.5, color: "var(--ink-3)", padding: "0 4px 4px" }}>Acting as</div>
        <div className="user-switcher" onClick={()=>setCurrentUserId(otherId)} title={`Switch to ${USERS[otherId].name}`}>
          <Avatar user={cu} />
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontSize: 12.5, fontWeight: 500 }}>{cu.name}</div>
          </div>
          <Icon name="chevron-right" size={12} />
        </div>
      </div>
    </aside>
  );
}

function Dashboard({ records, onOpen, onCreate, currentUserId }) {
  const isOps = currentUserId === "u1";
  const stats = {
    all: records.length,
    completed: records.filter(r => r.status === "CLOSED" || r.status === "completed").length,
    pending: records.filter(r => r.status !== "CLOSED" && r.status !== "completed").length,
    mine: currentUserId === "u1"
      ? records.filter(r => r.status !== "CLOSED" && !r.u1_submitted).length
      : records.filter(r => hasFinancePending(r)).length,
  };
  const byModule = MODULES.map(m => ({ m, n: records.filter(r => r.module === m).length }));
  const recent = [...records].sort((a,b)=> new Date(b.updatedAt) - new Date(a.updatedAt)).slice(0,5);
  const completedRecords = records.filter(r => r.status === "CLOSED" || r.status === "completed").sort((a,b)=> new Date(b.updatedAt) - new Date(a.updatedAt)).slice(0,5);
  
  return (
    <div>
      <div className="section-head" style={{ marginBottom: 20 }}>
        <div>
          <h1 className="page-title">Overview</h1>
          <div className="page-sub">Live view of every active CPT record across programs.</div>
        </div>
        {isOps && <button className="btn primary" onClick={onCreate}><Icon name="plus" size={14} /> Create Record<span className="kbd" style={{ marginLeft: 4, borderColor: "rgba(255,255,255,0.4)", color: "rgba(255,255,255,0.8)" }}>N</span></button>}
      </div>
      <div className="stat-grid">
        <div className="stat"><div className="stat-label">Total Records</div><div className="stat-val">{stats.all}</div><div className="stat-sub">across {MODULES.length} programs</div></div>
        <div className="stat"><div className="stat-label">Pending</div><div className="stat-val">{stats.pending}</div><div className="stat-sub">awaiting user input</div></div>
        <div className="stat"><div className="stat-label">Needs You</div><div className="stat-val" style={{ color: "var(--accent)" }}>{stats.mine}</div><div className="stat-sub">{USERS[currentUserId].name} · action required</div></div>
        <div className="stat"><div className="stat-label">Completed</div><div className="stat-val">{stats.completed}</div><div className="stat-sub">locked & archived</div></div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 18 }}>
        <div className="col" style={{ gap: 18 }}>
          <div className="card">
            <div className="card-header"><h3 className="section-title">Recent activity</h3><span className="spacer" /><span className="muted" style={{ fontSize: 12 }}>Sorted by last update</span></div>
            <table className="table">
              <thead><tr><th>Record</th><th>Program</th><th>Client</th><th>Status</th><th>Updated</th></tr></thead>
              <tbody>
                {recent.map(r => (
                  <tr key={r.id} onClick={()=>onOpen(r.id)}>
                    <td className="id">{r.id}</td>
                    <td><span className="module-tag" data-module={r.module}>{r.module}</span></td>
                    <td><div style={{ fontWeight: 500 }}>{r.client.clientName}</div><div className="muted" style={{ fontSize: 11.5 }}>{r.client.projectName}</div></td>
                    <td><StatusPill status={r.status}/></td>
                    <td className="muted">{fmtDateTime(r.updatedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {completedRecords.length > 0 && (
            <div className="card">
              <div className="card-header"><h3 className="section-title">Recently completed</h3><span className="spacer" /><span className="muted" style={{ fontSize: 12 }}>Locked & Archived</span></div>
              <table className="table">
                <thead><tr><th>Record</th><th>Program</th><th>Client</th><th>Status</th><th>Updated</th></tr></thead>
                <tbody>
                  {completedRecords.map(r => (
                    <tr key={r.id} onClick={()=>onOpen(r.id)}>
                      <td className="id">{r.id}</td>
                      <td><span className="module-tag" data-module={r.module}>{r.module}</span></td>
                      <td><div style={{ fontWeight: 500 }}>{r.client.clientName}</div><div className="muted" style={{ fontSize: 11.5 }}>{r.client.projectName}</div></td>
                      <td><StatusPill status={r.status}/></td>
                      <td className="muted">{fmtDateTime(r.updatedAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header"><h3 className="section-title">By program</h3></div>
          <div className="card-body">
            <div className="col" style={{ gap: 10 }}>
              {byModule.map(({m, n}) => {
                const pct = records.length ? (n / records.length) * 100 : 0;
                return (
                  <div key={m}>
                    <div className="row" style={{ justifyContent: "space-between", fontSize: 12.5, marginBottom: 4 }}>
                      <span className="module-tag" data-module={m}>{m}</span>
                      <span className="mono">{n}</span>
                    </div>
                    <div style={{ height: 6, background: "var(--surface-2)", borderRadius: 3, overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${pct}%`, background: "var(--accent)" }}/>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="divider"/>
            <div className="col" style={{ gap: 8, fontSize: 12.5 }}>
              <div className="row gap-sm">
                <span className="chip accent"><Icon name="bell" size={11}/> Zoho Cliq</span>
                <span className="chip">Auto-timestamp</span>
              </div>
              <div className="auto-hint"><Icon name="clock" size={11}/> Page 1 captures date & time automatically.</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const recordsTitleForPreset = (preset, filterToMine = false) => {
  if (filterToMine) return "My Inbox";
  if (preset.moduleFilter && preset.moduleFilter !== "all") return preset.moduleFilter;
  if (preset.statusFilter === "in-progress") return "In Progress";
  if (preset.statusFilter === "pending-u2" || preset.statusFilter === "finance-only-pending") return "Pending";
  if (preset.statusFilter === "completed") return "Completed";
  return "All Records";
};

function RecordsList({ records, onOpen, onCreate, currentUserId, filterToMine, preset = { moduleFilter: "all", statusFilter: "all", workflowFilter: "all", key: 0 }, onPresetChange }) {
  const [q, setQ] = useState("");
  const [moduleFilter, setModuleFilter] = useState(preset.moduleFilter || "all");
  const [statusFilter, setStatusFilter] = useState(preset.statusFilter || "all");
  const [workflowFilter, setWorkflowFilter] = useState(preset.workflowFilter || "all");
  const listTitle = recordsTitleForPreset({ moduleFilter, statusFilter }, filterToMine);
  const changeModuleFilter = (next) => {
    setModuleFilter(next);
    onPresetChange && onPresetChange({ moduleFilter: next, statusFilter, workflowFilter });
  };
  const changeStatusFilter = (next) => {
    setStatusFilter(next);
    onPresetChange && onPresetChange({ moduleFilter, statusFilter: next, workflowFilter });
  };
  const changeWorkflowFilter = (next) => {
    setWorkflowFilter(next);
    onPresetChange && onPresetChange({ moduleFilter, statusFilter, workflowFilter: next });
  };
  useEffect(() => {
    setModuleFilter(preset.moduleFilter || "all");
    setStatusFilter(preset.statusFilter || "all");
    setWorkflowFilter(preset.workflowFilter || "all");
    setQ("");
  }, [preset.key]);
  const showFinancePendingSections = statusFilter === "finance-only-pending";
  const filtered = records.filter(r => {
    if (filterToMine) {
      if (currentUserId === "u1") return r.status !== "CLOSED" && !r.u1_submitted;
      if (currentUserId === "u2" && !hasFinancePending(r)) return false;
    }
    if (moduleFilter !== "all" && r.module !== moduleFilter) return false;
    
    if (statusFilter === "in-progress" && (r.status === "CLOSED" || r.status === "completed")) return false;
    if (statusFilter === "pending-u1" && (!(!r.u1_submitted && r.status !== "CLOSED"))) return false;
    if ((statusFilter === "pending-u2" || statusFilter === "finance-only-pending") && !hasFinancePending(r)) return false;
    if (statusFilter === "completed" && !(r.status === "CLOSED" || r.status === "completed")) return false;

    if (q) {
      const s = q.toLowerCase();
      return r.id.toLowerCase().includes(s) || r.client.clientName.toLowerCase().includes(s) || r.client.projectName.toLowerCase().includes(s);
    }
    return true;
  });
  const assessPending = showFinancePendingSections ? filtered.filter(r => isWorkflowModule(r) && getWorkflowType(r) === "access") : [];
  const mobilizePending = showFinancePendingSections ? filtered.filter(r => isWorkflowModule(r) && getWorkflowType(r) === "mobilize") : [];
  const otherPending = showFinancePendingSections ? filtered.filter(r => !isWorkflowModule(r)) : [];
  const isOps = currentUserId === "u1";
  return (
    <div>
      <div className="section-head" style={{ marginBottom: 16 }}>
        <div>
          <h1 className="page-title">{listTitle}</h1>
          <div className="page-sub">{filterToMine
            ? `${filtered.length} record${filtered.length === 1 ? "" : "s"} awaiting ${USERS[currentUserId].name}'s input.`
            : `${filtered.length} of ${records.length} records.`}</div>
        </div>
        {isOps && <button className="btn primary" onClick={onCreate}><Icon name="plus" size={14} /> Create Record</button>}
      </div>
      <div className="card">
        <div className="card-header" style={{ padding: "10px 14px", gap: 8 }}>
          <div className="search">
            <Icon name="search" size={14} />
            <input placeholder="Search ID, client, project…" value={q} onChange={e=>setQ(e.target.value)} />
          </div>
          <div className="seg">
            <button className={moduleFilter === "all" ? "on" : ""} onClick={()=>changeModuleFilter("all")}>All programs</button>
            {MODULES.map(m => (<button key={m} className={moduleFilter === m ? "on" : ""} onClick={()=>changeModuleFilter(m)}>{m}</button>))}
          </div>
          <div className="spacer" />
          <div className="seg">
            <button className={statusFilter === "all" ? "on" : ""} onClick={()=>changeStatusFilter("all")}>All</button>
            <button className={statusFilter === "in-progress" ? "on" : ""} onClick={()=>changeStatusFilter("in-progress")}>In progress</button>
            <button className={statusFilter === "finance-only-pending" ? "on" : ""} onClick={()=>changeStatusFilter("finance-only-pending")}>Pending</button>
            <button className={statusFilter === "completed" ? "on" : ""} onClick={()=>changeStatusFilter("completed")}>Completed</button>
          </div>
        </div>
        {showFinancePendingSections ? (
          <div className="card-body" style={{ paddingTop: 14 }}>
            {[
              { key: "access", title: "Assess", rows: assessPending },
              { key: "mobilize", title: "Mobilize", rows: mobilizePending },
            ].map(section => (
              <div key={section.key} style={{ marginBottom: 18 }}>
                <div className="row" style={{ justifyContent: "space-between", marginBottom: 10 }}>
                  <h3 className="section-title" style={{ margin: 0 }}>{section.title}</h3>
                  <span className="muted" style={{ fontSize: 12 }}>{section.rows.length} record{section.rows.length === 1 ? "" : "s"}</span>
                </div>
                <table className="table">
                  <thead>
                    <tr>
                      <th style={{ width: 110 }}>ID</th><th style={{ width: 110 }}>Program</th>
                      <th>Client / Project</th><th style={{ width: 160 }}>Status</th>
                      <th style={{ width: 110 }}>Created by</th><th style={{ width: 170 }}>Updated</th>
                    </tr>
                  </thead>
                  <tbody>
                    {section.rows.map(r => (
                      <tr key={r.id} onClick={()=>onOpen(r.id)}>
                        <td className="id">{r.id}</td>
                        <td><span className="module-tag" data-module={r.module}>{r.module}</span></td>
                        <td><div style={{ fontWeight: 500 }}>{r.client.clientName}</div><div className="muted" style={{ fontSize: 11.5 }}>{r.client.projectName} · <span className="mono">{r.client.clientId}</span></div></td>
                        <td><StatusPill status={r.status}/></td>
                        <td><OwnerBadge userId={r.createdBy}/></td>
                        <td className="muted">{fmtDateTime(r.updatedAt)}</td>
                      </tr>
                    ))}
                    {section.rows.length === 0 && (<tr><td colSpan="6"><div className="empty-state">No {section.title.toLowerCase()} records pending.</div></td></tr>)}
                  </tbody>
                </table>
              </div>
            ))}
            {otherPending.length > 0 && (
              <div style={{ marginBottom: 6 }}>
                <div className="row" style={{ justifyContent: "space-between", marginBottom: 10 }}>
                  <h3 className="section-title" style={{ margin: 0 }}>Other</h3>
                  <span className="muted" style={{ fontSize: 12 }}>{otherPending.length} record{otherPending.length === 1 ? "" : "s"}</span>
                </div>
                <table className="table">
                  <thead>
                    <tr>
                      <th style={{ width: 110 }}>ID</th><th style={{ width: 110 }}>Program</th>
                      <th>Client / Project</th><th style={{ width: 160 }}>Status</th>
                      <th style={{ width: 110 }}>Created by</th><th style={{ width: 170 }}>Updated</th>
                    </tr>
                  </thead>
                  <tbody>
                    {otherPending.map(r => (
                      <tr key={r.id} onClick={()=>onOpen(r.id)}>
                        <td className="id">{r.id}</td>
                        <td><span className="module-tag" data-module={r.module}>{r.module}</span></td>
                        <td><div style={{ fontWeight: 500 }}>{r.client.clientName}</div><div className="muted" style={{ fontSize: 11.5 }}>{r.client.projectName} · <span className="mono">{r.client.clientId}</span></div></td>
                        <td><StatusPill status={r.status}/></td>
                        <td><OwnerBadge userId={r.createdBy}/></td>
                        <td className="muted">{fmtDateTime(r.updatedAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {filtered.length === 0 && <div className="empty-state">No records match these filters.</div>}
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th style={{ width: 110 }}>ID</th><th style={{ width: 110 }}>Program</th>
                <th>Client / Project</th><th style={{ width: 160 }}>Status</th>
                <th style={{ width: 110 }}>Created by</th><th style={{ width: 170 }}>Updated</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(r => (
                <tr key={r.id} onClick={()=>onOpen(r.id)}>
                  <td className="id">{r.id}</td>
                  <td><span className="module-tag" data-module={r.module}>{r.module}</span></td>
                  <td><div style={{ fontWeight: 500 }}>{r.client.clientName}</div><div className="muted" style={{ fontSize: 11.5 }}>{r.client.projectName} · <span className="mono">{r.client.clientId}</span></div></td>
                  <td><StatusPill status={r.status}/></td>
                  <td><OwnerBadge userId={r.createdBy}/></td>
                  <td className="muted">{fmtDateTime(r.updatedAt)}</td>
                </tr>
              ))}
              {filtered.length === 0 && (<tr><td colSpan="6"><div className="empty-state">No records match these filters.</div></td></tr>)}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

const missingFields = (fields) => fields.filter(f => !isFilled(f.value)).map(f => f.label);
const missingStageFields = (label, d = {}, moduleName) => {
  const company = normalizeCompanyValue(d.company);
  const fields = [];
  fields.push({ label: `${label} Company`, value: d.company });
  if (company === "redington") {
    fields.push({ label: `${label} PO Value`, value: d.poValue });
    fields.push({ label: `${label} PO Number`, value: d.poNumber });
  }
  if (company === "softwareone") fields.push({ label: `${label} SoftwareOne Value`, value: d.softwareOneValue });
  if (company === "others") {
    fields.push({ label: `${label} Other Company`, value: d.otherCompany });
    fields.push({ label: `${label} PO Value`, value: d.poValue });
    fields.push({ label: `${label} PO Number`, value: d.poNumber });
  }
  return missingFields(fields);
};
const missingCompanyStepFields = (label, d = {}) => {
  const fields = [{ label: `${label} Company`, value: d.company }];
  if (normalizeCompanyValue(d.company) === "others") fields.push({ label: `${label} Other Company`, value: d.otherCompany });
  return missingFields(fields);
};
const missingFinanceFields = (label, d = {}) => {
  const fields = [{ label: `${label} Payment Received`, value: d.paymentReceived }];
  if (d.paymentReceived === "yes") fields.push({ label: `${label} Vendor Invoice Number`, value: d.vendorInvoiceNumber }, { label: `${label} Vendor Invoice Value`, value: d.vendorInvoiceValue });
  return missingFields(fields);
};
const missingRequiredForModuleStep = (record, asUser) => {
  const p = record.program || {};
  if (record.module === "POA") {
    return asUser === "u1"
      ? missingFields([
          { label: "PO Generate Date", value: p.poGenerateDate },
          { label: "Estimated Due Date", value: p.estimatedDueDate },
          { label: "OEM PO Value", value: p.poValue },
          { label: "OEM PO Number", value: p.poNumber },
        ])
      : missingFields([
          { label: "Invoice Date", value: p.invoiceDate },
          { label: "OEM Invoice Number", value: p.oemInvoiceNumber },
          { label: "OEM Invoice Value", value: p.oemInvoiceValue },
          { label: "Payment Received", value: p.paymentReceived },
        ]);
  }
  if (record.module === "POC") {
    return asUser === "u1"
      ? missingFields([
          { label: "POC Code", value: p.pocCode },
          { label: "Client Name", value: p.pocClient },
          { label: "POC Value", value: p.pocValue },
          { label: "POC Applied", value: p.poApplied },
        ])
        : missingFields([
          { label: "Invoice Date", value: p.invoiceDate },
          { label: "Invoice Value", value: p.invoiceValue },
          { label: "Payment Received", value: p.paymentReceived },
        ]);
  }
  if (["MAP 2.0", "MAP Lite", "AMM"].includes(record.module)) {
    const idKey = record.module === "AMM" ? "ammId" : "frId";
    const idLabel = record.module === "AMM" ? "AMM ID" : "FR ID";
    if (asUser === "u1") {
      const required = missingFields([{ label: idLabel, value: p[idKey] }, { label: "Type", value: p.type }]);
      if (!p.type) return required;
      if (record.module === "MAP Lite" && p.type === "access") {
        return [
          ...required,
          ...missingStageFields("Assess", p.access, record.module),
          ...missingStageFields("Mobilize", p.mobilize, record.module),
        ];
      }
      return [...required, ...missingStageFields(workflowTypeLabel(p.type), p[p.type], record.module)];
    }
    return getWorkflowType(record) === "mobilize"
      ? missingFinanceFields("Mobilize", p.mobilize)
      : missingFinanceFields("Assess", p.access);
  }
  return [];
};

function describeCompletion(r) {
  const sections = [];
  const gateReasons = [];
  let canTempClose = false;
  let tempCloseReason = "";
  const c = r.client || {};
  const accessOpsSubmitted = isWorkflowModule(r) ? isAccessOpsSubmitted(r) : !!r.u1_submitted;
  const currentOpsSubmitted = isWorkflowModule(r) ? isCurrentOpsStageSubmitted(r) : !!r.u1_submitted;
  const accessFinanceSubmitted = isWorkflowModule(r) ? isAccessFinanceSubmitted(r) : !!r.u2_submitted;
  const currentFinanceSubmitted = isWorkflowModule(r) ? isCurrentFinanceStageSubmitted(r) : !!r.u2_submitted;
  sections.push({ label: "Client details", owner: r.createdBy,
    done: isFilled(c.clientName) && isFilled(c.projectName) && isFilled(c.clientId) && isFilled(c.description) });
  
  sections.push({ label: "Operations submitted", owner: "u1", done: currentOpsSubmitted });
  sections.push({ label: "Finance submitted", owner: "u2", done: currentFinanceSubmitted });
  
  if (!currentOpsSubmitted) gateReasons.push("Operations section must be submitted.");
  if (!currentFinanceSubmitted) gateReasons.push("Finance section must be submitted.");

  const p = r.program || {};
  if (r.module === "POA") {
    sections.push({ label: "Operation · OEM PO info", owner: "u1", done: isFilled(p.poGenerateDate) && isFilled(p.estimatedDueDate) && isFilled(p.poValue) && isFilled(p.poNumber) });
    sections.push({ label: "Finance · OEM Invoice", owner: "u2", done: isFilled(p.invoiceDate) && isFilled(p.oemInvoiceNumber) && isFilled(p.oemInvoiceValue) && isFilled(p.paymentReceived) });
    if (isFilled(p.estimatedDueDate)) {
      const dueReached = isDateReached(p.estimatedDueDate);
      sections.push({ label: `Closure date gate · ${fmtDate(p.estimatedDueDate)}`, owner: "u1", done: dueReached });
      if (!dueReached) gateReasons.push(`POA closure opens after ${fmtDate(p.estimatedDueDate)}.`);
    }
  } else if (r.module === "POC") {
    sections.push({ label: "Operation · POC info", owner: "u1", done: isFilled(p.pocCode) && isFilled(p.pocClient) && isFilled(p.pocValue) && isFilled(p.poApplied) });
    sections.push({ label: "Finance · POC Allocation", owner: "u2", done: isFilled(p.invoiceDate) && isFilled(p.invoiceValue) && isFilled(p.paymentReceived) });
  } else if (r.module === "MAP Lite") {
    if (!p.type) {
      sections.push({ label: "Operation · Type", owner: "u1", done: false });
    } else {
      const access = p.access || {};
      const mobilize = p.mobilize || {};
      const accessDone = stageDetailsDone(access, r.module);
      const mobilizeDone = stageDetailsDone(mobilize, r.module);
      
      sections.push({ label: "Operation · Assess details", owner: p.accessOwner || "u1", done: accessDone && accessOpsSubmitted });
      sections.push({ label: "Finance · Assess payment", owner: "u2", done: financeDone(access) && accessFinanceSubmitted });
      
      if (p.type === "access") {
        gateReasons.push("Switch to Mobilize stage to complete final details.");
      }
      
      sections.push({ label: "Operation · Mobilize details", owner: p.mobilizeOwner || p.accessOwner || "u1", done: mobilizeDone && isMobilizeOpsSubmitted(r) });
      if (p.type === "mobilize") {
        sections.push({ label: "Finance · Mobilize payment", owner: "u2", done: financeDone(mobilize) && isMobilizeFinanceSubmitted(r) });
      }
    }
  } else {
    const access = p.access || {};
    const mobilize = p.mobilize || {};
    sections.push({ label: "Operation · Assess details", owner: p.accessOwner || "u1", done: stageDetailsDone(access, r.module) && accessOpsSubmitted });
    sections.push({ label: "Finance · Assess payment", owner: "u2", done: financeDone(access) && accessFinanceSubmitted });
    
    if (p.type === "mobilize") {
      sections.push({ label: "Operation · Mobilize details", owner: p.mobilizeOwner || "u1", done: stageDetailsDone(mobilize, r.module) && isMobilizeOpsSubmitted(r) });
      sections.push({ label: "Finance · Mobilize payment", owner: "u2", done: financeDone(mobilize) && isMobilizeFinanceSubmitted(r) });
    } else {
      gateReasons.push("Switch to Mobilize stage to complete final details.");
    }
  }
  return { sections, canComplete: sections.every(s => s.done) && gateReasons.length === 0, gateReasons, canTempClose, tempCloseReason };
};

function ClientDetailsFields({ client, setClient, locked }) {
  const options = CLIENT_CATALOG.some(c => c.name === client.clientName) || !client.clientName
    ? CLIENT_CATALOG
    : [{ name: client.clientName, id: client.clientId }, ...CLIENT_CATALOG];
  const update = (patch) => setClient({ ...client, ...patch });
  return (
    <div className="grid-2">
      <Field label="Client Name" required>
        <select className="select" disabled={locked} value={client.clientName || ""} onChange={e=>setClient(syncClientByName(client, e.target.value))}>
          <option value="">Select client</option>
          {options.map(c => <option key={c.id || c.name} value={c.name}>{c.name}</option>)}
        </select>
      </Field>
      <Field label="Client ID" required hint="Generated from the selected client name.">
        <input className="input" readOnly value={client.clientId || ""} placeholder="Auto-generated" />
      </Field>
      <Field label="Project Name" required>
        <input className="input" disabled={locked} placeholder="Project name" value={client.projectName || ""} onChange={e=>update({projectName: e.target.value})}/>
      </Field>
      <Field label="Description - In Detail" required>
        <textarea className="input textarea" disabled={locked} placeholder="Detailed scope, context, and handoff notes" value={client.description || ""} onChange={e=>update({description: e.target.value})}/>
      </Field>
    </div>
  );
}

function ReviewPage({ record, onBack }) {
  return (
    <div>
      <div className="row" style={{ marginBottom: 14 }}>
        <button className="btn ghost sm" onClick={onBack}><Icon name="arrow-left" size={12}/> Back</button>
      </div>
      <h1 className="page-title">Review</h1>
      <div className="card">
        <div className="card-body">
          <pre>{JSON.stringify(record, null, 2)}</pre>
        </div>
      </div>
    </div>
  );
}

function RecordDetail({ record, setRecord, asUser, onBack, onComplete, onNotify, onReview, onProgressSubmit, onCompanySaved }) {
  const locked = record.status === "completed" || record.status === "CLOSED";
  const [draft, setDraft] = useState(record);
  useEffect(()=>setDraft(record), [record.id]);
  const save = () => {
    const next = { ...draft, updatedAt: new Date().toISOString() };
    setRecord(next);
    onNotify({ title: `${USERS[asUser].name} updated ${record.id}`, msg: `${USERS[asUser === "u1" ? "u2" : "u1"].name} will be notified via Zoho Cliq.` });
  };
  const submitCurrentSection = () => {
    const missing = missingRequiredForModuleStep(draft, asUser);
    if (missing.length) {
      onNotify({ title: "Submit blocked", msg: `Fill required fields: ${missing.slice(0, 4).join(", ")}${missing.length > 4 ? "..." : ""}.` });
      return null;
    }
    const nowIso = new Date().toISOString();
    const isU1 = asUser === "u1";
    const stageType = getWorkflowType(draft);
    const workflowPatch = isWorkflowModule(draft)
      ? (isU1
          ? (stageType === "mobilize"
              ? { program: { ...(draft.program || {}), mobilizeOpsSubmitted: true } }
              : { program: { ...(draft.program || {}), accessOpsSubmitted: true } })
          : (stageType === "mobilize"
              ? { program: { ...(draft.program || {}), mobilizeFinanceSubmitted: true } }
              : { program: { ...(draft.program || {}), accessFinanceSubmitted: true } }))
      : {};
    const submittedNext = {
      ...draft,
      ...workflowPatch,
      updatedAt: nowIso,
      [isU1 ? "u1_submitted" : "u2_submitted"]: true,
      status: isU1 ? "OPERATIONS_SUBMITTED" : "FINANCE_SUBMITTED",
    };
    const nextCompletion = describeCompletion(submittedNext);
    const shouldAutoComplete = nextCompletion.canComplete && (!isWorkflowModule(draft) || isU1);
    const finalizedNext = shouldAutoComplete
      ? {
          ...submittedNext,
          status: "CLOSED",
          updatedAt: nowIso,
          program: draft.module === "MAP Lite"
            ? { ...(submittedNext.program || {}), closure: { ...(((submittedNext.program || {}).closure) || {}), finalClosedAt: nowIso } }
            : submittedNext.program,
        }
      : submittedNext;
    setDraft(finalizedNext);
    setRecord(finalizedNext);
    return { next: finalizedNext, autoCompleted: shouldAutoComplete };
  };
  const saveToInProgress = () => {
    const missing = missingRequiredForModuleStep(draft, asUser);
    if (missing.length) {
      onNotify({ title: "Submit blocked", msg: `Fill required fields: ${missing.slice(0, 4).join(", ")}${missing.length > 4 ? "..." : ""}.` });
      return null;
    }
    const next = { ...draft, status: "in-progress", updatedAt: new Date().toISOString() };
    setDraft(next);
    setRecord(next);
    return next;
  };
  const saveCompanyToInProgress = () => {
    const program = draft.program || {};
    const kind = getWorkflowType(draft);
    const stage = program[kind] || {};
    const missing = isWorkflowModule(draft) ? missingCompanyStepFields(workflowTypeLabel(kind), stage) : [];
    if (missing.length) {
      onNotify({ title: "Submit blocked", msg: `Fill required fields: ${missing.join(", ")}.` });
      return null;
    }
    const nextProgram = isWorkflowModule(draft)
      ? { ...program, [kind]: { ...stage, companySubmitted: true } }
      : program;
    const next = { ...draft, program: nextProgram, status: "in-progress", updatedAt: new Date().toISOString() };
    setDraft(next);
    setRecord(next);
    return next;
  };
  const handleSubmit = () => {
    const result = submitCurrentSection();
    if (!result) return;
    if (result.autoCompleted) {
      onComplete && onComplete(result.next);
      return;
    }
    onNotify({ title: `${record.id} submitted`, msg: `${USERS[asUser].name} submitted their section.` });
  };
  const handleProgressSubmit = () => {
    const result = submitCurrentSection();
    if (!result) return;
    if (result.autoCompleted) {
      onComplete && onComplete(result.next);
      return;
    }
    onNotify({ title: `${record.id} submitted`, msg: `${USERS[asUser].name} submitted the record to Pending Finance.` });
    onProgressSubmit && onProgressSubmit(result.next);
  };
  const handleCompanySubmit = () => {
    const next = saveCompanyToInProgress();
    if (!next) return;
    onNotify({ title: `${record.id} saved`, msg: `${USERS[asUser].name} saved the company details to In Progress.` });
    onCompanySaved && onCompanySaved(next);
  };
  const completionState = describeCompletion(draft);
  const tempClose = () => {
    if (!completionState.canTempClose) {
      onNotify({ title: `${record.id} temporary closure blocked`, msg: completionState.tempCloseReason || "Required Assess fields are still pending." });
      return;
    }
    const nowIso = new Date().toISOString();
    const next = {
      ...draft,
      status: "temp-closed",
      updatedAt: nowIso,
      program: {
        ...(draft.program || {}),
        closure: { ...((draft.program && draft.program.closure) || {}), tempClosedAt: nowIso },
      },
    };
    setDraft(next);
    setRecord(next);
    onNotify({ title: `${record.id} temporarily closed`, msg: `Assess is temporarily closed. Mobilize remains open for final closure.` });
  };
  const showTempClose = draft.module === "MAP Lite" && draft.program && draft.program.type === "access" && !(draft.program.closure && draft.program.closure.tempClosedAt);
  const userSubmitted = asUser === "u1" ? isCurrentOpsStageSubmitted(draft) : isCurrentFinanceStageSubmitted(draft);
  const isFinance = asUser === "u2";
  const isOps = asUser === "u1";
  const bothSubmitted = draft.u1_submitted && draft.u2_submitted;
  const showReplace = bothSubmitted && isOps;

  return (
    <div>
      <div className="row" style={{ marginBottom: 14 }}>
        <button className="btn ghost sm" onClick={onBack}><Icon name="arrow-left" size={12}/> Back</button>
        <span className="spacer" />
        {!locked && (<>
          <button className="btn sm" onClick={()=>onNotify({ title: `${record.id} reminder sent`, msg: `Operations and Finance were notified. Weekly reminder remains assigned to Operations.` })}><Icon name="bell" size={12}/> Send Reminder</button>
          {(!userSubmitted || showReplace) && <button className="btn sm" onClick={save}>Save changes</button>}
          {!userSubmitted && <button className="btn sm" onClick={handleSubmit}><Icon name="check" size={12}/> Submit Section</button>}
          {showReplace && (
            <button 
              className={`btn sm ${completionState.canComplete ? "primary" : "ghost"}`} 
              onClick={()=>onComplete(draft)}
              title={completionState.canComplete ? "Finalize and close" : "Missing: " + completionState.gateReasons.join(". ")}
            >
              <Icon name={completionState.canComplete ? "check" : "lock"} size={12}/> 
              {completionState.canComplete ? "Complete" : "Pending Fields..."}
            </button>
          )}
          {isFinance && showTempClose && <button className="btn sm" onClick={tempClose} title={completionState.tempCloseReason || "Temporary close Assess"}><Icon name="lock" size={12}/> Temp Close Assess</button>}
        </>)}
      </div>
      <div className="row" style={{ alignItems: "flex-start", gap: 10, marginBottom: 4 }}>
        <div>
          <div className="row gap-sm" style={{ marginBottom: 6 }}>
            <span className="module-tag" data-module={record.module}>{record.module}</span>
            <StatusPill status={record.status}/>
            <span className="tag">{record.id}</span>
          </div>
          <h1 className="page-title">{record.client.clientName} · <span style={{ color: "var(--ink-3)", fontWeight: 500 }}>{record.client.projectName}</span></h1>
          <div className="page-sub">Created {fmtDateTime(record.createdAt)} by {USERS[record.createdBy].name} · Last updated {fmtDateTime(record.updatedAt)}</div>
        </div>
      </div>
      {locked && (<div className="locked-banner" style={{ marginTop: 14 }}><Icon name="lock" size={14}/> This record is <strong>Completed</strong> and locked. No further edits are permitted.</div>)}
      <div className="detail-grid" style={{ marginTop: 18 }}>
        <div className="col" style={{ gap: 14 }}>
          <div className="card">
            <div className="card-header"><h3 className="section-title">Client details</h3><span className="spacer"/><span className="muted" style={{ fontSize: 11.5 }}>{locked ? "Locked" : "Editable until your section is submitted"}</span></div>
            <div className="card-body">
              <ClientDetailsFields client={draft.client} setClient={(client)=>setDraft({...draft, client})} locked={locked || userSubmitted}/>
            </div>
          </div>
          <div className="card">
            <div className="card-header"><h3 className="section-title">{record.module} · Program details</h3><span className="spacer"/>{record.program && record.program.type && (<span className="tag" style={{ textTransform: "uppercase" }}>{workflowTypeLabel(record.program.type)}</span>)}</div>
            <div className="card-body"><ModuleForm record={draft} setRecord={setDraft} asUser={asUser} locked={locked} onComplete={onComplete} onSubmit={handleSubmit} completionState={completionState} onReview={onReview} onProgressSubmit={handleProgressSubmit} onCompanySubmit={handleCompanySubmit} onCompanySaved={onCompanySaved} /></div>
          </div>
        </div>
        <div className="col" style={{ gap: 14 }}>
          <div className="card">
            <div className="card-header"><h3 className="section-title">Page 1 · Header</h3></div>
            <div className="card-body">
              <div className="meta-list">
                <div className="meta-row"><span className="k">Record ID</span><span className="v mono">{record.id}</span></div>
                <div className="meta-row"><span className="k">Captured at</span><span className="v">{fmtDateTime(record.createdAt)}</span></div>
                <div className="meta-row"><span className="k">Captured by</span><span className="v"><OwnerBadge userId={record.createdBy}/></span></div>
                <div className="meta-row"><span className="k">Last edit</span><span className="v">{fmtDateTime(record.updatedAt)}</span></div>
              </div>
              <div className="auto-hint"><Icon name="clock" size={11}/> Timestamp is system-generated on create.</div>
            </div>
          </div>
          <div className="card">
            <div className="card-header"><h3 className="section-title">Completion</h3></div>
            <div className="card-body">
              <div className="col" style={{ gap: 8 }}>
                {completionState.sections.map((s, i) => (
                  <div key={i} className="row" style={{ justifyContent: "space-between", fontSize: 12.5 }}>
                    <span className="row gap-sm">
                      {s.done ? <span style={{color:"var(--accent)"}}><Icon name="check" size={12}/></span> : <span style={{color:"var(--ink-4)"}}><Icon name="dot" size={12}/></span>}
                      {s.label}
                    </span>
                    <OwnerBadge userId={s.owner}/>
                  </div>
                ))}
              </div>
              <div className="divider"/>
              {draft.program && draft.program.closure && draft.program.closure.tempClosedAt && (
                <div className="auto-hint"><Icon name="lock" size={11}/> Assess temporarily closed on {fmtDateTime(draft.program.closure.tempClosedAt)}.</div>
              )}
              {completionState.gateReasons.map((reason, i) => (
                <div key={i} className="auto-hint warn"><Icon name="lock" size={11}/>{reason}</div>
              ))}
              <div className="auto-hint"><Icon name="sparkles" size={11}/> Assess → Mobilize autofill runs silently; look for the <span className="field-badge"><Icon name="wand" size={10}/>auto-filled</span> badge.</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CreateWizard({ asUser, onClose, onSaved, onNotify, onComplete, onProgressSaved, onCompanySaved }) {
  const [step, setStep] = useState(0);
  const [record, setRecord] = useState(() => ({
    id: "CPT-" + String(Math.floor(Math.random()*900 + 500)).padStart(5,"0"),
    module: "", createdBy: asUser,
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    status: "in-progress",
    client: { clientName: "", projectName: "", clientId: "", description: "" },
    program: {},
  }));
  const steps = [
    { n: 1, t: "Header", sub: "Auto-captured" },
    { n: 2, t: "Program", sub: "Pick a module" },
    { n: 3, t: "Client", sub: "Common details" },
    { n: 4, t: "Module", sub: record.module || "Program-specific" },
    { n: 5, t: "Review", sub: "Submit" },
  ];
  const canNext = () => {
    if (step === 1) return !!record.module;
    if (step === 2) return !!record.client.clientName && !!record.client.projectName && !!record.client.clientId && !!record.client.description;
    if (step === 3) return missingRequiredForModuleStep(record, asUser).length === 0;
    return true;
  };
  const nextBlockedMessage = () => {
    if (step === 1) return "Select a program to continue.";
    if (step === 2) return "Select client, confirm Client ID, enter project name, and add the detailed description.";
    if (step === 3) {
      const missing = missingRequiredForModuleStep(record, asUser);
      return `Fill required fields: ${missing.slice(0, 4).join(", ")}${missing.length > 4 ? "..." : ""}.`;
    }
    return "Complete the required fields to continue.";
  };
  const goNext = () => {
    if (!canNext()) {
      onNotify({ title: "Continue blocked", msg: nextBlockedMessage() });
      return;
    }
    setStep(step + 1);
  };
  const buildSubmittedRecord = () => {
    const missing = missingRequiredForModuleStep(record, asUser);
    if (missing.length) {
      onNotify({ title: "Submit blocked", msg: `Fill required fields: ${missing.slice(0, 4).join(", ")}${missing.length > 4 ? "..." : ""}.` });
      return null;
    }
    const stageType = getWorkflowType(record);
    const workflowPatch = isWorkflowModule(record)
      ? (stageType === "mobilize"
          ? { program: { ...(record.program || {}), mobilizeOpsSubmitted: true } }
          : { program: { ...(record.program || {}), accessOpsSubmitted: true } })
      : {};
    return { ...record, ...workflowPatch, status: "OPERATIONS_SUBMITTED", u1_submitted: true, updatedAt: new Date().toISOString() };
  };
  const buildInProgressRecord = () => {
    const missing = missingRequiredForModuleStep(record, asUser);
    if (missing.length) {
      onNotify({ title: "Submit blocked", msg: `Fill required fields: ${missing.slice(0, 4).join(", ")}${missing.length > 4 ? "..." : ""}.` });
      return null;
    }
    return { ...record, status: "in-progress", u1_submitted: false, updatedAt: new Date().toISOString() };
  };
  const buildCompanyInProgressRecord = () => {
    const program = record.program || {};
    const kind = getWorkflowType(record);
    const stage = program[kind] || {};
    const missing = isWorkflowModule(record) ? missingCompanyStepFields(workflowTypeLabel(kind), stage) : [];
    if (missing.length) {
      onNotify({ title: "Submit blocked", msg: `Fill required fields: ${missing.join(", ")}.` });
      return null;
    }
    return {
      ...record,
      program: isWorkflowModule(record) ? { ...program, [kind]: { ...stage, companySubmitted: true } } : program,
      status: "in-progress",
      u1_submitted: false,
      updatedAt: new Date().toISOString()
    };
  };
  const submit = () => {
    const next = buildSubmittedRecord();
    if (!next) return;
    onSaved(next);
    onNotify({ title: `${record.id} created & submitted`, msg: `${USERS[asUser].name} created and submitted this ${record.module} record. ${USERS[asUser === "u1" ? "u2" : "u1"].name} is notified.` });
  };
  const submitForReview = () => {
    if (!canNext()) {
      onNotify({ title: "Review blocked", msg: nextBlockedMessage() });
      return;
    }
    setStep(4);
  };
  const submitToInProgress = () => {
    const next = buildSubmittedRecord();
    if (!next) return;
    if (onProgressSaved) onProgressSaved(next);
    else onSaved(next);
    onNotify({ title: `${record.id} created & submitted`, msg: `${USERS[asUser].name} created this ${record.module} record and moved it to Pending Finance.` });
  };
  const submitCompanyToInProgress = () => {
    const next = buildCompanyInProgressRecord();
    if (!next) return;
    if (onCompanySaved) onCompanySaved(next);
    else onSaved(next);
    onNotify({ title: `${record.id} created`, msg: `${USERS[asUser].name} saved the company details in In Progress.` });
  };
  return (
    <div className="modal-overlay" onMouseDown={(e)=> e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <img src="marslab-logo.png" alt="MarsLab" style={{ height: 22, width: "auto" }}/>
          <div style={{ borderLeft: "1px solid var(--border)", paddingLeft: 10, marginLeft: 4 }}>
            <div style={{ fontSize: 13, fontWeight: 600 }}>New CPT Record</div>
            <div style={{ fontSize: 11.5, color: "var(--ink-3)" }}>{record.id} · Auto-stamped {fmtDateTime(record.createdAt)}</div>
          </div>
          <span className="spacer"/>
          <button className="btn ghost icon" onClick={onClose}><Icon name="x" size={14}/></button>
        </div>
        <div className="stepper">
          {steps.map((s, i) => (
            <React.Fragment key={i}>
              <div className={`step ${step === i ? "active" : ""} ${step > i ? "done" : ""}`}>
                <div className="num">{step > i ? <Icon name="check" size={10}/> : s.n}</div>
                <div><div>{s.t}</div><div style={{ fontSize: 10.5, color: "var(--ink-3)" }}>{s.sub}</div></div>
              </div>
              {i < steps.length - 1 && <span className="step-sep">›</span>}
            </React.Fragment>
          ))}
        </div>
        <div className="modal-body" style={{ padding: "20px 22px" }}>
          {step === 0 && <Step0Header record={record}/>}
          {step === 1 && <Step1Program record={record} setRecord={setRecord}/>}
          {step === 2 && <Step2Client record={record} setRecord={setRecord}/>}
          {step === 3 && <Step3Module record={record} setRecord={setRecord} asUser={asUser} onComplete={onComplete} onReview={submitForReview} onProgressSubmit={submitToInProgress} onCompanySubmit={submitCompanyToInProgress} onCompanySaved={onCompanySaved}/>}
          {step === 4 && <Step4Review record={record}/>}
        </div>
        <div className="modal-footer">
          <span className="muted" style={{ fontSize: 12 }}>Step {step + 1} of {steps.length}</span>
          <span className="spacer"/>
          {step > 0 && <button className="btn" onClick={()=>setStep(step - 1)}>Back</button>}
          {step < steps.length - 1 && <button className="btn primary" onClick={goNext}>Continue <Icon name="chevron-right" size={12}/></button>}
          {step === steps.length - 1 && <button className="btn primary" onClick={submit}><Icon name="check" size={12}/> Submit record</button>}
        </div>
      </div>
    </div>
  );
}

function Step0Header({ record }) {
  return (
    <div className="col" style={{ gap: 16 }}>
      <div><h2 style={{ margin: 0, fontSize: 18, letterSpacing: "-0.02em" }}>Page 1 · Record header</h2><div className="muted" style={{ fontSize: 13, marginTop: 4 }}>System-generated fields. Continue to select a program.</div></div>
      <div className="summary-row"><Icon name="clock" size={16}/><div><div style={{ fontSize: 12, color: "var(--ink-3)" }}>Capture timestamp</div><div style={{ fontSize: 15, fontWeight: 500 }}>{fmtDateTime(record.createdAt)}</div></div><span className="spacer"/><span className="chip accent">Auto</span></div>
      <div className="summary-row"><Icon name="file" size={16}/><div><div style={{ fontSize: 12, color: "var(--ink-3)" }}>Record ID</div><div style={{ fontSize: 15, fontWeight: 500 }} className="mono">{record.id}</div></div><span className="spacer"/><span className="chip">Generated</span></div>
      <div className="summary-row"><Icon name="user" size={16}/><div><div style={{ fontSize: 12, color: "var(--ink-3)" }}>Created by</div><div style={{ fontSize: 15, fontWeight: 500 }}>{USERS[record.createdBy].name}</div></div><span className="spacer"/><span className="chip">Session</span></div>
    </div>
  );
}

const MODULE_DESCS = {
  "MAP 2.0": "Full managed Assess/Mobilize with dual-vendor pricing.",
  "MAP Lite": "FR-tracked Assess/Mobilize flow without vendor name or ID.",
  "AMM": "Annual managed mobility contracts.",
  "POA": "Standard PO-backed engagements.",
  "POC": "Proof-of-concept tracking with optional PO flow.",
};

function Step1Program({ record, setRecord }) {
  return (
    <div>
      <h2 style={{ margin: 0, fontSize: 18, letterSpacing: "-0.02em" }}>Page 2 · Program selection</h2>
      <div className="muted" style={{ fontSize: 13, marginTop: 4, marginBottom: 18 }}>Pick the program this record belongs to.</div>
      <div className="program-grid">
        {MODULES.map(m => (
          <button type="button" key={m} className={`radio-card ${record.module === m ? "on" : ""}`} style={{ padding: "14px", minHeight: 74 }} onClick={()=>setRecord({ ...record, module: m, program: {} })}>
            <div><div className="row gap-sm"><span className="module-tag" data-module={m}>{m}</span></div><div className="rc-sub" style={{ marginTop: 6 }}>{MODULE_DESCS[m]}</div></div>
          </button>
        ))}
      </div>
    </div>
  );
}

function Step2Client({ record, setRecord }) {
  return (
    <div>
      <h2 style={{ margin: 0, fontSize: 18, letterSpacing: "-0.02em" }}>Common client details</h2>
      <div className="muted" style={{ fontSize: 13, marginTop: 4, marginBottom: 18 }}>Shared across every program. Either user can edit until completed.</div>
      <ClientDetailsFields client={record.client} setClient={(client)=>setRecord({...record, client})} locked={false}/>
    </div>
  );
}

function Step3Module({ record, setRecord, asUser, onComplete, onReview, onProgressSubmit, onCompanySubmit, onCompanySaved }) {
  return (
    <div>
      <div className="row gap-sm" style={{ marginBottom: 4 }}>
        <span className="module-tag" data-module={record.module}>{record.module}</span>
        <h2 style={{ margin: 0, fontSize: 18, letterSpacing: "-0.02em" }}>Program details</h2>
      </div>
      <div className="muted" style={{ fontSize: 13, marginTop: 4, marginBottom: 18 }}>Fields disabled for your role belong to the other user — they'll complete them after submission.</div>
      <ModuleForm record={record} setRecord={setRecord} asUser={asUser} locked={false} onComplete={onComplete} onReview={onReview} onProgressSubmit={onProgressSubmit} onCompanySubmit={onCompanySubmit} onCompanySaved={onCompanySaved}/>
    </div>
  );
}

function Step4Review({ record }) {
  const completion = describeCompletion(record);
  return (
    <div>
      <h2 style={{ margin: 0, fontSize: 18, letterSpacing: "-0.02em" }}>Review & submit</h2>
      <div className="muted" style={{ fontSize: 13, marginTop: 4, marginBottom: 18 }}>The other user will be notified via Zoho Cliq to complete pending fields.</div>
      <div className="card" style={{ marginBottom: 14 }}>
        <div className="card-header">
          <span className="module-tag" data-module={record.module}>{record.module}</span>
          <span className="section-title" style={{ marginLeft: 8 }}>{record.client.clientName || "—"}</span>
          <span className="muted" style={{ marginLeft: 6, fontSize: 12 }}>· {record.client.projectName || "—"}</span>
          <span className="spacer"/>
          <span className="tag">{record.id}</span>
        </div>
        <div className="card-body dense">
          <div className="meta-list">
            <div className="meta-row"><span className="k">Client ID</span><span className="v mono">{record.client.clientId || "—"}</span></div>
            <div className="meta-row"><span className="k">Description</span><span className="v">{record.client.description || "—"}</span></div>
            <div className="meta-row"><span className="k">Captured</span><span className="v">{fmtDateTime(record.createdAt)}</span></div>
            <div className="meta-row"><span className="k">Created by</span><span className="v">{USERS[record.createdBy].name}</span></div>
          </div>
        </div>
      </div>
      <div className="card">
        <div className="card-header"><h3 className="section-title">Completion checklist</h3></div>
        <div className="card-body">
          <div className="col" style={{ gap: 8 }}>
            {completion.sections.map((s, i) => (
              <div key={i} className="row" style={{ justifyContent: "space-between", fontSize: 13 }}>
                <span className="row gap-sm">
                  {s.done ? <span style={{color:"var(--accent)"}}><Icon name="check" size={13}/></span> : <span style={{color:"var(--ink-4)"}}><Icon name="dot" size={13}/></span>}
                  {s.label}
                </span>
                <OwnerBadge userId={s.owner}/>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function ToastStack({ toasts, dismiss }) {
  return (
    <div className="toast-stack">
      {toasts.map(t => (
        <div key={t.id} className="toast">
          <div className="cliq-mark">C</div>
          <div className="t-body">
            <div className="t-title">{t.title}</div>
            <div className="t-msg">{t.msg}</div>
            <div className="t-meta"><span>via</span><span className="chip accent" style={{ padding: "1px 6px", fontSize: 10.5 }}>Zoho Cliq</span><span>·</span><span>just now</span></div>
          </div>
          <button className="btn ghost icon" style={{ width: 22, height: 22 }} onClick={()=>dismiss(t.id)}><Icon name="x" size={12}/></button>
        </div>
      ))}
    </div>
  );
}

function TweaksPanel({ tweaks, setTweaks, onClose }) {
  return (
    <div className="tweaks-panel">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div className="tweaks-title">Tweaks</div>
        <button className="btn ghost icon" style={{ width: 20, height: 20 }} onClick={onClose}><Icon name="x" size={12}/></button>
      </div>
      <div className="tweak-row">
        <label>Theme</label>
        <div className="seg">
          <button className={tweaks.theme === "light" ? "on" : ""} onClick={()=>setTweaks({...tweaks, theme: "light"})}><Icon name="sun" size={11}/></button>
          <button className={tweaks.theme === "dark" ? "on" : ""} onClick={()=>setTweaks({...tweaks, theme: "dark"})}><Icon name="moon" size={11}/></button>
        </div>
      </div>
      <div className="tweak-row">
        <label>Accent</label>
        <div className="swatches">
          {Object.entries(ACCENT_PRESETS).map(([k, v]) => (
            <div key={k} className={`swatch ${tweaks.accent === k ? "on" : ""}`} style={{ background: v.accent }} onClick={()=>setTweaks({...tweaks, accent: k})} title={k}/>
          ))}
        </div>
      </div>
    </div>
  );
}

function App() {
  const [records, setRecords] = useState(() => {
    const saved = localStorage.getItem(RECORDS_STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return SEED_RECORDS;
      }
    }
    return SEED_RECORDS;
  });
  const [view, setView] = useState("dashboard");
  const [listPreset, setListPreset] = useState({ moduleFilter: "all", statusFilter: "all", workflowFilter: "all", key: 0 });
  const [openId, setOpenId] = useState(null);
  const [wizardOpen, setWizardOpen] = useState(false);
  const [currentUserId, setCurrentUserId] = useState("u1");
  const [toasts, setToasts] = useState([]);
  const [tweaks, setTweaks] = useState(TWEAK_DEFAULTS);
  const [showTweaks, setShowTweaks] = useState(false);

  useEffect(() => {
    localStorage.setItem(RECORDS_STORAGE_KEY, JSON.stringify(records));
  }, [records]);

  useEffect(()=>{ applyTweaks(tweaks); }, [tweaks]);

  useEffect(() => {
    const onMessage = (e) => {
      if (!e.data) return;
      if (e.data.type === "__activate_edit_mode") setShowTweaks(true);
      if (e.data.type === "__deactivate_edit_mode") setShowTweaks(false);
    };
    window.addEventListener("message", onMessage);
    window.parent.postMessage({ type: "__edit_mode_available" }, "*");
    return () => window.removeEventListener("message", onMessage);
  }, []);

  const updateTweaks = (next) => {
    setTweaks(next);
    window.parent.postMessage({ type: "__edit_mode_set_keys", edits: next }, "*");
  };

  const notify = (toast) => {
    const id = uid();
    setToasts(prev => [...prev, { id, ...toast }]);
    setTimeout(()=> setToasts(prev => prev.filter(t => t.id !== id)), 6000);
  };
  const dismiss = (id) => setToasts(prev => prev.filter(t => t.id !== id));
  const syncListPreset = (patch) => setListPreset(prev => ({ ...prev, ...patch }));
  const navigate = ({ view: nextView, moduleFilter = "all", statusFilter = "all", workflowFilter = "all" }) => {
    setOpenId(null);
    setView(nextView);
    if (nextView === "records" || nextView === "inbox") {
      setListPreset(prev => ({ moduleFilter, statusFilter, workflowFilter, key: prev.key + 1 }));
    }
  };

  useEffect(() => {
    const onKey = (e) => {
      if (["INPUT","TEXTAREA","SELECT"].includes(e.target.tagName)) return;
      if (e.key === "n" || e.key === "N") { e.preventDefault(); setWizardOpen(true); }
    };
    window.addEventListener("keydown", onKey);
    return ()=> window.removeEventListener("keydown", onKey);
  }, []);

  const counts = {
    all: records.length,
    mine: currentUserId === "u1"
      ? records.filter(r => r.status !== "CLOSED" && !r.u1_submitted).length
      : records.filter(r => hasFinancePending(r)).length,
    "in-progress": records.filter(r => r.status !== "CLOSED" && r.status !== "completed").length,
    "finance-only-pending": records.filter(r => hasFinancePending(r)).length,
    completed: records.filter(r => r.status === "CLOSED" || r.status === "completed").length,
  };

  const openRecord = records.find(r => r.id === openId);
  const crumbLabel = openRecord
    ? openRecord.id
    : view === "dashboard"
      ? "Overview"
      : view === "system"
        ? "System Design"
        : recordsTitleForPreset(listPreset, view === "inbox");

  const handleSave = (next) => setRecords(prev => prev.map(r => r.id === next.id ? next : r));
  const handleComplete = (draft) => {
    const completion = describeCompletion(draft);
    if (!completion.canComplete) {
      notify({ title: `${draft.id} closure blocked`, msg: completion.gateReasons[0] || "Required fields are still pending." });
      return;
    }
    const nowIso = new Date().toISOString();
    const next = {
      ...draft,
      status: "CLOSED",
      updatedAt: nowIso,
      program: draft.module === "MAP Lite"
        ? { ...(draft.program || {}), closure: { ...((draft.program && draft.program.closure) || {}), finalClosedAt: nowIso } }
        : draft.program,
    };
    setRecords(prev => prev.map(r => r.id === next.id ? next : r));
    notify({ title: `${draft.id} completed`, msg: `Record is now COMPLETED and locked. Both users have been notified via Zoho Cliq.` });
    setOpenId(null);
    setView("records");
    setListPreset(prev => ({ moduleFilter: "all", statusFilter: "completed", key: prev.key + 1 }));
  };
  const handleSaved = (newRec) => {
    setRecords(prev => [newRec, ...prev]);
    setWizardOpen(false);
    setOpenId(newRec.id);
    setView("records");
    setListPreset(prev => ({ moduleFilter: "all", statusFilter: "all", key: prev.key + 1 }));
  };
  const handleProgressSaved = (newRec) => {
    setRecords(prev => [newRec, ...prev]);
    setWizardOpen(false);
    setOpenId(null);
    setView("records");
    setListPreset(prev => ({ moduleFilter: "all", statusFilter: "finance-only-pending", key: prev.key + 1 }));
  };
  const handleCompanySaved = (newRec) => {
    setRecords(prev => {
      const exists = prev.some(r => r.id === newRec.id);
      return exists ? prev.map(r => r.id === newRec.id ? newRec : r) : [newRec, ...prev];
    });
    setWizardOpen(false);
    setOpenId(null);
    setView("records");
    setListPreset(prev => ({ moduleFilter: "all", statusFilter: "in-progress", key: prev.key + 1 }));
  };

  const handleReview = (record) => {
    const next = { ...record, status: "in-progress", updatedAt: new Date().toISOString() };
    setRecords(prev => prev.map(r => r.id === next.id ? next : r));
    setOpenId(next.id);
    notify({ title: `Record ${record.id} submitted for review`, msg: "Review page opened. The record remains in progress until section submission." });
    setView("review");
  };
  const handleProgressSubmit = (record) => {
    setRecords(prev => prev.map(r => r.id === record.id ? record : r));
    setOpenId(null);
    setView("records");
    setListPreset(prev => ({ moduleFilter: "all", statusFilter: "finance-only-pending", key: prev.key + 1 }));
  };

  return (
    <div className="app">
      <Sidebar view={view} listPreset={listPreset} onNavigate={navigate} counts={counts} currentUserId={currentUserId} setCurrentUserId={setCurrentUserId}/>
      <main className="main">
        <div className="topbar">
          <div className="crumbs">
            <span>CPT Workflow</span><span className="sep">/</span>
            <span className="cur">{crumbLabel}</span>
          </div>
          <span className="topbar-right">
            <span className="chip accent"><Icon name="user" size={11}/> Zoho SSO / AMS</span>
            <div className="search"><Icon name="search" size={14}/><input placeholder="Search records, clients, vendors…"/><span className="kbd">⌘K</span></div>
            <button className="btn ghost icon" title="Notifications"><Icon name="bell" size={15}/></button>
            <button className="btn ghost icon" title="Tweaks" onClick={()=>setShowTweaks(s=>!s)}><Icon name="settings" size={15}/></button>
          </span>
        </div>
        <div className="content">
          {view === "review" ? (
            <ReviewPage record={openRecord} onBack={() => setView("records")} />
          ) : openRecord ? (
            <RecordDetail record={openRecord} setRecord={handleSave} asUser={currentUserId} onBack={()=> setOpenId(null)} onComplete={handleComplete} onNotify={notify} onReview={handleReview} onProgressSubmit={handleProgressSubmit} onCompanySaved={handleCompanySaved} />
          ) : view === "system" ? (
            <SystemDesign/>
          ) : view === "dashboard" ? (
            <Dashboard records={records} onOpen={setOpenId} onCreate={()=>setWizardOpen(true)} currentUserId={currentUserId}/>
          ) : (
            <RecordsList records={records} onOpen={setOpenId} onCreate={()=>setWizardOpen(true)} currentUserId={currentUserId} filterToMine={view === "inbox"} preset={listPreset} onPresetChange={syncListPreset}/>
          )}
        </div>
      </main>
      {wizardOpen && (<CreateWizard asUser={currentUserId} onClose={()=>setWizardOpen(false)} onSaved={handleSaved} onNotify={notify} onComplete={handleComplete} onProgressSaved={handleProgressSaved} onCompanySaved={handleCompanySaved}/>)}
      {showTweaks && <TweaksPanel tweaks={tweaks} setTweaks={updateTweaks} onClose={()=>setShowTweaks(false)}/>}
      <ToastStack toasts={toasts} dismiss={dismiss}/>
    </div>
  );
}

// ---- System Design reference ----------------------------------------------
function SystemDesign() {
  const [tab, setTab] = useState("workflow");
  const tabs = [
    {k:"workflow", l:"Workflow"},
    {k:"rbac", l:"Roles & Permissions"},
    {k:"schema", l:"DB Schema"},
    {k:"automation", l:"Automation"},
    {k:"api", l:"API"},
    {k:"cloud", l:"Cloud"},
  ];
  return (
    <div>
      <div className="section-head" style={{ marginBottom: 12 }}>
        <div>
          <h1 className="page-title">System Design</h1>
          <div className="page-sub">Reference spec for the CPT platform — workflow, schema, RBAC, automation, APIs, cloud.</div>
        </div>
      </div>
      <div className="seg" style={{ marginBottom: 16 }}>
        {tabs.map(t => <button key={t.k} className={tab === t.k ? "on" : ""} onClick={()=>setTab(t.k)}>{t.l}</button>)}
      </div>
      {tab === "workflow" && <WorkflowView/>}
      {tab === "rbac" && <RBACView/>}
      {tab === "schema" && <SchemaView/>}
      {tab === "automation" && <AutomationView/>}
      {tab === "api" && <APIView/>}
      {tab === "cloud" && <CloudView/>}
    </div>
  );
}

function WorkflowView() {
  const stages = [
    {t:"Create Record", u:"Operations", d:"Capture client, description (mandatory), auto Client ID & timestamp.", c:"accent"},
    {t:"Assess Stage", u:"Operations", d:"Company selection only. Creating an Assess record auto-creates a linked Mobilize record.", c:""},
    {t:"Mobilize Stage", u:"Operations", d:"Autofilled from Assess (silent). Owner can override fields.", c:""},
    {t:"Finance Review", u:"Finance", d:"Payment Status Y/N. If Y → OEM Invoice Number + Invoice Value mandatory.", c:""},
    {t:"Closure", u:"Both", d:"Assess → temp closure allowed. Mobilize → final closure only. POA → blocked until Est. Due Date passes.", c:"accent"},
  ];
  return (
    <div className="card">
      <div className="card-header"><h3 className="section-title">End-to-end flow</h3><span className="spacer"/><span className="muted" style={{fontSize:12}}>Operations → Finance → Closure</span></div>
      <div className="card-body">
        <div className="col" style={{ gap: 10 }}>
          {stages.map((s, i) => (
            <div key={i} className="summary-row" style={{ alignItems: "flex-start" }}>
              <div style={{ width: 22, height: 22, borderRadius: "50%", background: s.c === "accent" ? "var(--accent)" : "var(--surface-3)", color: s.c === "accent" ? "white" : "var(--ink-2)", display: "grid", placeItems: "center", fontSize: 11, fontWeight: 700, flexShrink: 0 }}>{i+1}</div>
              <div style={{ flex: 1 }}>
                <div className="row gap-sm"><span style={{ fontWeight: 600, fontSize: 13 }}>{s.t}</span><span className="chip">{s.u}</span></div>
                <div className="muted" style={{ fontSize: 12.5, marginTop: 4 }}>{s.d}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function RBACView() {
  const rows = [
    ["Create / edit MAP records", "✓", "view"],
    ["Edit vendor / Assess fields", "✓", "—"],
    ["Finance: Payment Status", "—", "✓"],
    ["Finance: OEM Invoice fields", "—", "✓"],
    ["Temp close (Assess)", "✓", "—"],
    ["Final close (Mobilize)", "✓", "✓"],
    ["POA closure (date-gated)", "✓", "—"],
    ["Override auto Client ID", "—", "—"],
  ];
  return (
    <div className="card">
      <div className="card-header"><h3 className="section-title">Role-based permissions</h3><span className="spacer"/><span className="muted" style={{fontSize:12}}>Zoho SSO / AMS login</span></div>
      <table className="table">
        <thead><tr><th>Capability</th><th>Operations</th><th>Finance</th></tr></thead>
        <tbody>
          {rows.map(([c,a,b],i)=>(
            <tr key={i} style={{cursor:"default"}}>
              <td>{c}</td>
              <td>{a === "✓" ? <span style={{color:"var(--accent)"}}><Icon name="check" size={13}/></span> : <span className="muted">{a}</span>}</td>
              <td>{b === "✓" ? <span style={{color:"var(--accent)"}}><Icon name="check" size={13}/></span> : <span className="muted">{b}</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SchemaView() {
  const tables = [
    { n:"clients", pk:"client_id (PK, auto)", cols:["name (unique)", "description (NOT NULL)", "created_at", "created_by"] },
    { n:"records", pk:"record_id (PK)", cols:["client_id (FK → clients)", "module ENUM (MAP 2.0 | MAP Lite | AMM | POA | POC)", "type ENUM (assess | mobilize)", "parent_record_id (FK, self — links Mobilize→Assess)", "status", "due_date", "created_at", "updated_at"] },
    { n:"assess_details", pk:"record_id (PK/FK)", cols:["company ENUM (redington | softwareone)", "redington_value NUMERIC", "softwareone_value NUMERIC"] },
    { n:"finance", pk:"record_id (PK/FK)", cols:["payment_status BOOLEAN", "oem_invoice_number (req if YES)", "invoice_value NUMERIC (req if YES)", "finance_user_id"] },
    { n:"closures", pk:"closure_id (PK)", cols:["record_id (FK)", "type ENUM (temp | final)", "closed_by", "closed_at", "reason"] },
    { n:"users", pk:"user_id (PK)", cols:["email (unique)", "role ENUM (ops | finance)", "sso_provider", "active"] },
    { n:"notifications", pk:"notif_id (PK)", cols:["user_id (FK)", "kind (weekly | update | closure)", "sent_at", "channel (cliq | email)"] },
  ];
  return (
    <div className="card">
      <div className="card-header"><h3 className="section-title">Database schema</h3><span className="spacer"/><span className="muted" style={{fontSize:12}}>PostgreSQL recommended</span></div>
      <div className="card-body">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          {tables.map(t => (
            <div key={t.n} style={{ border: "1px solid var(--border)", borderRadius: 8, background: "var(--surface-2)" }}>
              <div style={{ padding: "8px 12px", borderBottom: "1px solid var(--border)", fontFamily: "var(--font-mono)", fontSize: 12, fontWeight: 600 }}>{t.n}</div>
              <div style={{ padding: "8px 12px", fontSize: 12, lineHeight: 1.8 }}>
                <div className="mono" style={{ color: "var(--accent)" }}>{t.pk}</div>
                {t.cols.map((c,i)=>(<div key={i} className="mono" style={{ color: "var(--ink-2)" }}>{c}</div>))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function AutomationView() {
  const rules = [
    { t:"Auto Client ID", tr:"on client.create", cond:"name unique", act:"generate CL-{YY}{seq}" },
    { t:"Assess → Mobilize link", tr:"on record.create where type = assess", cond:"module ∈ {MAP Lite, MAP 2.0, AMM}", act:"create child record (type = mobilize, parent = this.id, autofill vendor fields)" },
    { t:"Mobilize autofill", tr:"on assess update", cond:"child mobilize exists", act:"mirror company and values (silent, badged)" },
    { t:"POA closure block", tr:"on closure.request where module = POA", cond:"today < due_date", act:"reject + toast 'Closure blocked until {due_date}'" },
    { t:"Finance validation", tr:"on finance.save", cond:"payment_status = YES", act:"require oem_invoice_number + invoice_value" },
    { t:"Weekly reminder", tr:"cron Mon 09:00 IST", cond:"always", act:"Cliq DM to both; mandatory weekly ping to Baghya" },
    { t:"Duplicate prevention", tr:"on client.create", cond:"name exists (case-insensitive)", act:"reject + surface existing record" },
  ];
  return (
    <div className="card">
      <div className="card-header"><h3 className="section-title">Automation rules</h3><span className="spacer"/><span className="muted" style={{fontSize:12}}>Trigger → Condition → Action</span></div>
      <table className="table">
        <thead><tr><th>Rule</th><th>Trigger</th><th>Condition</th><th>Action</th></tr></thead>
        <tbody>
          {rules.map((r,i)=>(
            <tr key={i} style={{cursor:"default"}}>
              <td style={{fontWeight:500}}>{r.t}</td>
              <td className="mono muted" style={{fontSize:11.5}}>{r.tr}</td>
              <td className="mono muted" style={{fontSize:11.5}}>{r.cond}</td>
              <td className="mono" style={{fontSize:11.5}}>{r.act}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function APIView() {
  const eps = [
    ["POST", "/api/clients", "Create client (auto client_id, unique name)"],
    ["GET",  "/api/clients/:id", "Client with linked records"],
    ["POST", "/api/records", "Create record — if type=assess, auto-creates linked mobilize"],
    ["PATCH","/api/records/:id", "Update fields (role-gated)"],
    ["POST", "/api/records/:id/close", "Body: {type: temp|final}. POA blocked pre-due-date."],
    ["POST", "/api/records/:id/finance", "Finance-only. Validates OEM fields when payment=YES."],
    ["GET",  "/api/inbox?user=:id", "Pending records for current user"],
    ["POST", "/api/auth/sso", "Zoho SSO callback"],
    ["POST", "/api/notify/weekly", "Cron entry point"],
  ];
  return (
    <div className="card">
      <div className="card-header"><h3 className="section-title">API surface</h3><span className="spacer"/><span className="muted" style={{fontSize:12}}>REST · JSON · Bearer JWT</span></div>
      <table className="table">
        <thead><tr><th style={{width:80}}>Method</th><th>Endpoint</th><th>Description</th></tr></thead>
        <tbody>
          {eps.map(([m,p,d],i)=>(
            <tr key={i} style={{cursor:"default"}}>
              <td><span className="tag" style={{background: m === "GET" ? "color-mix(in oklab, var(--blue) 14%, var(--surface))" : m === "POST" ? "color-mix(in oklab, var(--accent) 14%, var(--surface))" : "color-mix(in oklab, var(--amber) 14%, var(--surface))"}}>{m}</span></td>
              <td className="mono">{p}</td>
              <td className="muted" style={{fontSize:12.5}}>{d}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CloudView() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
      <div className="card">
        <div className="card-header"><h3 className="section-title">Architecture</h3></div>
        <div className="card-body">
          <div className="col" style={{ gap: 8, fontSize: 12.5 }}>
            <div className="summary-row"><strong>Ingress</strong><span className="spacer"/><span className="muted">Nginx + cert-manager</span></div>
            <div className="summary-row"><strong>Compute</strong><span className="spacer"/><span className="muted">K8s (EKS/AKS) · 3 nodes · HPA</span></div>
            <div className="summary-row"><strong>App tier</strong><span className="spacer"/><span className="muted">Dockerized services · self-healing via liveness/readiness</span></div>
            <div className="summary-row"><strong>Data</strong><span className="spacer"/><span className="muted">PostgreSQL (Multi-AZ) · Redis cache</span></div>
            <div className="summary-row"><strong>Backups</strong><span className="spacer"/><span className="muted">100% snapshot coverage · PITR 7d · cross-region weekly</span></div>
            <div className="summary-row"><strong>Networking</strong><span className="spacer"/><span className="muted">Static IP via Tailscale / ISP · OpenVPN for ops</span></div>
            <div className="summary-row"><strong>Security</strong><span className="spacer"/><span className="muted">RBAC · NetworkPolicy · secrets in KMS</span></div>
            <div className="summary-row"><strong>Quality</strong><span className="spacer"/><span className="muted">SonarQube gate on PR · coverage ≥ 80%</span></div>
          </div>
        </div>
      </div>
      <div className="card">
        <div className="card-header"><h3 className="section-title">AWS vs Azure (indicative)</h3></div>
        <table className="table">
          <thead><tr><th>Component</th><th>AWS</th><th>Azure</th></tr></thead>
          <tbody>
            <tr style={{cursor:"default"}}><td>K8s</td><td className="mono">EKS</td><td className="mono">AKS</td></tr>
            <tr style={{cursor:"default"}}><td>DB</td><td className="mono">RDS Postgres</td><td className="mono">Azure Postgres Flex</td></tr>
            <tr style={{cursor:"default"}}><td>Cache</td><td className="mono">ElastiCache</td><td className="mono">Azure Cache</td></tr>
            <tr style={{cursor:"default"}}><td>Storage</td><td className="mono">S3</td><td className="mono">Blob</td></tr>
            <tr style={{cursor:"default"}}><td>Est. / month</td><td className="mono">$ 680–820</td><td className="mono">$ 720–860</td></tr>
          </tbody>
        </table>
        <div className="card-body" style={{borderTop:"1px solid var(--border)"}}>
          <div className="muted" style={{fontSize:11.5}}>Indicative for ~3-node K8s, small DB, moderate traffic. Finalize after load profile review.</div>
        </div>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App/>);
