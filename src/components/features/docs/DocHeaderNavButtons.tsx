import AnimatedArrow from "@/components/ui/AnimatedArrow"
import Button from "@/components/ui/Button"
import Tooltip from "@/components/ui/Tooltip"
import { Link } from "@/i18n/navigation"
import type { DocNavigation } from "@/types/docs"

export default function DocHeaderNavButtons({ navigation }: { navigation: DocNavigation }) {
    return (
        <>
            {navigation.prev !== null && (
                <Tooltip side="top" title={navigation.prev.title}>
                    <Button
                        aria-label={navigation.prev.title}
                        variant="outline"
                        size="icon"
                        asChild
                    >
                        <Link href={navigation.prev.url}>
                            <AnimatedArrow className="size-3.5" direction="left" />
                        </Link>
                    </Button>
                </Tooltip>
            )}

            {navigation.next !== null && (
                <Tooltip side="top" title={navigation.next.title}>
                    <Button
                        aria-label={navigation.next.title}
                        variant="outline"
                        size="icon"
                        asChild
                    >
                        <Link href={navigation.next.url}>
                            <AnimatedArrow className="size-3.5" direction="right" />
                        </Link>
                    </Button>
                </Tooltip>
            )}
        </>
    )
}
