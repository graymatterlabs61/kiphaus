// Wraps the skeleton and the page together, so the fade plays once per visit
// instead of again when the real page replaces the skeleton.
export default function RoomLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <div className="animate-[page-in_.55s_ease_backwards]">{children}</div>
}
