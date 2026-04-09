type BookingCardProps = {
  title: string;
  subtitle: string;
  lines: string[];
  status: "CONFIRMED" | "CANCELLED";
  onCancel?: () => void;
  cancelLabel?: string;
};

export default function BookingCard({ title, subtitle, lines, status, onCancel, cancelLabel = "Cancel Booking" }: BookingCardProps) {
  return (
    <div className={`border border-gray-200 p-4 rounded-md space-y-2 ${status === "CANCELLED" ? "opacity-60" : ""}`}>
      <h3 className="font-bold">{title}</h3>
      <p className="text-gray-500">{subtitle}</p>
      {lines.map((line) => (
        <p key={line}>{line}</p>
      ))}
      <p>Status: {status === "CONFIRMED" ? "Confirmed" : "Cancelled"}</p>
      {status === "CONFIRMED" && onCancel && (
        <button type="button" onClick={onCancel} className="bg-white border border-black text-black hover:bg-gray-100 px-3 py-2 rounded-md">
          {cancelLabel}
        </button>
      )}
    </div>
  );
}
