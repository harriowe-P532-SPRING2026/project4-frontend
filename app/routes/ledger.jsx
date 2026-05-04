import { useEffect, useState } from "react";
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

function formatDateTime(str) {
    if (!str) return "-"
    return new Date(str).toLocaleString()
}

const entryColumnDef = [
    { accessorKey: "amount", header: "Amount" },
    { accessorKey: "chargedAt", header: "Charged At", cell: ({ row }) => formatDateTime(row.getValue("chargedAt")) },
    { accessorKey: "bookedAt", header: "Booked At", cell: ({ row }) => formatDateTime(row.getValue("bookedAt")) },
]

export default function Ledger() {
    const accounts = useActionStore((state) => state.accounts)
    const fetchAccounts = useActionStore((state) => state.fetchAccounts)
    const accountEntries = useActionStore((state) => state.accountEntries)
    const fetchAccountEntries = useActionStore((state) => state.fetchAccountEntries)
    const stockAccount = useActionStore((state) => state.stockAccount)

    const [selectedId, setSelectedId] = useState("")
    const [restockAmount, setRestockAmount] = useState("")
    const [kindFilter, setKindFilter] = useState("ALL")

    const filteredAccounts = kindFilter === "ALL" ? accounts : accounts.filter((a) => a.resourceType.kind === kindFilter)
    const selectedAccount = accounts.find((a) => String(a.id) === selectedId)

    useEffect(() => {
        fetchAccounts()
    }, [])

    function handleSelectAccount(id) {
        setSelectedId(id)
        setRestockAmount("")
        fetchAccountEntries(id)
    }

    async function handleRestock() {
        if (await stockAccount(selectedId, Number(restockAmount))) {
            setRestockAmount("")
            fetchAccountEntries(selectedId)
            fetchAccounts()
        }
    }

    return (
        <div className="w-50/100 m-auto">
            <h1 className="mb-2 mt-2 text-2xl">Ledger</h1>

            <FieldGroup>
                <Field>
                    <FieldLabel>Kind</FieldLabel>
                    <Select value={kindFilter} onValueChange={setKindFilter}>
                        <SelectTrigger>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="ALL">All</SelectItem>
                            <SelectItem value="CONSUMABLE">CONSUMABLE</SelectItem>
                            <SelectItem value="ASSET">ASSET</SelectItem>
                        </SelectContent>
                    </Select>
                </Field>
                <Field>
                    <FieldLabel>Account</FieldLabel>
                    <Select value={selectedId} onValueChange={handleSelectAccount}>
                        <SelectTrigger>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {filteredAccounts.map((a) => (
                                <SelectItem key={a.id} value={String(a.id)}>
                                    {a.name} ({a.kind}) — balance: {a.balance}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </Field>
            </FieldGroup>

            {selectedAccount && (
                <>
                    <DataTable data={accountEntries} columns={entryColumnDef} />

                    {selectedAccount.kind === "POOL" && (
                        <div className="flex gap-2 mt-4 items-end">
                            <Field>
                                <FieldLabel htmlFor="restock-amount">Restock Amount</FieldLabel>
                                <Input
                                    id="restock-amount"
                                    type="number"
                                    value={restockAmount}
                                    onChange={(e) => setRestockAmount(e.target.value)}
                                />
                            </Field>
                            <Button
                                type="button"
                                onClick={handleRestock}
                                disabled={!restockAmount || Number(restockAmount) <= 0}
                            >
                                Restock
                            </Button>
                        </div>
                    )}
                </>
            )}
        </div>
    )
}
