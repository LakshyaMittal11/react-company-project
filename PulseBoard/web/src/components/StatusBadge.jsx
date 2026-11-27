function StatusBadge({ status }) {

  const value = status || "unknown";

  return (
    <span className={`status-badge status-${value}`}>

      <span className="status-dot"></span>

      {value.replaceAll("_", " ")}

    </span>
  );
}

export default StatusBadge;