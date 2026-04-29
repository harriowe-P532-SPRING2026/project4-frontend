import { useEffect } from "react";
import useActionStore from "../lib/actionStore";

export default function Home() {
    const accounts = useActionStore((state) => state.accounts)
    const fetchAccounts = useActionStore((state) => state.fetchAccounts)

    useEffect(() => {
        fetchAccounts()
    }, [])

    const poolAccounts = accounts.filter((a) => a.kind === "POOL")

    return (
        <div className="w-50/100 m-auto">
            <h1 className="mb-2 mt-2 text-2xl">Dashboard</h1>
            <h2 className="text-xl mb-2">Pool Account Balances</h2>
            <div>
                {poolAccounts.length === 0 && <p className="text-sm text-gray-500">No pool accounts.</p>}
                {poolAccounts.map((a) => (
                    <div key={a.id} className="flex items-center gap-3 border-l pl-3 my-2">
                        <span className="font-medium">{a.name}</span>
                        <span className="text-sm">{a.balance}</span>
                        {a.balance < 0 && (
                            <span className="text-sm text-red-600">Below zero</span>
                        )}
                    </div>
                ))}
            </div>
        </div>
    )
}
