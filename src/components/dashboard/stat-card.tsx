import { Card } from "@/components/ui/card";

export function StatCard({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <Card className="p-space-md">
      <p className="font-body-sm text-body-sm text-on-surface-variant">{label}</p>
      <p className="mt-1 font-headline-lg text-headline-lg text-primary">{value}</p>
      {hint && <p className="mt-1 font-body-sm text-body-sm text-on-surface-variant">{hint}</p>}
    </Card>
  );
}
