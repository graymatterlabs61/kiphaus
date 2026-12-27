import { HostShell } from "@/components/features/host/host-shell"
import { ConversationList } from "@/components/features/chat/conversation-list"

export default function HostMessagesPage() {
  return (
    <HostShell>
      <h1 className="font-perfectly-nineties-regular text-[clamp(36px,4.3vw,64px)] leading-[1.04] tracking-[-0.02em]">Messages</h1>
      <div className="surface mt-8 overflow-hidden rounded-[18px]">
        <ConversationList basePath="/host/messages" />
      </div>
    </HostShell>
  )
}
