export default function StatusBadge({
  status,
}) {
  const statusStyles = {
    PENDING: "badge badge-pending",
    CONFIRMED: "badge badge-confirmed",
    CANCELLED: "badge badge-cancelled",
    COMPLETED: "badge badge-completed",
  };

  const badgeStyle =
    statusStyles[status] ||
    "badge bg-surface-muted text-body";

  return (
    <span className={badgeStyle}>
      {status}
    </span>
  );
}