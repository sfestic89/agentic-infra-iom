import { motion } from "framer-motion";

export default function DashboardCard({ widget, index, onOpen }) {
  const Icon = widget.icon;

  function handleOpen() {
    if (!widget.enabled) return;
    onOpen(widget.targetPage);
  }

  return (
    <motion.div
      className={`card ${widget.accent}`}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08 }}
    >
      <div className="cardHeader">
        <div className="iconWrap">
          <Icon size={22} />
        </div>
        <span>{widget.status}</span>
      </div>

      <h3>{widget.title}</h3>
      <div className="metric">{widget.value}</div>

      <button
        className="secondaryBtn"
        onClick={handleOpen}
        disabled={!widget.enabled}
      >
        {widget.buttonText}
      </button>
    </motion.div>
  );
}