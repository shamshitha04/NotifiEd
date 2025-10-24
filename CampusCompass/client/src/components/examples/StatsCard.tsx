import { StatsCard } from "../StatsCard";
import { BookOpen } from "lucide-react";

export default function StatsCardExample() {
  return (
    <div className="p-4">
      <StatsCard
        title="Total Syllabi"
        value={12}
        icon={BookOpen}
        iconColor="text-primary"
      />
    </div>
  );
}
