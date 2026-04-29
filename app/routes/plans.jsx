import { useEffect } from "react";
import { Link } from "react-router";
import useActionStore from "../lib/actionStore";
import { DataTable } from "../components/datatable";
import { Button } from "@/components/ui/button";

const columnDef = [
    { accessorKey: "name", header: "Name" },
    { accessorKey: "status", header: "Status" },
    { accessorKey: "targetStartDate", header: "Target Start" },
    {
        id: "view",
        header: "",
        cell: ({ row }) => <Link className="underline" to={`/plans/${row.original.id}`}>View</Link>,
    },
]

export default function Plans() {
    const plans = useActionStore((state) => state.plans)
    const fetchPlans = useActionStore((state) => state.fetchPlans)

    useEffect(() => {
        fetchPlans()
    }, [])

    return (
        <div className="w-50/100 m-auto">
            <h1 className="mb-2 mt-2 text-2xl">Plans</h1>
            <DataTable data={plans} columns={columnDef} />
            <Button variant="outline" className="mt-2">
                <Link to="/plans/new">Create New Plan</Link>
            </Button>
        </div>
    )
}
