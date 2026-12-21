import { PACKAGE_COUNT, REPOSITORIES, REPOSITORY_GROUPS, WORKSPACE_COUNT } from "./data"
import { Annotation, DiagramFrame, Node, Zone } from "./primitives"

export function RepositoryMapDiagram() {
    return (
        <DiagramFrame
            title="ecosystem repositories"
            kind="map"
            description="Thirteen independent Cargo workspaces and git repositories, grouped by responsibility. The facade repository is the public entry point."
            caption="Each repository is its own Cargo workspace and git repository; local development resolves siblings through patch tables."
        >
            <div className="grid gap-3 @lg:grid-cols-2">
                {REPOSITORY_GROUPS.map((group) => (
                    <Zone key={group.id} label={group.label} meta={group.note}>
                        <ul className="grid gap-1.5 @sm:grid-cols-2">
                            {REPOSITORIES.filter((repository) => repository.group === group.id).map(
                                (repository) => (
                                    <li key={repository.name}>
                                        <Node
                                            tone={repository.focal ? "focal" : "default"}
                                            className="h-full px-2 py-2 text-left"
                                        >
                                            <span className="flex items-baseline justify-between gap-2 font-mono text-xs">
                                                <span>{repository.name}</span>
                                                <span className="text-[10px] text-muted-foreground">
                                                    <span className="sr-only">crates: </span>
                                                    {repository.crates.length > 0
                                                        ? String(repository.crates.length).padStart(
                                                              2,
                                                              "0",
                                                          )
                                                        : "–"}
                                                </span>
                                            </span>
                                            <span className="mt-0.5 block text-[10px] text-muted-foreground">
                                                {repository.role}
                                            </span>
                                        </Node>
                                    </li>
                                ),
                            )}
                        </ul>
                    </Zone>
                ))}
            </div>

            <p className="mt-4 font-mono text-[10px] text-muted-foreground">
                cargo metadata · {WORKSPACE_COUNT} workspaces · {PACKAGE_COUNT} packages
            </p>

            <Annotation>
                The facade stays thin. Capability crates own their contracts and adapters; the host
                owns composition.
            </Annotation>
        </DiagramFrame>
    )
}
