import ThemeToggle from "@/components/common/ThemeToggle"
import Button from "@/components/ui/Button"
import { GitHubIcon } from "@/components/ui/GitHubIcon"
import { REPO_URL } from "@/lib/constants"
import { cn } from "@/lib/utils"

const LINKS = [{ label: "Star on GitHub", href: REPO_URL }]

type DocFooterProps = {
    className?: string
}
export default function DocFooter({ className }: DocFooterProps) {
    return (
        <div
            className={cn(
                "text-base w-full flex h-full max-sm:pb-5 sm:items-center flex-1 items-end justify-between",
                className,
            )}
        >
            <nav className="flex items-start gap-x-4 sm:items-center sm:flex-row flex-col">
                {LINKS.map(({ label, href }) => (
                    <a
                        key={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex underline hover:no-underline items-center gap-x-1"
                        href={href}
                    >
                        {label}
                    </a>
                ))}
            </nav>

            <div className="flex items-center gap-x-1">
                <ThemeToggle key="theme" side="top" />

                <Button variant="ghost" size="icon" asChild>
                    <a
                        aria-label="GitHub repository"
                        target="_blank"
                        rel="noopener noreferrer"
                        href={REPO_URL}
                    >
                        <GitHubIcon aria-hidden="true" role="presentation" className="size-4" />
                    </a>
                </Button>
            </div>
        </div>
    )
}
