"use client"

import { ChevronRight, File, Folder, FolderOpen } from "lucide-react"
import { useRef, useState } from "react"
import type { CSSProperties, KeyboardEvent, ReactNode } from "react"
import styles from "./tree-view.module.css"

export interface TreeNode {
    id: string
    label: string
    children?: TreeNode[]
    icon?: ReactNode
}

export interface TreeViewProps {
    nodes: TreeNode[]
    defaultExpandedIds?: string[]
    expandedIds?: string[]
    onExpandedChange?: (expandedIds: string[]) => void
    onSelect?: (node: TreeNode) => void
    "aria-label"?: string
}

type VisibleNode = {
    node: TreeNode
    depth: number
    parentId?: string
    position: number
    setSize: number
}

function flatten(
    nodes: TreeNode[],
    expanded: ReadonlySet<string>,
    depth = 1,
    parentId?: string,
): VisibleNode[] {
    return nodes.flatMap((node, index) => [
        {
            node,
            depth,
            position: index + 1,
            setSize: nodes.length,
            ...(parentId === undefined ? {} : { parentId }),
        },
        ...(node.children && expanded.has(node.id)
            ? flatten(node.children, expanded, depth + 1, node.id)
            : []),
    ])
}

function fileTone(label: string, classNames: Record<string, string>) {
    const name = label.toLowerCase()
    if (name.endsWith(".tsx") || name.endsWith(".ts")) return classNames.typescript
    if (name.endsWith(".css")) return classNames.stylesheet
    if (name.endsWith(".md")) return classNames.markdown
    if (name.endsWith(".json")) return classNames.json
    return ""
}

/**
 * Accessible file tree with plain CSS transitions. Rows keep a fixed height, so
 * expanding a folder is a simple mount/unmount with a short fade instead of a
 * layout animation.
 */
export function TreeView({
    nodes,
    defaultExpandedIds = [],
    expandedIds,
    onExpandedChange,
    onSelect,
    "aria-label": ariaLabel = "File tree",
}: TreeViewProps) {
    const [internalExpanded, setInternalExpanded] = useState(() => new Set(defaultExpandedIds))
    const [focusedId, setFocusedId] = useState<string | null>(nodes[0]?.id ?? null)
    const [selectedId, setSelectedId] = useState<string | null>(null)
    const refs = useRef(new Map<string, HTMLButtonElement>())
    const expanded = expandedIds ? new Set(expandedIds) : internalExpanded
    const visible = flatten(nodes, expanded)
    const focusableId = visible.some(({ node }) => node.id === focusedId)
        ? focusedId
        : (visible[0]?.node.id ?? null)

    function setExpanded(next: Set<string>) {
        if (!expandedIds) setInternalExpanded(next)
        onExpandedChange?.([...next])
    }

    function toggle(node: TreeNode) {
        if (!node.children?.length) return
        const next = new Set(expanded)
        if (next.has(node.id)) next.delete(node.id)
        else next.add(node.id)
        setExpanded(next)
    }

    function focus(id: string) {
        setFocusedId(id)
        const row = refs.current.get(id)
        if (row) row.focus()
        else requestAnimationFrame(() => refs.current.get(id)?.focus())
    }

    function select(node: TreeNode) {
        setSelectedId(node.id)
        onSelect?.(node)
    }

    function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, item: VisibleNode, index: number) {
        const { node } = item
        if (event.key === "ArrowDown") {
            event.preventDefault()
            const target = visible[Math.min(index + 1, visible.length - 1)]
            if (target) focus(target.node.id)
            return
        }
        if (event.key === "ArrowUp") {
            event.preventDefault()
            const target = visible[Math.max(index - 1, 0)]
            if (target) focus(target.node.id)
            return
        }
        if (event.key === "Home") {
            event.preventDefault()
            const first = visible[0]
            if (first) focus(first.node.id)
            return
        }
        if (event.key === "End") {
            event.preventDefault()
            const last = visible[visible.length - 1]
            if (last) focus(last.node.id)
            return
        }
        if (event.key === "ArrowRight" && node.children?.length) {
            event.preventDefault()
            if (!expanded.has(node.id)) toggle(node)
            else {
                const nextRow = visible[index + 1]
                if (nextRow?.parentId === node.id) focus(nextRow.node.id)
            }
            return
        }
        if (event.key === "ArrowLeft") {
            event.preventDefault()
            if (node.children?.length && expanded.has(node.id)) toggle(node)
            else if (item.parentId) focus(item.parentId)
            return
        }
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault()
            select(node)
            if (node.children?.length) toggle(node)
        }
    }

    return (
        <div className={styles.tree} role="tree" aria-label={ariaLabel} aria-multiselectable="false">
            {visible.map((item, index) => {
                const hasChildren = Boolean(item.node.children?.length)
                const isExpanded = hasChildren && expanded.has(item.node.id)
                const isSelected = selectedId === item.node.id

                return (
                    <div key={item.node.id} className={styles.row}>
                        <button
                            ref={(element) => {
                                if (element) refs.current.set(item.node.id, element)
                                else refs.current.delete(item.node.id)
                            }}
                            type="button"
                            className={styles.item}
                            role="treeitem"
                            aria-level={item.depth}
                            aria-posinset={item.position}
                            aria-setsize={item.setSize}
                            aria-expanded={hasChildren ? isExpanded : undefined}
                            aria-selected={isSelected}
                            tabIndex={focusableId === item.node.id ? 0 : -1}
                            style={{ "--tree-depth": item.depth } as CSSProperties}
                            onFocus={() => setFocusedId(item.node.id)}
                            onKeyDown={(event) => onKeyDown(event, item, index)}
                            onClick={() => {
                                setFocusedId(item.node.id)
                                select(item.node)
                                if (hasChildren) toggle(item.node)
                            }}
                        >
                            {isSelected && <span aria-hidden="true" className={styles.selection} />}
                            {item.depth > 1 && <span aria-hidden="true" className={styles.branch} />}
                            <span
                                className={styles.disclosure}
                                data-expanded={isExpanded}
                                aria-hidden="true"
                            >
                                {hasChildren ? <ChevronRight size={14} strokeWidth={1.9} /> : null}
                            </span>
                            <span
                                className={[
                                    styles.icon,
                                    hasChildren ? styles.folder : fileTone(item.node.label, styles),
                                ].join(" ")}
                                aria-hidden="true"
                            >
                                {item.node.icon ??
                                    (hasChildren ? (
                                        isExpanded ? (
                                            <FolderOpen size={16} strokeWidth={1.7} />
                                        ) : (
                                            <Folder size={16} strokeWidth={1.7} />
                                        )
                                    ) : (
                                        <File size={16} strokeWidth={1.7} />
                                    ))}
                            </span>
                            <span className={styles.label}>{item.node.label}</span>
                        </button>
                    </div>
                )
            })}
        </div>
    )
}
