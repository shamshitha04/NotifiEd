import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Eye, Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

type SyllabusCardProps = {
  id: string;
  subject: string;
  department: string;
  faculty: string;
  updatedAt: Date;
  semester: string;
  userRole?: "student" | "faculty" | "admin";
  onView?: (id: string) => void;
  onDownload?: (id: string) => void;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
};

export function SyllabusCard({
  id,
  subject,
  department,
  faculty,
  updatedAt,
  semester,
  userRole = "student",
  onView,
  onDownload,
  onEdit,
  onDelete,
}: SyllabusCardProps) {
  return (
    <Card className="hover-elevate" data-testid={`syllabus-card-${id}`}>
      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0 pb-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-heading font-semibold text-base mb-1 truncate">
            {subject}
          </h3>
          <p className="text-sm text-muted-foreground truncate">{department}</p>
        </div>
        <Badge variant="secondary" data-testid={`badge-semester-${id}`}>
          {semester}
        </Badge>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Updated:</span>
          <span className="font-medium" data-testid={`text-updated-${id}`}>
            {format(updatedAt, "dd/MM/yyyy")}
          </span>
        </div>
        <div className="flex gap-2 pt-2">
          <Button
            size="sm"
            variant="outline"
            className="flex-1"
            onClick={() => onView?.(id)}
            data-testid={`button-view-${id}`}
          >
            <Eye className="h-4 w-4 mr-1" />
            View
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="flex-1"
            onClick={() => onDownload?.(id)}
            data-testid={`button-download-${id}`}
          >
            <Download className="h-4 w-4 mr-1" />
            Download
          </Button>
        </div>
        {(userRole === "faculty" || userRole === "admin") && (
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="secondary"
              className="flex-1"
              onClick={() => onEdit?.(id)}
              data-testid={`button-edit-${id}`}
            >
              <Pencil className="h-4 w-4 mr-1" />
              Edit
            </Button>
            {userRole === "admin" && (
              <Button
                size="sm"
                variant="destructive"
                className="flex-1"
                onClick={() => onDelete?.(id)}
                data-testid={`button-delete-${id}`}
              >
                <Trash2 className="h-4 w-4 mr-1" />
                Delete
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
