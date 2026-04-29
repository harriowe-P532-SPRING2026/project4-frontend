import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { useState } from "react";
import { useNavigate } from "react-router";
import useActionStore from "../lib/actionStore";

export default function CreateProtocol() {
    const createProtocol = useActionStore((state) => state.createProtocol)
    const [name, setName] = useState("")
    const [description, setDescription] = useState("")
    const navigate = useNavigate()

    async function handleSubmit() {
        if (await createProtocol(name, description)) {
            navigate("/protocols")
        }
    }

    return (
        <div className="w-50/100 m-auto">
            <h1 className="text-2xl mb-2">New Protocol</h1>
            <FieldGroup>
                <Field>
                    <FieldLabel htmlFor="field-name">Name</FieldLabel>
                    <Input id="field-name" value={name} onChange={(e) => setName(e.target.value)} />
                </Field>

                <Field>
                    <FieldLabel htmlFor="field-description">Description</FieldLabel>
                    <Input id="field-description" value={description} onChange={(e) => setDescription(e.target.value)} />
                </Field>

                <Button type="submit" className="w-25 mt-2" onClick={() => handleSubmit()}>
                    Submit
                </Button>
            </FieldGroup>
        </div>
    )
}
