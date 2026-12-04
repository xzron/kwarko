import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LuArrowLeft, LuPhone } from "react-icons/lu";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { kes } from "@/lib/billing";
import { formatKenyanPhone } from "@/lib/phone";
import {
  ACTOR_LABEL,
  APPROVAL,
  categoryInfo,
  PRIORITIES,
  PRIORITY_TONE,
  STATUS,
  timeAgo,
  type ApprovalStatus,
  type MaintenanceActor,
  type MaintenanceCategory,
  type MaintenancePriority,
  type MaintenanceStatus,
} from "@/lib/maintenance";
import { ApprovalDecision, AskApprovalForm, CommentForm, StatusActions } from "@/components/portal/Maintenance";
import { Badge, Card, cx } from "@/components/portal/ui";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type RequestQuery = {
  id: string;
  title: string;
  details: string | null;
  category: MaintenanceCategory;
  priority: MaintenancePriority;
  status: MaintenanceStatus;
  approval_status: ApprovalStatus | null;
  estimated_cost: number | null;
  created_at: string;
  property_id: string;
  tenant_id: string | null;
  units: { label: string } | null;
  properties: { name: string } | null;
  tenants: { full_name: string; phone: string | null } | null;
};
type Update = {
  id: string;
  author_name: string;
  author_role: MaintenanceActor;
  body: string | null;
  status: MaintenanceStatus | null;
  approval: ApprovalStatus | null;
  created_at: string;
};

type Props = { params: Promise<{ id: string }> };

async function getRequest(id: string) {
  if (!UUID.test(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("maintenance_requests")
    .select(
      "id, title, details, category, priority, status, approval_status, estimated_cost, created_at, property_id, tenant_id, " +
        "units(label), properties(name), tenants(full_name, phone)",
    )
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data as unknown as RequestQuery | null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const request = await getRequest((await params).id);
  return { title: request?.title ?? "Repair" };
}

const BACK: Record<MaintenanceActor, { href: string; label: string }> = {
  manager: { href: "/portal/manager/maintenance", label: "Maintenance" },
  caretaker: { href: "/portal/caretaker/maintenance", label: "Maintenance jobs" },
  landlord: { href: "/portal/landlord/approvals", label: "Maintenance approvals" },
  tenant: { href: "/portal/tenant/repairs", label: "Repairs" },
};

function updateHeadline(u: Update, first: boolean) {
  if (first) return "reported this";
  if (u.status) return u.status === "open" ? "marked it as reported" : `marked it ${STATUS[u.status].label.toLowerCase()}`;
  if (u.approval === "pending") return "asked the landlord to approve";
  if (u.approval) return u.approval === "approved" ? "approved the cost" : "declined the cost";
  return null;
}

export default async function MaintenanceRequestPage({ params }: Props) {
  await requireUser();
  const request = await getRequest((await params).id);
  if (!request) notFound();

  const supabase = await createClient();
  const [actorRes, updatesRes] = await Promise.all([
    supabase.rpc("maintenance_actor", { _property: request.property_id, _tenant: request.tenant_id }),
    supabase
      .from("maintenance_updates")
      .select("id, author_name, author_role, body, status, approval, created_at")
      .eq("request_id", request.id)
      .order("created_at"),
  ]);
  if (updatesRes.error) throw updatesRes.error;
  const actor = (actorRes.data as MaintenanceActor | null) ?? "tenant";
  const updates = (updatesRes.data ?? []) as Update[];

  // Managers: warn when there's no landlord to approve.
  let hasLandlord = true;
  if (actor === "manager") {
    const { count } = await supabase
      .from("memberships")
      .select("id", { count: "exact", head: true })
      .eq("property_id", request.property_id)
      .eq("role", "landlord");
    hasLandlord = (count ?? 0) > 0;
  }

  const cat = categoryInfo(request.category);
  const priority = PRIORITIES.find((p) => p.value === request.priority)!;
  const isStaff = actor === "manager" || actor === "caretaker";
  const done = request.status === "resolved" || request.status === "cancelled";

  return (
    <>
      <Link
        href={BACK[actor].href}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-clay-600"
      >
        <LuArrowLeft size={16} /> {BACK[actor].label}
      </Link>

      <div className="mb-8 flex items-start gap-4">
        <span className="grid size-14 flex-none place-items-center rounded-2xl bg-clay-50 text-2xl" aria-hidden>
          {cat.emoji}
        </span>
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{request.title}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Badge tone={STATUS[request.status].tone}>{STATUS[request.status].label}</Badge>
            {request.priority !== "normal" && <Badge tone={PRIORITY_TONE[request.priority]}>{priority.label}</Badge>}
            {request.approval_status && (
              <Badge tone={APPROVAL[request.approval_status].tone}>{APPROVAL[request.approval_status].label}</Badge>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="flex flex-col gap-6">
          <Card>
            <dl className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-ink-faint">Where</dt>
                <dd className="font-semibold">
                  {request.units ? `Unit ${request.units.label}` : "Common area"} · {request.properties?.name}
                </dd>
              </div>
              <div>
                <dt className="text-ink-faint">Problem</dt>
                <dd className="font-semibold">{cat.label}</dd>
              </div>
              <div>
                <dt className="text-ink-faint">Reported</dt>
                <dd className="font-semibold">{timeAgo(request.created_at)}</dd>
              </div>
              {isStaff && request.tenants && (
                <div className="col-span-2 sm:col-span-3">
                  <dt className="text-ink-faint">Tenant</dt>
                  <dd className="flex flex-wrap items-center gap-x-3 font-semibold">
                    {request.tenants.full_name}
                    {request.tenants.phone && (
                      <a
                        href={`tel:${request.tenants.phone}`}
                        className="inline-flex items-center gap-1 font-normal text-clay-600 hover:underline"
                      >
                        <LuPhone size={13} /> {formatKenyanPhone(request.tenants.phone)}
                      </a>
                    )}
                  </dd>
                </div>
              )}
            </dl>
            {request.details && (
              <p className="mt-5 whitespace-pre-line rounded-2xl bg-sand-100 px-4 py-3 text-sm">{request.details}</p>
            )}
          </Card>

          <Card>
            <h2 className="mb-4 text-lg font-semibold">Updates</h2>
            <ol className="mb-5 flex flex-col gap-4">
              {updates.map((u, i) => {
                const headline = updateHeadline(u, i === 0);
                return (
                  <li key={u.id} className="flex gap-3">
                    <span
                      className={cx(
                        "mt-1.5 size-2.5 flex-none rounded-full",
                        u.status === "resolved" || u.approval === "approved"
                          ? "bg-leaf-600"
                          : u.status || u.approval
                            ? "bg-clay-500"
                            : "bg-sand-300",
                      )}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm">
                        <span className="font-semibold">{u.author_name}</span>{" "}
                        <span className="text-ink-faint">({ACTOR_LABEL[u.author_role]})</span>
                        {headline && <span className="text-ink-soft"> {headline}</span>}
                        <span className="text-ink-faint"> · {timeAgo(u.created_at)}</span>
                      </div>
                      {u.body && <p className="mt-1 whitespace-pre-line text-sm text-ink">{u.body}</p>}
                    </div>
                  </li>
                );
              })}
            </ol>
            <CommentForm requestId={request.id} />
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <StatusCard>
            <StatusActions requestId={request.id} status={request.status} actor={actor} />
            {actor === "tenant" && request.status === "in_progress" && (
              <p className="text-sm text-ink-soft">Your caretaker is working on it. You&apos;ll see updates here.</p>
            )}
            {actor === "landlord" && (
              <p className="text-sm text-ink-soft">The manager and caretaker update the progress.</p>
            )}
            {request.status === "cancelled" && actor === "tenant" && (
              <p className="text-sm text-ink-soft">This request was cancelled.</p>
            )}
          </StatusCard>

          {(request.estimated_cost != null || (actor === "manager" && !done)) && (
            <Card className={cx(request.approval_status === "pending" && actor === "landlord" && "border-honey-600/40 bg-honey-50/50")}>
              <h2 className="mb-3 font-semibold">Cost</h2>
              {request.estimated_cost != null && (
                <div className="mb-3">
                  <div className="text-2xl font-semibold">{kes.format(Number(request.estimated_cost))}</div>
                  <div className="text-sm text-ink-faint">estimated</div>
                </div>
              )}
              {actor === "landlord" && request.approval_status === "pending" && <ApprovalDecision requestId={request.id} />}
              {actor === "manager" && !done && request.approval_status !== "pending" && request.approval_status !== "approved" && (
                <>
                  <AskApprovalForm requestId={request.id} again={request.approval_status === "declined"} />
                  {!hasLandlord && (
                    <p className="mt-2 text-xs text-ink-faint">
                      This property has no landlord on Kwarko yet. Add one under the property&apos;s People to use
                      approvals.
                    </p>
                  )}
                </>
              )}
              {actor === "manager" && request.approval_status === "pending" && (
                <p className="text-sm text-ink-soft">Waiting for the landlord to approve.</p>
              )}
            </Card>
          )}
        </div>
      </div>
    </>
  );
}

function StatusCard({ children }: { children: React.ReactNode }) {
  return (
    <Card className="flex flex-col gap-3">
      <h2 className="font-semibold">Progress</h2>
      {children}
    </Card>
  );
}
