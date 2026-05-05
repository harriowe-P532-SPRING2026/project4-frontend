import { create } from 'zustand'

const host = "https://planning-api-part2.harrisowe.me/api"
// const host = "http://localhost:8080/api"


const useActionStore = create((set, get) => ({
    protocols: [],
    fetchProtocols: async () => {
        const response = await fetch(`${host}/protocols`)
        if (!response.ok) {
            console.error("Failed to fetch protocols");
            return;
        }
        const json = await response.json();
        set({ protocols: json })
    },
    createProtocol: async (name, description) => {
        const response = await fetch(`${host}/protocols`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, description })
        })
        if (!response.ok) {
            alert("Failed to create protocol")
            return false;
        }
        return true;
    },
    protocolSteps: [],
    fetchProtocolSteps: async (id) => {
        const response = await fetch(`${host}/protocols/${id}/steps`)
        if (!response.ok) {
            console.error("Failed to fetch protocol steps");
            return;
        }
        const json = await response.json();
        set({ protocolSteps: json })
    },
    createProtocolStep: async (protocolId, subProtocolId, dependsOn) => {
        const response = await fetch(`${host}/protocols/steps`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ protocolId, subProtocolId, dependsOn })
        })
        if (!response.ok) {
            alert("Failed to create protocol step")
            return false;
        }
        return true;
    },
    plans: [],
    fetchPlans: async () => {
        const response = await fetch(`${host}/plans`)
        if (!response.ok) { console.error("Failed to fetch plans"); return; }
        set({ plans: await response.json() })
    },
    currentPlan: null,
    fetchPlan: async (id) => {
        const response = await fetch(`${host}/plans/${id}`)
        if (!response.ok) { console.error("Failed to fetch plan"); return; }
        set({ currentPlan: await response.json() })
    },
    createPlanFromProtocol: async (name, description, protocolId, targetStartDate) => {
        const response = await fetch(`${host}/plans/protocol`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, description, protocolId, targetStartDate })
        })
        if (!response.ok) { alert("Failed to create plan"); return null; }
        return await response.json()
    },
    createPlanManual: async (payload) => {
        const response = await fetch(`${host}/plans/manual`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        })
        if (!response.ok) { alert("Failed to create plan"); return null; }
        return await response.json()
    },
    implementAction: async (id) => {
        const response = await fetch(`${host}/actions/${id}/implement`, { method: "POST" })
        if (!response.ok) { alert("Failed to implement action"); return false; }
        return true;
    },
    completeAction: async (id) => {
        const response = await fetch(`${host}/actions/${id}/complete`, { method: "POST" })
        if (!response.ok) { alert("Failed to complete action"); return false; }
        return true;
    },
    suspendAction: async (id, reason) => {
        const response = await fetch(`${host}/actions/${id}/suspend`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(reason)
        })
        if (!response.ok) { alert("Failed to suspend action"); return false; }
        return true;
    },
    resumeAction: async (id) => {
        const response = await fetch(`${host}/actions/${id}/resume`, { method: "POST" })
        if (!response.ok) { alert("Failed to resume action"); return false; }
        return true;
    },
    abandonAction: async (id) => {
        const response = await fetch(`${host}/actions/${id}/abandon`, { method: "POST" })
        if (!response.ok) { alert("Failed to abandon action"); return false; }
        return true;
    },
    approveAction: async (id) => {
        const response = await fetch(`${host}/actions/${id}/approve`, { method: "POST" })
        if (!response.ok) { alert("Failed to approve action"); return false; }
        return true;
    },
    rejectAction: async (id) => {
        const response = await fetch(`${host}/actions/${id}/reject`, { method: "POST" })
        if (!response.ok) { alert("Failed to reject action"); return false; }
        return true;
    },
    reopenAction: async (id) => {
        const response = await fetch(`${host}/actions/${id}/reopen`, { method: "POST" })
        if (!response.ok) { alert("Failed to reopen action"); return false; }
        return true;
    },
    submitForApprovalAction: async (id) => {
        const response = await fetch(`${host}/actions/${id}/submitForApproval`, { method: "POST" })
        if (!response.ok) { alert("Failed to submitForApproval action"); return false; }
        return true;
    },

    attachAllocations: async (id, allocations) => {
        const response = await fetch(`${host}/actions/${id}/allocations`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(allocations)
        })
        if (!response.ok) { alert("Failed to attach allocations"); return false; }
        return true;
    },
    accounts: [],
    fetchAccounts: async () => {
        const response = await fetch(`${host}/accounts`)
        if (!response.ok) { console.error("Failed to fetch accounts"); return; }
        set({ accounts: await response.json() })
    },
    accountEntries: [],
    fetchAccountEntries: async (id) => {
        const response = await fetch(`${host}/accounts/${id}/entries`)
        if (!response.ok) { console.error("Failed to fetch entries"); return; }
        set({ accountEntries: await response.json() })
    },
    stockAccount: async (id, amount) => {
        const response = await fetch(`${host}/accounts/${id}/stock/${amount}`, { method: "POST" })
        if (!response.ok) { alert("Failed to restock account"); return false; }
        return true;
    },
    fetchReport: async (id, filter, depth) => {
        const params = new URLSearchParams()
        if (filter != null) params.set("filter", filter)
        if (depth != null) params.set("depth", depth)
        const query = params.size > 0 ? `?${params}` : ""
        const response = await fetch(`${host}/plans/${id}/report${query}`)
        if (!response.ok) { console.error("Failed to fetch report"); return null; }
        return await response.json()
    },
    fetchMetrics: async (id) => {
        const response = await fetch(`${host}/plans/${id}/metrics`)
        if (!response.ok) { alert("Failed to reopen action"); return false; }

        const json = await response.json();

        console.log("metrics", json)

        return json;
    },
    auditLog: [],
    fetchAuditLog: async () => {
        const response = await fetch(`${host}/audit-log`)
        if (!response.ok) { console.error("Failed to fetch audit log"); return; }
        set({ auditLog: await response.json() })
    },
    resourceTypes: [],
    fetchResourceTypes: async () => {
        const response = await fetch(`${host}/resource-types`)
        
        if (!response.ok) {
            console.error("Failed to fetch resources");
        }
        const json = await response.json();
        console.log("resources", json)
        set({resourceTypes: json})
    },
    createResourceType: async (name, kind, unit) => {
        const response = await fetch(`${host}/resource-types`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                name,
                kind,
                unit
            })
        })

        if (!response.ok) {
            alert("Failed to create resource type")
            return false;
        }
        return true;
    }
}));

export default useActionStore;