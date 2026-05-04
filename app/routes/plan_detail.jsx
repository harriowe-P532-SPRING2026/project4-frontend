import { useEffect, useState } from "react";
import { useParams } from "react-router";
import useActionStore from "../lib/actionStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

const TRANSITIONS = {
    PROPOSED:           ["submit for approval", "suspend", "abandon"],
    SUSPENDED:          ["resume", "abandon"],
    IN_PROGRESS:        ["complete", "suspend", "abandon"],
    COMPLETED:          ["reopen"],
    ABANDONED:          [],
    PENDING_APPROVAL:   ["approve", "reject"],
    REOPENED:           ["complete", "abandon"]
}

function AllocationForm({ actionId, resourceTypes, onSubmit }) {
    const [resourceId, setResourceId] = useState("")
    const [quantity, setQuantity] = useState("")
    const [allocationKind, setAllocationKind] = useState("GENERAL")
    const [assetId, setAssetId] = useState("")
    const [startTime, setStartTime] = useState("")
    const [endTime, setEndTime] = useState("")

    return (
        <div className="mt-2 border-l pl-3 flex flex-col gap-2">
            <div className="flex gap-2">
                <Select value={resourceId} onValueChange={setResourceId}>
                    <SelectTrigger><SelectValue placeholder="Resource Type" /></SelectTrigger>
                    <SelectContent>
                        {resourceTypes.map((r) => (
                            <SelectItem key={r.id} value={String(r.id)}>{r.name} ({r.unit})</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <Input type="number" placeholder="Quantity" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
                <Select value={allocationKind} onValueChange={setAllocationKind}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="GENERAL">General</SelectItem>
                        <SelectItem value="SPECIFIC">Specific</SelectItem>
                    </SelectContent>
                </Select>
            </div>
            {allocationKind === "SPECIFIC" && (
                <div className="flex gap-2">
                    <Input placeholder="Asset ID" value={assetId} onChange={(e) => setAssetId(e.target.value)} />
                    <Input type="datetime-local" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
                    <Input type="datetime-local" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
                </div>
            )}
            <Button size="sm" className="w-fit" disabled={!resourceId || !quantity}
                onClick={() => onSubmit(actionId, [{ resourceId: Number(resourceId), quantity: Number(quantity), allocationKind, assetId: assetId || null, startTime: startTime || null, endTime: endTime || null }])}>
                Attach
            </Button>
        </div>
    )
}

function PlanNodeView({ node, depth, onAction, onAttachAllocation, resourceTypes }) {
    const isLeaf = node.state !== undefined
    const [showAllocForm, setShowAllocForm] = useState(false)
    const [suspending, setSuspending] = useState(false)
    const [suspendReason, setSuspendReason] = useState("")
    const fetchMetrics = useActionStore((state) => state.fetchMetrics)
    const transitions = isLeaf ? (TRANSITIONS[node.state] ?? []) : []
    const [metrics, setMetrics] = useState({})

    useEffect(() => {
        fetchMetrics(node.id).then(setMetrics);
    }, [])

    return (
        <div style={{ marginLeft: depth * 16 }} className="my-2 border-l pl-3">
            <p>
                <strong>{node.name}</strong>{" "}
                [{isLeaf ? node.state : node.status}]{" "}
                <em>{isLeaf ? "action" : "plan"}</em>
            </p>
            {metrics?.completedRatio != null && <p><span>Completed Ratio: {metrics.completedRatio}</span></p>}
            {metrics?.riskScore != null && <p><span>Risk Score: {metrics.riskScore}</span></p>}
            {metrics?.totalCost != null && <p><span>Total Cost: {metrics.totalCost / 100}</span></p>}
            {isLeaf && (
                <>
                    {node.party && <p className="text-sm">Party: {node.party}</p>}
                    {node.location && <p className="text-sm">Location: {node.location}</p>}
                    {node.allocationList?.length > 0 && (
                        <ul className="text-sm mt-1">
                            {node.allocationList.map((a) => (
                                <li key={a.id}>
                                    {a.resourceType?.name} × {a.quantity} ({a.kind}){a.assetId ? ` — ${a.assetId}` : ""}
                                </li>
                            ))}
                        </ul>
                    )}
                    <div className="flex gap-2 items-center flex-wrap mt-1">
                        {transitions.map((t) => t === "suspend" ? (
                            suspending ? (
                                <div key="suspend-input" className="flex gap-1 items-center">
                                    <Input className="h-7 w-40 text-sm" placeholder="Reason" value={suspendReason} onChange={(e) => setSuspendReason(e.target.value)} />
                                    <Button size="sm" onClick={() => { onAction("suspend", node.id, suspendReason); setSuspending(false) }}>Confirm</Button>
                                    <Button size="sm" variant="outline" onClick={() => setSuspending(false)}>Cancel</Button>
                                </div>
                            ) : (
                                <Button key="suspend" size="sm" variant="outline" onClick={() => { setSuspending(true); setSuspendReason("") }}>Suspend</Button>
                            )
                        ) : (
                            <Button key={t} size="sm" variant="outline" onClick={() => onAction(t, node.id)}>
                                {t.charAt(0).toUpperCase() + t.slice(1)}
                            </Button>
                        ))}
                    </div>
                    <div className="mt-1">
                        <Button size="sm" variant="outline" onClick={() => setShowAllocForm((v) => !v)}>
                            {showAllocForm ? "Cancel" : "Add Allocation"}
                        </Button>
                    </div>
                    {showAllocForm && (
                        <AllocationForm
                            actionId={node.id}
                            resourceTypes={resourceTypes}
                            onSubmit={async (id, allocs) => { await onAttachAllocation(id, allocs); setShowAllocForm(false) }}
                        />
                    )}
                </>
            )}
            {!isLeaf && node.children?.map((child) => (
                <PlanNodeView
                    key={child.id}
                    node={child}
                    depth={depth + 1}
                    onAction={onAction}
                    onAttachAllocation={onAttachAllocation}
                    resourceTypes={resourceTypes}
                />
            ))}
        </div>
    )
}

export default function PlanDetail() {
    const { id } = useParams()
    const currentPlan = useActionStore((state) => state.currentPlan)
    const fetchPlan = useActionStore((state) => state.fetchPlan)
    const resourceTypes = useActionStore((state) => state.resourceTypes)
    const fetchResourceTypes = useActionStore((state) => state.fetchResourceTypes)
    const implementAction = useActionStore((state) => state.implementAction)
    const completeAction = useActionStore((state) => state.completeAction)
    const suspendAction = useActionStore((state) => state.suspendAction)
    const resumeAction = useActionStore((state) => state.resumeAction)
    const abandonAction = useActionStore((state) => state.abandonAction)
    const rejectAction = useActionStore((state) => state.rejectAction)
    const approveAction = useActionStore((state) => state.approveAction)
    const reopenAction = useActionStore((state) => state.reopenAction)
    const submitForApprovalAction = useActionStore((state) => state.submitForApprovalAction)
    const fetchMetrics = useActionStore((state) => state.fetchMetrics)

    const attachAllocations = useActionStore((state) => state.attachAllocations)
    const [metrics, setMetrics] = useState({})

    useEffect(() => {
        fetchPlan(id)
        if (resourceTypes.length === 0) fetchResourceTypes()
    }, [id])

    useEffect(() => {
        fetchMetrics(id).then(setMetrics);
    }, [])

    async function handleAction(type, actionId, reason) {
        let ok = false
        if (type === "implement") ok = await implementAction(actionId)
        else if (type === "complete") ok = await completeAction(actionId)
        else if (type === "suspend") ok = await suspendAction(actionId, reason)
        else if (type === "resume") ok = await resumeAction(actionId)
        else if (type === "abandon") ok = await abandonAction(actionId)
        else if (type === "reject") ok = await rejectAction(actionId)
        else if (type === "approve") ok = await approveAction(actionId)
        else if (type === "reopen") ok = await reopenAction(actionId)
        else if (type == "submit for approval") ok = await submitForApprovalAction(actionId)
        if (ok) fetchPlan(id)
    }

    async function handleAttachAllocation(actionId, allocations) {
        if (await attachAllocations(actionId, allocations)) fetchPlan(id)
    }

    if (!currentPlan) return <div className="w-50/100 m-auto mt-4">Loading...</div>

    return (
        <div className="w-50/100 m-auto">
            <h1 className="mb-1 mt-2 text-2xl">{currentPlan.name}</h1>
            <p className="text-sm mb-1">Status: {currentPlan.status}</p>
            {currentPlan.targetStartDate && (
                <p className="text-sm mb-1">Target Start: {currentPlan.targetStartDate}</p>
            )}
            {metrics?.completedRatio != null && <p className="text-sm mb-1"><span>Completed Ratio: {metrics.completedRatio}</span></p>}
            {metrics?.riskScore != null && <p className="text-sm mb-1"><span>Risk Score: {metrics.riskScore}</span></p>}
            {metrics?.totalCost != null && <p className="text-sm mb-4"><span>Total Cost: {metrics.totalCost / 100}</span></p>}
            
            <h2 className="text-xl mb-2">Plan Tree</h2>
            {currentPlan.children?.map((child) => (
                <PlanNodeView
                    key={child.id}
                    node={child}
                    depth={0}
                    onAction={handleAction}
                    onAttachAllocation={handleAttachAllocation}
                    resourceTypes={resourceTypes}
                />
            ))}
        </div>
    )
}
