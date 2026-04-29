import { type RouteConfig, index, route} from "@react-router/dev/routes";

export default [
    index("routes/home.jsx"),
    route("/resources", "routes/resources.jsx"),
    route("/resources/new", "routes/create_resource.jsx"),
    route("/protocols", "routes/protocols.jsx"),
    route("/protocols/new", "routes/create_protocol.jsx"),
    route("/protocols/:id", "routes/protocol_detail.jsx"),
    route("/ledger", "routes/ledger.jsx"),
    route("/plans", "routes/plans.jsx"),
    route("/plans/new", "routes/create_plan.jsx"),
    route("/plans/:id", "routes/plan_detail.jsx"),
    route("/audit-log", "routes/audit_log.jsx"),
    route("/reports", "routes/report.jsx"),
] satisfies RouteConfig;
