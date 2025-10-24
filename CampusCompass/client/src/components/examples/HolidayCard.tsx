import { HolidayCard } from "../HolidayCard";

export default function HolidayCardExample() {
  return (
    <div className="p-4">
      <HolidayCard
        id="1"
        title="Republic Day"
        date={new Date(2025, 0, 26)}
        description="National holiday celebrating India's Republic"
        state="All India"
        userRole="admin"
        onEdit={(id) => console.log("Edit:", id)}
        onDelete={(id) => console.log("Delete:", id)}
      />
    </div>
  );
}
