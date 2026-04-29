import { useEffect } from "react";
import useActionStore from "../lib/actionStore";
import { DataTable } from "../components/datatable";
import { Button } from "@/components/ui/button";
import { Link } from "react-router";

const columnDef = [
    { accessorKey: "name", header: "Name" },
    { accessorKey: "kind", header: "Kind" },
    { accessorKey: "unit", header: "Unit" },
]

export default function Resources() {
    const resourceTypes = useActionStore((state) => state.resourceTypes)
    const fetchResourceTypes = useActionStore((state) => state.fetchResourceTypes);

    useEffect(() => {
      fetchResourceTypes()
    }, [])

    return (
        <div className="w-50/100 m-auto">
            <h1 className="mb-2 mt-2 text-2xl">Resource Types</h1>
            <DataTable data={resourceTypes} columns={columnDef} />
            <Button variant="outline">
                <Link to={"/resources/new"}>
                    Create New Resource Type
                </Link>
            </Button>
        </div>
    )
}