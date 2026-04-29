import { useEffect } from "react";
import useActionStore from "../lib/actionStore";
import { DataTable } from "../components/datatable";
import { Button } from "@/components/ui/button";
import { Link } from "react-router";

const columnDef = [
    { accessorKey: "name", header: "Name" },
    { accessorKey: "description", header: "Description" },
    {
        id: "view",
        header: "",
        cell: ({ row }) => <Link className="underline" to={`/protocols/${row.original.id}`}>View</Link>,
    },
]

export default function Protocols() {
    const protocols = useActionStore((state) => state.protocols);
    const fetchProtocols = useActionStore((state) => state.fetchProtocols);

    useEffect(() => {
        fetchProtocols()
    }, [])

    return (
        <div className="w-50/100 m-auto">
            <h1 className="mb-2 mt-2 text-2xl">Protocols</h1>
            <DataTable data={protocols} columns={columnDef} />
            <Button variant="outline">
                <Link to={"/protocols/new"}>
                    Create New Protocol
                </Link>
            </Button>
        </div>
    )
}
