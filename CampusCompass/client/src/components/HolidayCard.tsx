import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Pencil, Trash2 } from "lucide-react";
import { format } from "date-fns";

type HolidayCardProps = {
  id: string;
  title: string;
  date: Date;
  description: string;
  state: string;
  userRole?: "student" | "faculty" | "admin";
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
};

export function HolidayCard({
  id,
  title,
  date,
  description,
  state,
  userRole = "student",
  onEdit,
  onDelete,
}: HolidayCardProps) {
  return (
    <Card className="hover-elevate" data-testid={`holiday-card-${id}`}>
      <CardContent className="p-4">
        <div className="flex gap-4">
          <div className="flex flex-col items-center justify-center bg-primary text-primary-foreground rounded-lg p-3 min-w-[70px]">
            <Calendar className="h-5 w-5 mb-1" />
            <div className="text-2xl font-bold leading-none">
              {format(date, "dd")}
            </div>
            <div className="text-xs uppercase mt-1">{format(date, "MMM")}</div>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-2">
              <h3
                className="font-heading font-semibold text-base truncate"
                data-testid={`text-holiday-title-${id}`}
              >
                {title}
              </h3>
              <Badge variant="outline" data-testid={`badge-state-${id}`}>
                {state}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
              {description}
            </p>
            {userRole === "admin" && (
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => onEdit?.(id)}
                  data-testid={`button-edit-holiday-${id}`}
                >
                  <Pencil className="h-4 w-4 mr-1" />
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => onDelete?.(id)}
                  data-testid={`button-delete-holiday-${id}`}
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Delete
                </Button>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
