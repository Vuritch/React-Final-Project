export default function StatusBadge({ status }) {
  const styles = {
    Scheduled: "bg-primary/10 text-primary border-primary/20",
    Completed: "bg-success/10 text-success border-success/20",
    Cancelled: "bg-destructive/10 text-destructive border-destructive/20",
    Pending: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
    Active: "bg-success/10 text-success border-success/20",
  }

  return (
    <span
      className={`
        inline-flex items-center gap-1.5 px-2.5 py-1 
        rounded-full text-xs font-semibold border
        ${styles[status] || styles.Scheduled}
      `}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          status === "Completed" || status === "Active"
            ? "bg-success"
            : status === "Cancelled"
              ? "bg-destructive"
              : status === "Pending"
                ? "bg-yellow-500 animate-pulse-soft"
                : "bg-primary animate-pulse-soft"
        }`}
      />
      {status}
    </span>
  )
}
