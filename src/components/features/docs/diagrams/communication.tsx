import { SERVICE_CALL_BUDGETS, SERVICE_CALL_STAGES } from "./data"
import { Chip, DiagramFrame, Sequence, Zone } from "./primitives"

export function ServiceCallDiagram() {
    return (
        <DiagramFrame
            title="typed service call"
            kind="data flow"
            description="A typed call goes through the service client. A local handler is tried first, then the HTTP transport, then the target handler. Budgets bound every call and nothing retries automatically."
            caption="Local handlers take precedence. A missing local operation falls through to the configured transport."
        >
            <div className="grid gap-6 @2xl:grid-cols-[1fr_15rem]">
                <Sequence steps={SERVICE_CALL_STAGES} />

                <Zone label="budgets" meta="enforced per call" tone="muted" className="self-start">
                    <ul className="flex flex-wrap gap-1.5">
                        {SERVICE_CALL_BUDGETS.map((budget) => (
                            <li key={budget}>
                                <Chip>{budget}</Chip>
                            </li>
                        ))}
                    </ul>
                </Zone>
            </div>
        </DiagramFrame>
    )
}
