import { FileText, Image as ImageIcon, RefreshCw, Trophy } from "lucide-react";

export function AIQStats({
  accuracy,
  visualAccuracy,
  textAccuracy,
  correctCount,
  totalQuestions,
}: {
  accuracy: number;
  visualAccuracy: number;
  textAccuracy: number;
  correctCount: number;
  totalQuestions: number;
}) {
  const items = [
    {
      label: "Round",
      value: `${accuracy}%`,
      icon: RefreshCw,
      iconColor: "text-[#38BDF8]",
    },
    {
      label: "Visual",
      value: `${visualAccuracy}%`,
      icon: ImageIcon,
      iconColor: "text-[#A855F7]",
    },
    {
      label: "Text",
      value: `${textAccuracy}%`,
      icon: FileText,
      iconColor: "text-[#C5F36B]",
    },
    {
      label: "Score",
      value: `${correctCount}/${totalQuestions}`,
      icon: Trophy,
      iconColor: "text-[#FACC15]",
    },
  ];

  return (
    <div className="relative z-10 mt-6 grid grid-cols-4 gap-2 sm:gap-2.5">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.label}
            className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#0C1327]/90 px-1.5 py-3 sm:px-2 sm:py-3.5 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
          >
            <Icon className={`h-4 w-4 sm:h-[18px] sm:w-[18px] ${item.iconColor}`} />
            <span className="mt-1.5 text-[10px] sm:text-[11px] font-medium text-slate-400">
              {item.label}
            </span>
            <span className="mt-0.5 text-sm sm:text-[17px] font-extrabold leading-tight text-white tabular-nums-strict">
              {item.value}
            </span>
          </div>
        );
      })}
    </div>
  );
}
