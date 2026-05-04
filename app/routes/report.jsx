import { useEffect, useState } from "react";
import useActionStore from "../lib/actionStore";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

function resourceLabel(key) {
    try {
        const parsed = JSON.parse(key)
        return parsed.name ?? key
    } catch {
        return key
    }
}

export default function Report() {
    const plans = useActionStore((state) => state.plans)
    const fetchPlans = useActionStore((state) => state.fetchPlans)
    const fetchReport = useActionStore((state) => state.fetchReport)

    const [selectedPlanId, setSelectedPlanId] = useState("")
    const [statusFilter, setStatusFilter] = useState("ALL")
    const [depth, setDepth] = useState("")
    const [report, setReport] = useState(null)

    useEffect(() => {
        if (plans.length === 0) fetchPlans()
    }, [])

    async function handleRunReport() {
        const data = await fetchReport(
            selectedPlanId,
            statusFilter !== "ALL" ? statusFilter : null,
            depth !== "" ? Number(depth) : null
        )
        setReport(data)
    }

    return (
        <div className="w-50/100 m-auto">
            <h1 className="mb-2 mt-2 text-2xl">Plan Report</h1>
            <FieldGroup>
                <Field>
                    <FieldLabel>Plan</FieldLabel>
                    <Select value={selectedPlanId} onValueChange={(v) => { setSelectedPlanId(v); setReport(null) }}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                            {plans.map((p) => (
                                <SelectItem key={p.id} value={String(p.id)}>{p.name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </Field>
                <Field>
                    <FieldLabel>Status Filter</FieldLabel>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger><SelectValue placeholder="All" /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="ALL">All</SelectItem>
                            <SelectItem value="PROPOSED">Proposed</SelectItem>
                            <SelectItem value="SUSPENDED">Suspended</SelectItem>
                            <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                            <SelectItem value="COMPLETED">Completed</SelectItem>
                            <SelectItem value="ABANDONED">Abandoned</SelectItem>
                            <SelectItem value="PENDING_APPROVAL">Pending Approval</SelectItem>
                            <SelectItem value="REOPENED">Reopened</SelectItem>
                        </SelectContent>
                    </Select>
                </Field>
                <Field>
                    <FieldLabel>Max Depth</FieldLabel>
                    <Input type="number" min={0} placeholder="Any" value={depth} onChange={(e) => setDepth(e.target.value)} />
                </Field>
                <Button onClick={handleRunReport} disabled={!selectedPlanId}>
                    Run Report
                </Button>
            </FieldGroup>

            {report && (
                <ul className="mt-4">
                    {report.map((item, i) => (
                        <li key={i} className="border-l pl-3 my-2">
                            <p><strong>{item.name}</strong> [{item.status}] <em>{item.type}</em></p>
                            {item.resources && (
                                <p className="text-sm mt-1">
                                    {Object.entries(item.resources).map(([key, val]) => (
                                        <span key={key} className="mr-3">{resourceLabel(key)}: {val}</span>
                                    ))}
                                </p>
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}
