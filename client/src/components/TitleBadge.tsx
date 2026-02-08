import { Badge } from "@/components/ui/badge";

interface TitleBadgeProps {
  titleName: string;
  rarity: "common" | "uncommon" | "rare" | "epic" | "legendary";
  description?: string;
}

const rarityColors: Record<string, string> = {
  common: "bg-gray-500 text-white",
  uncommon: "bg-green-500 text-white",
  rare: "bg-blue-500 text-white",
  epic: "bg-purple-500 text-white",
  legendary: "bg-yellow-500 text-black",
};

export default function TitleBadge({
  titleName,
  rarity,
  description,
}: TitleBadgeProps) {
  return (
    <div className="flex items-center gap-2">
      <Badge className={`${rarityColors[rarity]} cursor-help`} title={description}>
        ★ {titleName}
      </Badge>
    </div>
  );
}
