import { useEffect } from "react";
import useActionStore from "../lib/actionStore";
import { DataTable } from "../components/datatable";

function formatDateTime(str) {
    if (!str) return "-"
    return new Date(str).toLocaleString()
}

const columnDef = [
    { accessorKey: "event", header: "Event" },
    { accessorKey: "actionId", header: "Action ID", cell: ({ row }) => row.getValue("actionId") ?? "-" },
    { accessorKey: "accountId", header: "Account ID", cell: ({ row }) => row.getValue("accountId") ?? "-" },
    { accessorKey: "entryId", header: "Entry ID", cell: ({ row }) => row.getValue("entryId") ?? "-" },
    { accessorKey: "timestamp", header: "Timestamp", cell: ({ row }) => formatDateTime(row.getValue("timestamp")) },
]

export default function AuditLog() {
    const auditLog = useActionStore((state) => state.auditLog)
    const fetchAuditLog = useActionStore((state) => state.fetchAuditLog)

    useEffect(() => {
        fetchAuditLog()
    }, [])

    return (
        <div className="w-50/100 m-auto">
            <h1 className="mb-2 mt-2 text-2xl">Audit Log</h1>
            <DataTable data={auditLog} columns={columnDef} />
        </div>
    )
}
