"use client";

import type { ReactNode } from "react";
import { uiClass, type AppearanceProps } from "./appearance";
import { AIIcon } from "./ai-shared";
import "../../styles/ai-suite.css";

export type ApprovalCardProps = AppearanceProps & { title: string; description?: ReactNode; command?: string; risk?: "read" | "write" | "external"; status?: "pending" | "approved" | "denied"; onApprove?: () => void; onDeny?: () => void; disabled?: boolean; approveLabel?: string; denyLabel?: string };

/** An explicit decision; the caller owns authorization and any resulting action. */
export function ApprovalCard({ title, description, command, risk = "write", status = "pending", onApprove, onDeny, disabled = false, approveLabel = "Allow", denyLabel = "Deny", appearance = "polished", className }: ApprovalCardProps) {
  return <section className={uiClass("ai-surface approval-card", className)} data-appearance={appearance} data-status={status}>
    <header><span className="ai-approval-risk">{risk === "read" ? "Read access" : risk === "external" ? "External action" : "Write access"}</span><h3>{title}</h3></header>
    {status === "pending" ? <>{description && <div className="ai-approval-description">{description}</div>}{command && <pre className="ai-approval-command"><code>{command}</code></pre>}<footer><button className="ai-text-button" type="button" disabled={disabled || !onDeny} onClick={onDeny}><AIIcon name="close" size={14} />{denyLabel}</button><button className="ai-text-button ai-primary-button" type="button" disabled={disabled || !onApprove} onClick={onApprove}><AIIcon name="check" size={14} />{approveLabel}</button></footer></> : <p className="ai-approval-receipt" role="status"><AIIcon name={status === "approved" ? "check" : "close"} />{status === "approved" ? "Allowed" : "Denied"}</p>}
  </section>;
}
