import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import type { Host } from "@/types"

export function HostCard({ host }: { host: Host }) {
  return (
    <div className="flex items-center gap-5">
      <Avatar className="size-16">
        {host.photo && <AvatarImage src={host.photo} alt={host.name} />}
        <AvatarFallback className="text-[22px]">{host.name.slice(0, 1)}</AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-perfectly-nineties-regular text-[clamp(24px,2.2vw,32px)] leading-tight text-foreground">Hosted by {host.name}</p>
          {host.badge && <Badge variant="outline">{host.badge}</Badge>}
        </div>
        {host.otherListingsCount > 0 && (
          <p className="text-sm text-muted-foreground">
            {`${host.otherListingsCount} other ${host.otherListingsCount === 1 ? "listing" : "listings"} on Kiphaus`}
          </p>
        )}
      </div>
    </div>
  )
}
