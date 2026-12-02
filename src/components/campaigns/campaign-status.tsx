import { CalendarClock, CircleCheck, CirclePlay } from "lucide-react";
import { Chip } from "@/components/ui/status";
import type { CampaignStatus } from "@/lib/domain/campaigns";

const STATUS = {
  agendada: { label: "Agendada", tone: "neutral", icon: CalendarClock },
  ativa: { label: "No ar", tone: "good", icon: CirclePlay },
  encerrada: { label: "Encerrada", tone: "neutral", icon: CircleCheck },
} as const;

export function CampaignStatusChip({ status }: { status: CampaignStatus }) {
  const s = STATUS[status];
  return (
    <Chip tone={s.tone} icon={s.icon}>
      {s.label}
    </Chip>
  );
}
