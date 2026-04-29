import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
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

function makeId() { return Math.floor(Math.random() * 100000) }
function makeAction() { return { _id: makeId(), name: "", party: "", location: "" } }
function makePlan() { return { _id: makeId(), name: "", children: [] } }

function stripIds({ _id, children, ...rest }) {
    if (children !== undefined) return { ...rest, children: children.map(stripIds) }
    return rest
}

function NodeEditor({ node, onChange, onRemove, isRoot }) {
    const isPlan = Array.isArray(node.children)

    function set(field, value) { onChange({ ...node, [field]: value }) }

    function updateChild(i, updated) {
        const next = [...node.children]
        next[i] = updated
        onChange({ ...node, children: next })
    }

    function removeChild(i) {
        onChange({ ...node, children: node.children.filter((_, j) => j !== i) })
    }

    if (!isPlan) {
        return (
            <div className="flex gap-2 items-center border-l pl-3 ml-2 my-1">
                <Input placeholder="Name" value={node.name} onChange={(e) => set("name", e.target.value)} />
                <Input placeholder="Party" value={node.party ?? ""} onChange={(e) => set("party", e.target.value)} />
                <Input placeholder="Location" value={node.location ?? ""} onChange={(e) => set("location", e.target.value)} />
                <button type="button" onClick={onRemove}>X</button>
            </div>
        )
    }

    return (
        <div className={isRoot ? "" : "border-l pl-3 ml-2 my-2"}>
            <div className="flex gap-2 items-center">
                <Input placeholder="Plan name" value={node.name} onChange={(e) => set("name", e.target.value)} />
                {!isRoot && <button type="button" onClick={onRemove}>X</button>}
            </div>
            {isRoot && (
                <Input className="mt-2" type="date" value={node.targetStartDate ?? ""} onChange={(e) => set("targetStartDate", e.target.value)} />
            )}
            {node.children.map((child, i) => (
                <NodeEditor
                    key={child._id}
                    node={child}
                    onChange={(u) => updateChild(i, u)}
                    onRemove={() => removeChild(i)}
                />
            ))}
            <div className="flex gap-2 mt-2">
                <Button type="button" size="sm" variant="outline"
                    onClick={() => onChange({ ...node, children: [...node.children, makeAction()] })}>
                    + Action
                </Button>
                <Button type="button" size="sm" variant="outline"
                    onClick={() => onChange({ ...node, children: [...node.children, makePlan()] })}>
                    + Sub-plan
                </Button>
            </div>
        </div>
    )
}

export default function CreatePlan() {
    const navigate = useNavigate()
    const protocols = useActionStore((state) => state.protocols)
    const fetchProtocols = useActionStore((state) => state.fetchProtocols)
    const createPlanFromProtocol = useActionStore((state) => state.createPlanFromProtocol)
    const createPlanManual = useActionStore((state) => state.createPlanManual)

    const [mode, setMode] = useState("protocol")
    const [protocolId, setProtocolId] = useState("")
    const [protocolName, setProtocolName] = useState("")
    const [protocolDescription, setProtocolDescription] = useState("")
    const [protocolDate, setProtocolDate] = useState("")
    const [manualTree, setManualTree] = useState({ _id: "root", name: "", targetStartDate: "", children: [] })

    useEffect(() => {
        if (protocols.length === 0) fetchProtocols()
    }, [])

    async function handleSubmit() {
        let result = null
        if (mode === "protocol") {
            result = await createPlanFromProtocol(protocolName, protocolDescription, Number(protocolId), protocolDate)
        } else {
            result = await createPlanManual(stripIds(manualTree))
        }
        if (result) navigate(`/plans/${result.id}`)
    }

    const canSubmit = mode === "protocol"
        ? protocolName && protocolId && protocolDate
        : manualTree.name && manualTree.targetStartDate

    return (
        <div className="w-50/100 m-auto">
            <h1 className="text-2xl mb-2">New Plan</h1>
            <FieldGroup>
                <Field>
                    <FieldLabel>Mode</FieldLabel>
                    <Select value={mode} onValueChange={setMode}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="protocol">From Protocol</SelectItem>
                            <SelectItem value="manual">From Scratch</SelectItem>
                        </SelectContent>
                    </Select>
                </Field>

                {mode === "protocol" ? (
                    <>
                        <Field>
                            <FieldLabel>Protocol</FieldLabel>
                            <Select value={protocolId} onValueChange={setProtocolId}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    {protocols.map((p) => (
                                        <SelectItem key={p.id} value={String(p.id)}>{p.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="p-name">Name</FieldLabel>
                            <Input id="p-name" value={protocolName} onChange={(e) => setProtocolName(e.target.value)} />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="p-desc">Description</FieldLabel>
                            <Input id="p-desc" value={protocolDescription} onChange={(e) => setProtocolDescription(e.target.value)} />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="p-date">Target Start Date</FieldLabel>
                            <Input id="p-date" type="date" value={protocolDate} onChange={(e) => setProtocolDate(e.target.value)} />
                        </Field>
                    </>
                ) : (
                    <Field>
                        <FieldLabel>Plan Tree</FieldLabel>
                        <NodeEditor node={manualTree} onChange={setManualTree} isRoot />
                    </Field>
                )}

                <Button type="submit" className="w-25 mt-2" onClick={handleSubmit} disabled={!canSubmit}>
                    Submit
                </Button>
            </FieldGroup>
        </div>
    )
}
