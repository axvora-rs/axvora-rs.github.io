"use client"

import { Check, Copy } from "lucide-react"
import { useState } from "react"
import { useCopy } from "@/hooks/use-copy"
import { cn } from "@/lib/utils"

const MAIN_RS = `use async_trait::async_trait;
use axvora::{
    AxvoraBuilder, HttpService, Service, ServiceDescriptor, ServiceId,
    axum::{Router, routing::get},
};

struct HelloService;

#[async_trait]
impl Service for HelloService {
    fn descriptor(&self) -> ServiceDescriptor {
        let id = ServiceId::new("hello")
            .unwrap_or_else(|error| panic!("static id is valid: {error}"));
        ServiceDescriptor::new(id, env!("CARGO_PKG_VERSION"))
    }
}

impl HttpService for HelloService {
    fn router(&self) -> Router {
        Router::new().route("/hello", get(|| async { "hello from AXVORA" }))
    }
}

#[tokio::main]
async fn main() -> Result<(), axvora::HostError> {
    AxvoraBuilder::new()
        .application_name("minimal")
        .register_http(HelloService)
        .build()?
        .run()
        .await
}`

const CARGO_TOML = `[dependencies]
axvora = "0.0.1"

# opt in to capabilities
axvora = { version = "0.0.1", features = ["sqlite", "auth-jwt", "jobs"] }`

const AXVORA_TOML = `[application]
name = "minimal"
environment = "development"

[services.orders]
databases = ["orders"]

[databases.orders]
driver = "sqlite"
url = "\${ORDERS_DB_URL}"
max_connections = 5
acquire_timeout_seconds = 10
tls_mode = "driver_default"`

const SAMPLES = [
    { id: "main", label: "src/main.rs", language: "rust", code: MAIN_RS },
    { id: "manifest", label: "Cargo.toml", language: "toml", code: CARGO_TOML },
    { id: "config", label: "axvora.toml", language: "toml", code: AXVORA_TOML },
] as const

const KEYWORDS = new Set([
    "use",
    "struct",
    "impl",
    "fn",
    "async",
    "await",
    "let",
    "return",
    "pub",
    "for",
    "in",
    "if",
    "else",
    "match",
    "self",
    "Self",
    "crate",
    "mod",
    "where",
    "trait",
    "enum",
    "const",
    "static",
    "move",
    "ref",
    "mut",
    "as",
    "dyn",
    "type",
])

const TOKEN = /(\/\/.*$)|("(?:[^"\\]|\\.)*")|(#\[[^\]]*\])|(\b[A-Za-z_][A-Za-z0-9_]*\b)/g

function highlightRust(code: string) {
    return code.split("\n").map((line, lineIndex) => {
        const parts: React.ReactNode[] = []
        let last = 0
        TOKEN.lastIndex = 0
        let match: RegExpExecArray | null = TOKEN.exec(line)

        while (match) {
            if (match.index > last) parts.push(line.slice(last, match.index))

            const [token, comment, string, attribute, word] = match
            if (comment) {
                parts.push(
                    <span key={match.index} className="text-muted-foreground/80 italic">
                        {token}
                    </span>,
                )
            } else if (string) {
                parts.push(
                    <span key={match.index} className="text-signal">
                        {token}
                    </span>,
                )
            } else if (attribute) {
                parts.push(
                    <span key={match.index} className="text-muted-foreground">
                        {token}
                    </span>,
                )
            } else if (word && KEYWORDS.has(word)) {
                parts.push(
                    <span key={match.index} className="font-medium text-foreground">
                        {token}
                    </span>,
                )
            } else {
                parts.push(token)
            }

            last = match.index + token.length
            match = TOKEN.exec(line)
        }

        if (last < line.length) parts.push(line.slice(last))

        return (
            <span key={lineIndex} className="block min-h-[1.45em] whitespace-pre">
                {parts.length ? parts : "\u00A0"}
            </span>
        )
    })
}

function highlightToml(code: string) {
    return code.split("\n").map((line, index) => {
        if (line.trimStart().startsWith("#")) {
            return (
                <span key={index} className="block whitespace-pre text-muted-foreground/80 italic">
                    {line}
                </span>
            )
        }

        if (line.trimStart().startsWith("[")) {
            return (
                <span key={index} className="block whitespace-pre text-muted-foreground">
                    {line}
                </span>
            )
        }

        const quote = line.indexOf('"')
        return (
            <span key={index} className="block whitespace-pre">
                {quote === -1 ? (
                    line
                ) : (
                    <>
                        <span className="text-muted-foreground">{line.slice(0, quote)}</span>
                        <span className="text-signal">{line.slice(quote)}</span>
                    </>
                )}
            </span>
        )
    })
}

export default function CodeSample() {
    const [active, setActive] = useState<(typeof SAMPLES)[number]["id"]>("main")
    const sample = SAMPLES.find((item) => item.id === active) ?? SAMPLES[0]
    const { copied, copy } = useCopy({ resetAfterMs: 1800 })

    return (
        <div className="min-w-0 max-w-full overflow-hidden border border-background/15 bg-foreground text-background shadow-[0_30px_100px_-40px_rgba(0,0,0,0.75)] dark:border-border dark:bg-card dark:text-card-foreground">
            <div className="flex items-stretch border-b border-background/10 bg-background/[0.02] dark:border-foreground/10">
                <div className="flex items-center gap-1.5 px-4">
                    <span
                        aria-hidden="true"
                        className="size-2 rounded-full bg-background/20 dark:bg-foreground/20"
                    />
                    <span
                        aria-hidden="true"
                        className="size-2 rounded-full bg-background/20 dark:bg-foreground/20"
                    />
                    <span aria-hidden="true" className="size-2 rounded-full bg-signal/80" />
                </div>
                <div role="tablist" aria-label="Code example" className="flex min-w-0 flex-1">
                    {SAMPLES.map((item) => (
                        <button
                            key={item.id}
                            type="button"
                            role="tab"
                            aria-selected={active === item.id}
                            aria-controls="code-sample-panel"
                            onClick={() => setActive(item.id)}
                            className={cn(
                                "cursor-pointer border-r border-background/10 px-3 py-3 font-mono text-[11px] transition-colors dark:border-foreground/10",
                                active === item.id
                                    ? "bg-background/[0.08] text-background dark:bg-foreground/[0.06] dark:text-card-foreground"
                                    : "text-background/50 hover:text-background/85 dark:text-foreground/50 dark:hover:text-foreground/85",
                            )}
                        >
                            {item.label}
                        </button>
                    ))}
                </div>

                <button
                    type="button"
                    onClick={() => copy(sample.code)}
                    aria-label={`Copy ${sample.label}`}
                    className="flex w-11 cursor-pointer items-center justify-center border-l border-background/10 text-background/50 transition-colors hover:bg-background/[0.04] hover:text-background dark:border-foreground/10 dark:text-foreground/50 dark:hover:bg-foreground/[0.04] dark:hover:text-foreground"
                >
                    {copied ? (
                        <Check aria-hidden="true" className="size-3.5 text-signal" />
                    ) : (
                        <Copy aria-hidden="true" className="size-3.5" />
                    )}
                </button>
            </div>

            <div className="flex items-center justify-between border-b border-background/8 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-background/45 dark:border-foreground/8 dark:text-foreground/45">
                <span>composition root</span>
                <span className="normal-case tracking-normal">real API shape</span>
            </div>

            <div
                id="code-sample-panel"
                role="tabpanel"
                className="max-h-[30rem] min-w-0 max-w-full overflow-auto px-4 py-4 font-mono text-[11px] leading-relaxed sm:px-5 sm:text-[12px]"
            >
                <code>
                    {sample.language === "rust"
                        ? highlightRust(sample.code)
                        : highlightToml(sample.code)}
                </code>
            </div>

            <div className="flex items-center justify-between border-t border-background/10 px-4 py-2.5 font-mono text-[10px] text-background/50 dark:border-foreground/10 dark:text-foreground/50">
                <span>{sample.language}</span>
                <span className="flex items-center gap-2">
                    <span aria-hidden="true" className="size-1 bg-signal" />
                    integration / example-minimal
                </span>
            </div>
        </div>
    )
}
