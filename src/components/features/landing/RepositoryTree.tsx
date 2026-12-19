const REPOSITORIES: { name: string; role: string; strong?: boolean }[] = [
    { name: "axvora", role: "facade + CLI", strong: true },
    { name: "foundation", role: "core contracts" },
    { name: "runtime", role: "host + comms" },
    { name: "data", role: "database + query" },
    { name: "identity", role: "auth + tenancy" },
    { name: "messaging", role: "messaging + jobs" },
    { name: "storage", role: "storage + integration" },
    { name: "enterprise", role: "audit … i18n" },
    { name: "ai", role: "providers + agents" },
    { name: "crypto", role: "crypto policy" },
    { name: "harness", role: "agent harness" },
    { name: "studio", role: "desktop studio" },
    { name: "integration", role: "examples + verification" },
]

export default function RepositoryTree() {
    return (
        <div className="font-mono text-[11px] leading-relaxed">
            <p className="text-muted-foreground">axvora-rs/</p>
            <ul className="ml-1.5 border-l pl-3">
                {REPOSITORIES.map((repository, index) => (
                    <li key={repository.name} className="flex items-baseline gap-2 py-0.5">
                        <span aria-hidden="true" className="text-muted-foreground">
                            {index === REPOSITORIES.length - 1 ? "└─" : "├─"}
                        </span>
                        <span className={repository.strong ? "text-foreground" : ""}>
                            {repository.name}/
                        </span>
                        <span className="ml-auto truncate pl-2 text-right text-[10px] text-muted-foreground">
                            {repository.role}
                        </span>
                    </li>
                ))}
            </ul>
            <p className="mt-2 text-[10px] text-muted-foreground">
                each entry is its own Cargo workspace and git repository
            </p>
        </div>
    )
}
