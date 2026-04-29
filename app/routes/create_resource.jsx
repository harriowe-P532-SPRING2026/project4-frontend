import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useState } from "react";
import { useNavigate } from "react-router";
import useActionStore from "../lib/actionStore";

export default function CreateResource() {
    const createResourceType = useActionStore((state) => state.createResourceType)
    const [name, setName] = useState("")
    const [kind, setKind] = useState("CONSUMABLE")
    const [unit, setUnit] = useState("")
    const navigate = useNavigate()

    async function handleSubmit() {
        if (await createResourceType(name, kind, unit)) {
            navigate("/resources")
        }
    }

    return (
        <div className="w-50/100 m-auto">
            <h1 className="text-2xl mb-2">New Resource Type</h1>
            <FieldGroup>
                <Field>
                    <FieldLabel htmlFor="field-name">Name</FieldLabel>
                    <Input id="field-name" value={name} onChange={(e) => setName(e.target.value)} />
                </Field>

                <Field>
                    <FieldLabel htmlFor="field-kind">Kind</FieldLabel>
                    <Select value={kind} onValueChange={(v) => setKind(v)}>
                        <SelectTrigger id="field-kind">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="CONSUMABLE">Consumable</SelectItem>
                            <SelectItem value="ASSET">Asset</SelectItem>
                        </SelectContent>
                    </Select>
                </Field>

                <Field>
                    <FieldLabel htmlFor="field-unit">Unit</FieldLabel>
                    <Input id="field-unit" value={unit} onChange={(e) => setUnit(e.target.value)} />
                </Field>

                <Button type="submit" className="w-25 mt-2" onClick={() => handleSubmit()}>
                    Submit
                </Button>
            </FieldGroup>
        </div>
    )
}
