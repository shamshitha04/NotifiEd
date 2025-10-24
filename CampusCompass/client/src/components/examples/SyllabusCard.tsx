import { SyllabusCard } from "../SyllabusCard";

export default function SyllabusCardExample() {
  return (
    <div className="p-4">
      <SyllabusCard
        id="1"
        subject="Data Structures using 'C'"
        department="Computer Science Engineering"
        faculty="Dr. Amit Kumar"
        updatedAt={new Date(2025, 0, 10)}
        semester="Sem 3"
        userRole="student"
        onView={(id) => console.log("View:", id)}
        onDownload={(id) => console.log("Download:", id)}
      />
    </div>
  );
}
