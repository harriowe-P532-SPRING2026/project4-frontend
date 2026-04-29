import { useEffect, useState } from "react";
import { useParams } from "react-router";
import useActionStore from "../lib/actionStore";
import { DataTable } from "../components/datatable";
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

const stepColumnDef = [
    { accessorKey: "subProtocol.name", header: "Sub-Protocol" },
    {
        accessorKey: "dependsOn",
        header: "Depends On",
        cell: ({ row }) => row.original.dependsOn?.join(", ") || "-",
    },
]

export default function ProtocolDetail() {
    const { id } = useParams()
    const protocols = useActionStore((state) => state.protocols)
    const fetchProtocols = useActionStore((state) => state.fetchProtocols)
    const protocolSteps = useActionStore((state) => state.protocolSteps)
    const fetchProtocolSteps = useActionStore((state) => state.fetchProtocolSteps)
    const createProtocolStep = useActionStore((state) => state.createProtocolStep)

    const [subProtocolId, setSubProtocolId] = useState("")
    const [depInput, setDepInput] = useState("")
    const [dependsOn, setDependsOn] = useState([])

    const protocol = protocols.find((p) => String(p.id) === id)

    useEffect(() => {
        if (protocols.length === 0) fetchProtocols()
        fetchProtocolSteps(id)
    }, [id])

    function addDep() {
        const trimmed = depInput.trim()
        if (trimmed && !dependsOn.includes(trimmed)) {
            setDependsOn([...dependsOn, trimmed])
        }
        setDepInput("")
    }

    async function handleAddStep() {
        if (await createProtocolStep(Number(id), Number(subProtocolId), dependsOn)) {
            setSubProtocolId("")
            setDependsOn([])
            fetchProtocolSteps(id)
        }
    }

    return (
        <div className="w-50/100 m-auto">
            <h1 className="mb-1 mt-2 text-2xl">{protocol?.name ?? `Protocol ${id}`}</h1>
            {protocol?.description && (
                <p className="mb-4 text-sm">{protocol.description}</p>
            )}

            <h2 className="text-xl mb-2">Steps</h2>
            <DataTable data={protocolSteps} columns={stepColumnDef} />

            <h2 className="text-xl mt-6 mb-2">Add Step</h2>
            <FieldGroup>
                <Field>
                    <FieldLabel>Sub-Protocol</FieldLabel>
                    <Select value={subProtocolId} onValueChange={setSubProtocolId}>
                        <SelectTrigger>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {protocols.map((p) => (
                                <SelectItem key={p.id} value={String(p.id)}>{p.name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </Field>

                <Field>
                    <FieldLabel>Depends On</FieldLabel>
                    <div className="flex gap-2">
                        <Input
                            value={depInput}
                            onChange={(e) => setDepInput(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && addDep()}
                        />
                        <Button type="button" onClick={addDep} disabled={!depInput.trim()}>Add</Button>
                    </div>
                    <div>
                        {dependsOn.map((d) => (
                            <div key={d}>
                                {d} <button type="button" onClick={() => setDependsOn(dependsOn.filter((x) => x !== d))}> X</button>
                            </div>
                        ))}
                    </div>
                </Field>

                <Button type="submit" className="w-25 mt-2" onClick={handleAddStep} disabled={!subProtocolId}>
                    Add Step
                </Button>
            </FieldGroup>
        </div>
    )
}
