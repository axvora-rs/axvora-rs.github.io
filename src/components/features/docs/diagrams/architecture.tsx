import {
    CAPABILITY_GROUPS,
    COMPOSITION_TRACKS,
    FACADE_DEPENDENCIES,
    FACADE_FEATURES,
    FRAMEWORK_CHAIN,
    HOST_DEPENDENCIES,
    IMPLEMENTATION_CHAIN,
    PACKAGE_COUNT,
    PROVIDER_FOOTNOTE,
    PROVIDER_MAP,
    WORKSPACE_COUNT,
} from "./data"
import {
    Annotation,
    Chip,
    Connector,
    DiagramFrame,
    InlineConnector,
    MergeRail,
    Node,
    Zone,
} from "./primitives"

export function ArchitectureDiagram() {
    return (
        <DiagramFrame
            title="application architecture"
            kind="composition"
            description="Application services register on the Axvora host. The host composes the facade and is validated against infrastructure-independent core contracts. Capability crates implement those contracts and bind optional providers."
            caption="Conceptual. A capability or provider shown here may still be under development."
            legend={[
                { label: "composition root", swatch: "focal" },
                { label: "optional", swatch: "dashed" },
            ]}
        >
            <div className="mx-auto flex max-w-xl flex-col">
                <Zone label="your application" meta="services" tone="muted">
                    <div className="grid grid-cols-3 gap-2">
                        <Chip>orders</Chip>
                        <Chip>users</Chip>
                        <Chip>billing</Chip>
                    </div>
                </Zone>

                <Connector label="register on" />

                <Node meta="feature-gated re-exports">axvora facade</Node>

                <Connector label="composes" />

                <Node tone="focal" meta="configuration · graph · http · lifecycle · health">
                    application host
                </Node>

                <Connector label="validated against" />

                <Node tone="solid" meta="descriptors · lifecycle contracts">
                    axvora-core
                </Node>

                <Connector label="implemented by" />

                <Zone label="capability crates" meta="feature-gated" tone="muted">
                    <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                        {CAPABILITY_GROUPS.map((group) => (
                            <Chip key={group.id} className="justify-center">
                                {group.label.toLowerCase()}
                            </Chip>
                        ))}
                    </div>
                </Zone>

                <Connector label="backed by" tone="dashed" />

                <Node tone="dashed" meta="database · broker · storage · identity · ai · crypto">
                    providers (optional)
                </Node>
            </div>
        </DiagramFrame>
    )
}

export function CapabilityLayersDiagram() {
    return (
        <DiagramFrame
            title="capability composition"
            kind="layers"
            description="Each facade feature enables a contract crate. A provider feature adds an adapter on top of that contract without changing it."
            caption={`A feature enables a contract; a provider feature enables an adapter. The facade declares ${FACADE_FEATURES.size} features today.`}
        >
            <div className="flex flex-col gap-4">
                <div className="hidden grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] items-center gap-2 @2xl:grid">
                    <span className="mono-label text-muted-foreground">facade feature</span>
                    <span />
                    <span className="mono-label text-muted-foreground">contract</span>
                    <span />
                    <span className="mono-label text-muted-foreground">provider feature</span>
                    <span />
                    <span className="mono-label text-muted-foreground">adapter</span>
                </div>

                {COMPOSITION_TRACKS.map((track) => (
                    <div
                        key={track.id}
                        className="flex flex-col @2xl:grid @2xl:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] @2xl:items-center @2xl:gap-2"
                    >
                        <Node
                            tone={track.focal ? "focal" : "default"}
                            meta={track.label}
                            className="text-left @2xl:text-center"
                        >
                            {track.feature}
                        </Node>
                        <Connector label="enables" className="@2xl:hidden" />
                        <InlineConnector className="hidden @2xl:flex" />
                        <Node className="text-left @2xl:text-center">
                            {track.contracts.join(" · ")}
                        </Node>
                        <Connector label="plus" className="@2xl:hidden" />
                        <InlineConnector className="hidden @2xl:flex" />
                        <Node tone="dashed" className="text-left @2xl:text-center">
                            {track.providerFeatures.join(" · ")}
                        </Node>
                        <Connector label="binds" className="@2xl:hidden" />
                        <InlineConnector className="hidden @2xl:flex" />
                        <Node tone="muted" className="text-left @2xl:text-center">
                            {track.adapter}
                        </Node>
                    </div>
                ))}
            </div>

            <Annotation>
                Flags select behaviour, never access. Authentication and authorization decide
                whether a caller may act.
            </Annotation>
        </DiagramFrame>
    )
}

/**
 * Crate dependency direction: composition and implementation chains converge
 * on the infrastructure-independent core.
 */
export function CrateDependencyDiagram() {
    return (
        <DiagramFrame
            title="crate dependency direction"
            kind="dependencies"
            description="The facade depends on the host. The host and the capability crates depend on core contracts. Provider features are optional adapters selected by capability crates."
            caption={`${PACKAGE_COUNT} packages across ${WORKSPACE_COUNT} Cargo workspaces. The facade has ${FACADE_DEPENDENCIES.length} internal dependencies; the host has ${HOST_DEPENDENCIES.length}. Dependencies point toward stable contracts.`}
        >
            <div className="mx-auto max-w-2xl">
                <div className="grid gap-6 @xl:grid-cols-2 @xl:gap-4">
                    <div>
                        <p className="mono-label mb-2 text-muted-foreground">composition</p>
                        {FRAMEWORK_CHAIN.map((layer, index) => (
                            <div key={layer.name}>
                                <Node tone={layer.focal ? "focal" : "default"} meta={layer.meta}>
                                    {layer.name}
                                </Node>
                                {index < FRAMEWORK_CHAIN.length - 1 ? (
                                    <Connector label="depends on" />
                                ) : null}
                            </div>
                        ))}
                    </div>

                    <div>
                        <p className="mono-label mb-2 text-muted-foreground">implementation</p>
                        {IMPLEMENTATION_CHAIN.map((layer, index) => (
                            <div key={layer.name}>
                                <Node tone={layer.focal ? "focal" : "default"} meta={layer.meta}>
                                    {layer.name}
                                </Node>
                                {index < IMPLEMENTATION_CHAIN.length - 1 ? (
                                    <Connector label="selects" tone="dashed" />
                                ) : null}
                            </div>
                        ))}
                    </div>
                </div>

                <Connector label="both depend on contracts" className="@xl:hidden" />
                <div className="hidden @xl:block">
                    <MergeRail label="both depend on contracts" />
                </div>

                <Node tone="solid" meta="descriptors · lifecycle · no infrastructure dependency">
                    axvora-core
                </Node>
            </div>
        </DiagramFrame>
    )
}

export function ProviderMapDiagram() {
    return (
        <DiagramFrame
            title="provider relationships"
            kind="providers"
            description="Each capability maps to one or more replaceable provider implementations, each enabled by a facade feature where one exists."
            caption="Providers are replaceable implementations of a capability. The list records what the documentation verifies today."
        >
            <div className="flex flex-col divide-y divide-dashed divide-border border-y border-dashed">
                {PROVIDER_MAP.map((row) => (
                    <div
                        key={row.capability}
                        className="grid gap-2 py-2.5 @lg:grid-cols-[7rem_1fr] @lg:items-start @lg:gap-3"
                    >
                        <span className="font-mono text-[11px] text-muted-foreground">
                            {row.capability}
                        </span>
                        <ul className="flex flex-wrap gap-1.5">
                            {row.providers.map((provider) => (
                                <li key={provider.label}>
                                    <Chip>{provider.label}</Chip>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>
            <Annotation>{PROVIDER_FOOTNOTE}</Annotation>
        </DiagramFrame>
    )
}
