"use client"

import { Box, FileCode2, FolderGit2, Layers3, Network, Sparkles } from "lucide-react"
import { useState } from "react"
import { type TreeNode, TreeView } from "@/components/arc/tree-view/tree-view"

const REPOSITORIES: Record<string, { role: string; note: string }> = {
    axvora: {
        role: "facade + CLI",
        note: "Thin composition layer; capability implementations live in the workspaces.",
    },
    foundation: { role: "core contracts", note: "Shared domain contracts and error vocabulary." },
    runtime: { role: "host + comms", note: "Application host, lifecycle and typed service calls." },
    data: {
        role: "database + query",
        note: "Named connections, transactions and typed query compilation.",
    },
    identity: {
        role: "auth + tenancy",
        note: "Authentication, authorization and tenant-scoped context.",
    },
    messaging: { role: "messaging + jobs", note: "Outbox/inbox and durable worker queues." },
    storage: {
        role: "storage + integration",
        note: "Streaming storage, documents and bounded transfer.",
    },
    enterprise: {
        role: "audit … i18n",
        note: "Audit, workflow, flags, notifications and locale support.",
    },
    ai: { role: "providers + agents", note: "Model providers, tools, MCP transports and agents." },
    crypto: { role: "crypto policy", note: "Cryptographic policy and key handling contracts." },
    harness: { role: "agent harness", note: "Agent harness for development workflows." },
    studio: { role: "desktop studio", note: "Desktop studio; no GUI build is published yet." },
    integration: {
        role: "examples + verification",
        note: "Example applications and ecosystem verification tooling.",
    },
}

const NODES: TreeNode[] = [
    {
        id: "workspace",
        label: "axvora-rs",
        icon: <FolderGit2 className="size-4" aria-hidden="true" />,
        children: [
            {
                id: "facade",
                label: "surface",
                icon: <Layers3 className="size-4" aria-hidden="true" />,
                children: [
                    {
                        id: "axvora",
                        label: "axvora",
                        icon: <Box className="size-4" aria-hidden="true" />,
                    },
                ],
            },
            {
                id: "foundations",
                label: "foundations",
                icon: <Network className="size-4" aria-hidden="true" />,
                children: [
                    { id: "foundation", label: "foundation" },
                    { id: "runtime", label: "runtime" },
                    { id: "crypto", label: "crypto" },
                    { id: "harness", label: "harness" },
                ],
            },
            {
                id: "capabilities",
                label: "capabilities",
                icon: <Sparkles className="size-4" aria-hidden="true" />,
                children: [
                    { id: "data", label: "data" },
                    { id: "identity", label: "identity" },
                    { id: "messaging", label: "messaging" },
                    { id: "storage", label: "storage" },
                    { id: "ai", label: "ai" },
                    { id: "enterprise", label: "enterprise" },
                ],
            },
            {
                id: "delivery",
                label: "delivery",
                icon: <FileCode2 className="size-4" aria-hidden="true" />,
                children: [
                    { id: "studio", label: "studio" },
                    { id: "integration", label: "integration" },
                ],
            },
        ],
    },
]

const FALLBACK_REPOSITORY = { role: "unknown", note: "Select a repository node." }

export default function RepositoryExplorer() {
    const [selectedId, setSelectedId] = useState("axvora")
    const repository = REPOSITORIES[selectedId] ?? FALLBACK_REPOSITORY

    return (
        <div className="flex min-w-0 flex-col gap-3">
            <div
                data-arc-scope=""
                className="max-h-[18rem] overflow-auto [mask-image:linear-gradient(to_bottom,#000_calc(100%-2.5rem),transparent)]"
            >
                <TreeView
                    nodes={NODES}
                    defaultExpandedIds={["workspace", "facade", "foundations", "capabilities"]}
                    onSelect={(node) => setSelectedId(node.id)}
                    aria-label="Axvora repository map"
                />
            </div>
            <div
                aria-live="polite"
                aria-atomic="true"
                className="min-h-[4.5rem] border-l-2 border-signal bg-muted/30 px-3 py-2"
            >
                <div className="flex items-baseline justify-between gap-3">
                    <p className="font-mono text-[11px] text-foreground">{selectedId}</p>
                    <p className="mono-label !text-[9px] text-signal">{repository.role}</p>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                    {repository.note}
                </p>
            </div>
        </div>
    )
}
