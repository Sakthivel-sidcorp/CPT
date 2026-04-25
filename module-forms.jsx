// Module forms — Reddington / SoftwareOne are radios; value fields appear conditionally.

function POAForm({ record, setRecord, asUser, locked, onSubmit }) {
  const p = record.program || {};
  const upd = (patch) => setRecord({ ...record, program: { ...p, ...patch } });
  const u1 = asUser === "u1", u2 = asUser === "u2";
  const bothSubmitted = record.u1_submitted && record.u2_submitted;
  const u1Locked = locked || (record.u1_submitted && !bothSubmitted);
  const u2Locked = locked || record.u2_submitted;
  
  const balancedValue = (p.poValue || 0) - (p.oemInvoiceValue || 0);

  return (
    <div className="col" style={{ gap: 18 }}>
      <div>
        <div className="section-head">
          <h3 className="section-title">Operation · Purchase Order</h3>
          <OwnerBadge userId="u1" />
        </div>
        <div className="grid-2">
          <Field label="PO Generate Date" required>
            <DateInput disabled={!u1 || u1Locked} value={p.poGenerateDate || ""} onChange={val=>upd({poGenerateDate: val})}/>
          </Field>
          <Field label="Estimated Due Date" required>
            <DateInput disabled={!u1 || u1Locked} value={p.estimatedDueDate || ""} onChange={val=>upd({estimatedDueDate: val})}/>
          </Field>
          <Field label="OEM PO Value" required>
            <input className="input" type="number" placeholder="Numeric value" disabled={!u1 || u1Locked} value={p.poValue ?? ""} onChange={e=>upd({poValue: e.target.value === "" ? "" : Number(e.target.value)})}/>
          </Field>
          <Field label="OEM PO Number" required>
            <input className="input" placeholder="PO-xx/yyyy" disabled={!u1 || u1Locked} value={p.poNumber || ""} onChange={e=>upd({poNumber: e.target.value})}/>
          </Field>
        </div>
      </div>
      
      <div className="divider" />
      
      <div>
        <div className="section-head">
          <h3 className="section-title">Finance · Invoice</h3>
          <OwnerBadge userId="u2" />
        </div>
        <div className="grid-2">
          <Field label="Invoice Date" required>
            <DateInput disabled={!u2 || u2Locked} value={p.invoiceDate || ""} onChange={val=>upd({invoiceDate: val})}/>
          </Field>
          <Field label="OEM Invoice Number" required>
            <input className="input" placeholder="INV-xxxx" disabled={!u2 || u2Locked} value={p.oemInvoiceNumber || ""} onChange={e=>upd({oemInvoiceNumber: e.target.value})}/>
          </Field>
          <Field label="OEM Invoice Value" required>
            <input className="input" type="number" placeholder="Numeric value" disabled={!u2 || u2Locked} value={p.oemInvoiceValue ?? ""} onChange={e=>upd({oemInvoiceValue: e.target.value === "" ? "" : Number(e.target.value)})}/>
          </Field>
          <Field label="Payment Received?" required>
            <div className="radio-group">
              {["yes","no"].map(v => (
                <button type="button" key={v} className={`radio-card ${p.paymentReceived === v ? "on" : ""}`} disabled={!u2 || u2Locked} onClick={()=>upd({paymentReceived: v})}>
                  <Radio on={p.paymentReceived === v}/>
                  <div className="rc-title">{v === "yes" ? "Yes" : "No"}</div>
                </button>
              ))}
            </div>
          </Field>
        </div>

        <div style={{ marginTop: 14, padding: "10px 14px", background: "var(--surface-2)", borderRadius: 8, border: "1px dashed var(--border-strong)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 13, fontWeight: 500, color: "var(--ink-2)" }}>Balanced Value (PO - Invoice)</span>
          <span style={{ fontFamily: "var(--font-mono)", fontWeight: 600, color: balancedValue < 0 ? "var(--red)" : "var(--accent)" }}>
            {balancedValue.toLocaleString()}
          </span>
        </div>

        {u2 && !u2Locked && (
          <div style={{ 
            marginTop: 20, padding: "16px", 
            background: poaFinanceDone(p) ? "var(--accent-soft)" : "var(--surface-3)", 
            borderRadius: "8px", 
            border: `1px solid ${poaFinanceDone(p) ? "var(--accent)" : "var(--border)"}`, 
            display: "flex", justifyContent: "space-between", alignItems: "center" 
          }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: poaFinanceDone(p) ? "var(--accent-ink)" : "var(--ink-2)" }}>
                {poaFinanceDone(p) ? "Finance Section Complete?" : "Incomplete Finance Details"}
              </div>
              <div style={{ fontSize: 12, color: "var(--ink-3)", opacity: 0.8 }}>
                {poaFinanceDone(p) ? "Submit your section to notify Operations." : "Fill required invoice fields to submit."}
              </div>
            </div>
            <button className={`btn ${poaFinanceDone(p) ? "primary" : "ghost"}`} onClick={onSubmit}>
              <Icon name={poaFinanceDone(p) ? "check" : "lock"} size={14} /> {poaFinanceDone(p) ? "Submit Section" : "Pending Fields"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function POCForm({ record, setRecord, asUser, locked, onSubmit }) {
  const p = record.program || {};
  const upd = (patch) => setRecord({ ...record, program: { ...p, ...patch } });
  const u1 = asUser === "u1", u2 = asUser === "u2";
  const bothSubmitted = record.u1_submitted && record.u2_submitted;
  const u1Locked = locked || (record.u1_submitted && !bothSubmitted);
  const u2Locked = locked || record.u2_submitted;
  return (
    <div className="col" style={{ gap: 18 }}>
      <div>
        <div className="section-head"><h3 className="section-title">Operation · POC Details</h3><OwnerBadge userId="u1" /></div>
        <div className="grid-2">
          <Field label="POC Code" required>
            <input className="input" placeholder="POC-xxxx" disabled={!u1 || u1Locked} value={p.pocCode || ""} onChange={e=>upd({pocCode: e.target.value})}/>
          </Field>
          <Field label="Client Name" required>
            <select className="select" disabled={!u1 || u1Locked} value={p.pocClient || ""} onChange={e=>upd({pocClient: e.target.value})}>
              <option value="">Select client...</option>
              {CLIENT_CATALOG.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
            </select>
          </Field>
          <Field label="POC Value" required>
            <input className="input" type="number" placeholder="Numeric value" disabled={!u1 || u1Locked} value={p.pocValue ?? ""} onChange={e=>upd({pocValue: e.target.value === "" ? "" : Number(e.target.value)})}/>
          </Field>
          <Field label="POC Applied" required hint="Triggers a separate invoicing flow">
            <input className="input" placeholder="Enter POC details" disabled={!u1 || u1Locked} value={p.poApplied || ""} onChange={e=>upd({poApplied: e.target.value})}/>
          </Field>
        </div>

      </div>
      <div className="divider" />
      <div>
        <div className="section-head"><h3 className="section-title">Finance · POC Allocation</h3><OwnerBadge userId="u2" /></div>
        <div className="grid-2">
          <Field label="Invoice Date" required>
            <DateInput disabled={!u2 || u2Locked} value={p.invoiceDate || ""} onChange={val=>upd({invoiceDate: val})}/>
          </Field>
          <Field label="Invoice Value" required>
            <input className="input" type="number" placeholder="Numeric value" disabled={!u2 || u2Locked} value={p.invoiceValue ?? ""} onChange={e=>upd({invoiceValue: e.target.value === "" ? "" : Number(e.target.value)})}/>
          </Field>
          <Field label="Payment Received?" required>
            <div className="radio-group">
              {["yes","no"].map(v => (
                <button type="button" key={v} className={`radio-card ${p.paymentReceived === v ? "on" : ""}`} disabled={!u2 || u2Locked} onClick={()=>upd({paymentReceived: v})}>
                  <Radio on={p.paymentReceived === v}/>
                  <div className="rc-title">{v === "yes" ? "Yes" : "No"}</div>
                </button>
              ))}
            </div>
          </Field>
        </div>

        {u2 && !u2Locked && (
          <div style={{ 
            marginTop: 20, padding: "16px", 
            background: pocFinanceDone(p) ? "var(--accent-soft)" : "var(--surface-3)", 
            borderRadius: "8px", 
            border: `1px solid ${pocFinanceDone(p) ? "var(--accent)" : "var(--border)"}`, 
            display: "flex", justifyContent: "space-between", alignItems: "center" 
          }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: pocFinanceDone(p) ? "var(--accent-ink)" : "var(--ink-2)" }}>
                {pocFinanceDone(p) ? "Finance Section Complete?" : "Incomplete Finance Details"}
              </div>
              <div style={{ fontSize: 12, color: "var(--ink-3)", opacity: 0.8 }}>
                {pocFinanceDone(p) ? "Submit your section to notify Operations." : "Fill required invoice fields to submit."}
              </div>
            </div>
            <button className={`btn ${pocFinanceDone(p) ? "primary" : "ghost"}`} onClick={onSubmit}>
              <Icon name={pocFinanceDone(p) ? "check" : "lock"} size={14} /> {pocFinanceDone(p) ? "Submit Section" : "Pending Fields"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// Small radio dot used inside radio cards
function Radio({ on }) {
  return (
    <div style={{ width:14, height:14, borderRadius:"50%", border:`1.5px solid ${on ? "var(--accent)" : "var(--border-strong)"}`, display:"grid", placeItems:"center", flexShrink: 0 }}>
      {on && <div style={{width:6, height:6, borderRadius:"50%", background:"var(--accent)"}}/>}
    </div>
  );
}

function CompanyBlock({ data, upd, disabledByOwner, autoFilledKeys, onSubmit }) {
    return (
        <div>
            <Field label="Company" required autofilled={autoFilledKeys.includes("company")}>
                <div className="radio-group">
                    {[{ v: "redington", label: "Redington" }, { v: "softwareone", label: "SoftwareOne" }, { v: "others", label: "Others" }].map(o => (
                        <button type="button" key={o.v}
                            className={`radio-card ${data.company === o.v ? "on" : ""}`}
                            disabled={disabledByOwner}
                            onClick={() => upd({ company: o.v })}>
                            <Radio on={data.company === o.v} />
                            <div className="rc-title">{o.label}</div>
                        </button>
                    ))}
                </div>
            </Field>
            {typeof onSubmit === "function" && (
                <div className="section-action">
                    <button type="button" className="btn primary" disabled={disabledByOwner} onClick={onSubmit}>Save Company</button>
                </div>
            )}
        </div>
    );
}

function POCommonBlock({ data, upd, disabledByOwner, onSubmit }) {
    return (
        <div style={{ marginTop: 14 }} className="grid-2">
            <Field label="PO Value" required>
                <input className="input" type="number" placeholder="Numeric value" disabled={disabledByOwner}
                    value={data.poValue ?? ""} onChange={e => upd({ poValue: e.target.value === "" ? "" : Number(e.target.value) })} />
            </Field>
            <Field label="PO Number" required>
                <input className="input" placeholder="PO-xx/yyyy" disabled={disabledByOwner}
                    value={data.poNumber || ""} onChange={e => upd({ poNumber: e.target.value })} />
            </Field>
            {typeof onSubmit === "function" && (
                <div className="section-action section-action-span">
                    <button type="button" className="btn primary" disabled={disabledByOwner} onClick={onSubmit}>Submit Details</button>
                </div>
            )}
        </div>
    );
}

function OtherCompanyBlock({ data, upd, disabledByOwner }) {
    return (
        <div style={{ marginTop: 14 }}>
            <Field label="Other Company" required>
                <input className="input" placeholder="Enter company name" disabled={disabledByOwner}
                    value={data.otherCompany || ""} onChange={e => upd({ otherCompany: e.target.value })} />
            </Field>
        </div>
    );
}

function FinanceBlock({ data, upd, u2Turn, u2Locked, onSubmit, financeDone }) {
    return (
        <>
            <div className="divider" />
            <div className="row gap-sm" style={{ marginBottom: 10 }}>
                <h4 className="section-title">Finance · Invoice</h4>
                <OwnerBadge userId="u2" />
            </div>
            <div className="grid-2">
                <Field label="Vendor Invoice Number" required>
                  <input className="input" placeholder="OEM-xxxx" disabled={!u2Turn || u2Locked} value={data.vendorInvoiceNumber || ""} onChange={e=>upd({vendorInvoiceNumber: e.target.value})}/>
                </Field>
                <Field label="Vendor Invoice Value" required>
                  <input className="input" type="number" placeholder="Numeric value" disabled={!u2Turn || u2Locked} value={data.vendorInvoiceValue ?? ""} onChange={e=>upd({vendorInvoiceValue: e.target.value === "" ? "" : Number(e.target.value)})}/>
                </Field>
                <Field label="Payment Received?" required>
                    <div className="radio-group">
                        {["yes", "no"].map(v => (
                            <button type="button" key={v} className={`radio-card ${data.paymentReceived === v ? "on" : ""}`} disabled={!u2Turn || u2Locked} onClick={() => upd({ paymentReceived: v })}>
                                <Radio on={data.paymentReceived === v} />
                                <div className="rc-title">{v === "yes" ? "Yes" : "No"}</div>
                            </button>
                        ))}
                    </div>
                </Field>
            </div>

            {u2Turn && !u2Locked && (
                <div style={{
                    marginTop: 20, padding: "16px",
                    background: financeDone(data) ? "var(--accent-soft)" : "var(--surface-3)",
                    borderRadius: "8px",
                    border: `1px solid ${financeDone(data) ? "var(--accent)" : "var(--border)"}`,
                    display: "flex", justifyContent: "space-between", alignItems: "center"
                }}>
                    <div>
                        <div style={{ fontSize: 13, fontWeight: 700, color: financeDone(data) ? "var(--accent-ink)" : "var(--ink-2)" }}>
                            {financeDone(data) ? "Finance Section Complete?" : "Incomplete Finance Details"}
                        </div>
                        <div style={{ fontSize: 12, color: "var(--ink-3)", opacity: 0.8 }}>
                            {financeDone(data) ? "Submit your section to notify Operations." : "Fill required payment fields to submit."}
                        </div>
                    </div>
                    <button type="button" className={`btn ${financeDone(data) ? "primary" : "ghost"}`} onClick={onSubmit}>
                        <Icon name={financeDone(data) ? "check" : "lock"} size={14} /> {financeDone(data) ? "Submit Section" : "Pending Fields"}
                    </button>
                </div>
            )}
        </>
    );
}

function AccessMobilizeBlock({ kind, record, setRecord, asUser, locked, onComplete, onSubmit, completionState, onReview, onProgressSubmit, onCompanySubmit, onCompanySaved }) {
  const p = record.program || {};
  const isMapLite = record.module === "MAP Lite";
  const ownerKey = kind === "access" ? "accessOwner" : "mobilizeOwner";
  const owner = p[ownerKey] || "u1";
  const data = p[kind] || {};
  const showFinance = kind === "access";
  const accessFinanceSubmitted = isAccessFinanceSubmitted(record);
  const mobilizeFinanceSubmitted = isMobilizeFinanceSubmitted(record);

  const mirrorKeys = ["company","redingtonValue","softwareOneValue"];
  const accessFilled = p.access && p.access.company;
  const autoFilledKeys = kind === "mobilize" && accessFilled
    ? mirrorKeys : [];

  const upd = (patch) => {
    const next = { ...p, [kind]: { ...data, ...patch } };
    if (kind === "access") {
      const mirror = {};
      mirrorKeys.forEach(k => { if (k in patch) mirror[k] = patch[k]; });
      next.mobilize = { ...(p.mobilize || {}), ...mirror };
      if (isMapLite) next.mobilizeOwner = p.mobilizeOwner || owner;
    }
    setRecord({ ...record, program: next });
  };

  const isMobilize = kind === "mobilize";
  const mobilizePending = isMobilize && !mobilizeFinanceSubmitted;
  const ownerOrPeer = (asUser === owner);
  const u2Turn = (asUser === "u2");
  const ownerLocked = locked || isCurrentOpsStageSubmitted(record);
  const u2Locked = locked || (isMobilize ? mobilizeFinanceSubmitted : accessFinanceSubmitted);
  const companySubmitted = !!data.companySubmitted;
  const companyDisabledByOwner = companySubmitted || !ownerOrPeer || (isMobilize ? (mobilizePending || locked) : ownerLocked);
  const poFieldsDisabledByOwner = asUser !== "u1" || locked || isCurrentOpsStageSubmitted(record);
  const canFinalize = completionState && completionState.canComplete;
  const companySubmitAction = typeof onCompanySubmit === "function" && asUser === "u1" ? () => onCompanySubmit() : undefined;
  const progressSubmitAction = typeof onProgressSubmit === "function" && asUser === "u1" ? () => onProgressSubmit() : undefined;

  return (
    <div className="card" style={{ marginTop: 14 }}>
      <div className="card-header" style={{ justifyContent: "space-between" }}>
        <div className="row gap-sm">
          <span className="tag" style={{ textTransform: "uppercase" }}>{workflowTypeLabel(kind)}</span>
          <span className="muted" style={{ fontSize: 12 }}>
            {kind === "access" ? (isMapLite ? "Assess details & closure timing" : "Company selection & pricing") : (mobilizePending ? "Mobilize (Pending)" : "Mirror of Assess (auto-filled)")}
          </span>
        </div>
        <div className="row gap-sm">
          <span className="muted" style={{ fontSize: 11 }}>Assigned to</span>
          <select className="select" style={{ height: 28, width: 130 }} value={owner} disabled={locked || isCurrentOpsStageSubmitted(record)}
            onChange={e => setRecord({ ...record, program: { ...p, [ownerKey]: e.target.value }})}>
            <option value="u1">Operation (U1)</option>
            <option value="u2">Finance (U2)</option>
          </select>
        </div>
      </div>
      <div className="card-body">
        <CompanyBlock data={data} upd={upd} disabledByOwner={companyDisabledByOwner} autoFilledKeys={autoFilledKeys} onSubmit={companySubmitAction} />

        <POCommonBlock data={data} upd={upd} disabledByOwner={poFieldsDisabledByOwner} onSubmit={progressSubmitAction} />

        {data.company === "others" && (
          <OtherCompanyBlock data={data} upd={upd} disabledByOwner={companyDisabledByOwner} />
        )}

        {showFinance && (
          <FinanceBlock data={data} upd={upd} u2Turn={u2Turn} u2Locked={u2Locked} onSubmit={onSubmit} financeDone={financeDone} />
        )}

        {isMobilize && (
          <FinanceBlock data={data} upd={upd} u2Turn={u2Turn} u2Locked={u2Locked} onSubmit={onSubmit} financeDone={financeDone} />
        )}

        {isMobilize && !mobilizePending && asUser === "u1" && !locked && (
          <div style={{
            marginTop: 24, padding: "16px",
            background: canFinalize ? "var(--accent-soft)" : "var(--surface-3)",
            borderRadius: "8px",
            border: `1px solid ${canFinalize ? "var(--accent)" : "var(--border)"}`,
            display: "flex", justifyContent: "space-between", alignItems: "center"
          }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: canFinalize ? "var(--accent-ink)" : "var(--ink-2)" }}>
                {canFinalize ? "Process Complete?" : "Incomplete Details"}
              </div>
              <div style={{ fontSize: 12, color: "var(--ink-3)", opacity: 0.8 }}>
                {canFinalize ? "Finalize and lock this record." : "Some required fields are still missing."}
              </div>
            </div>
            <button type="button" className={`btn ${canFinalize ? "primary" : "ghost"}`} onClick={() => onComplete && onComplete(record)}>
              <Icon name={canFinalize ? "check" : "lock"} size={14} /> {canFinalize ? "Submit" : "Pending Fields"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function ProgramHeader({ idKey, idLabel, idPlaceholder, record, setRecord, asUser, locked }) {
  const p = record.program || {};
  const upd = (patch) => setRecord({ ...record, program: { ...p, ...patch } });
  const u1 = asUser === "u1";
  const bothSubmitted = (isWorkflowModule(record) ? isAccessOpsSubmitted(record) : record.u1_submitted) && (isWorkflowModule(record) ? isAccessFinanceSubmitted(record) : record.u2_submitted);
  const u1Locked = locked || ((isWorkflowModule(record) ? isAccessOpsSubmitted(record) : record.u1_submitted) && !bothSubmitted);
  const selectType = (type) => {
    const next = { ...p, type };
    if (record.module === "MAP Lite" && type === "access") {
      const mirror = {};
      ["company","redingtonValue","softwareOneValue"].forEach(k => {
        if (p.access && (k in p.access)) mirror[k] = p.access[k];
      });
      next.mobilize = { ...(p.mobilize || {}), ...mirror };
      next.mobilizeOwner = p.mobilizeOwner || p.accessOwner || "u1";
    }
    setRecord({ ...record, program: next });
  };
  return (
    <div className="grid-2">
      <Field label={idLabel} required owner="u1">
        <input className="input" placeholder={idPlaceholder} disabled={!u1 || u1Locked}
          value={p[idKey] || ""} onChange={e=>upd({[idKey]: e.target.value})}/>
      </Field>
      <Field label="Type" required hint={record.module === "MAP Lite" ? "Assess creates a linked Mobilize section." : "Assess & Mobilize share vendor details via auto-fill."}>
        <div className="radio-group">
          {[{v:"access", label:"Assess"}, {v:"mobilize", label:"Mobilize"}].map(o => (
            <button type="button" key={o.v} className={`radio-card ${p.type === o.v ? "on" : ""}`}
              disabled={!u1 || u1Locked || (o.v === "mobilize" && !bothSubmitted)}
              onClick={()=>selectType(o.v)}>
              <Radio on={p.type === o.v}/>
              <div className="rc-title">{o.label}</div>
            </button>
          ))}
        </div>
      </Field>
    </div>
  );
}

function MAPLiteForm(props) {
  const p = props.record.program || {};
  const showAssess = p.type === "access" || !isAccessFinanceSubmitted(props.record);
  return (
    <div className="col" style={{ gap: 14 }}>
      <ProgramHeader {...props} idKey="frId" idLabel="FR ID" idPlaceholder="FR-xxxx" />
      {showAssess && <AccessMobilizeBlock kind="access" {...props} />}
      {p.type === "mobilize" && <AccessMobilizeBlock kind="mobilize" {...props} />}
      {!p.type && <div className="empty-state">Select a type to configure vendor details.</div>}
    </div>
  );
}
function MAP2Form(props) {
  const p = props.record.program || {};
  const showAssess = p.type === "access" || !isAccessFinanceSubmitted(props.record);
  return (
    <div className="col" style={{ gap: 14 }}>
      <ProgramHeader {...props} idKey="frId" idLabel="FR ID" idPlaceholder="FR-xxxx" />
      {showAssess && <AccessMobilizeBlock kind="access" {...props} />}
      {p.type === "mobilize" && <AccessMobilizeBlock kind="mobilize" {...props} />}
      {!p.type && <div className="empty-state">Select a type to configure vendor details.</div>}
    </div>
  );
}
function AMMForm(props) {
  const p = props.record.program || {};
  const showAssess = p.type === "access" || !isAccessFinanceSubmitted(props.record);
  return (
    <div className="col" style={{ gap: 14 }}>
      <ProgramHeader {...props} idKey="ammId" idLabel="AMM ID" idPlaceholder="AMM-xxxx" />
      {showAssess && <AccessMobilizeBlock kind="access" {...props} />}
      {p.type === "mobilize" && <AccessMobilizeBlock kind="mobilize" {...props} />}
      {!p.type && <div className="empty-state">Select a type to configure vendor details.</div>}
    </div>
  );
}

function ModuleForm({ record, setRecord, asUser, locked, onComplete, onSubmit, completionState, onReview, onProgressSubmit, onCompanySubmit, onCompanySaved }) {
  const props = { record, setRecord, asUser, locked, onComplete, onSubmit, completionState, onReview, onProgressSubmit, onCompanySubmit, onCompanySaved };
  switch (record.module) {
    case "POA": return <POAForm {...props} />;
    case "POC": return <POCForm {...props} />;
    case "MAP Lite": return <MAPLiteForm {...props} />;
    case "MAP 2.0": return <MAP2Form {...props} />;
    case "AMM": return <AMMForm {...props} />;
    default: return <div className="empty-state">Pick a program to continue.</div>;
  }
}

Object.assign(window, { ModuleForm });
