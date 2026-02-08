import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import TitleBadge from "./TitleBadge";
import { toast } from "sonner";

const titleMaster: Record<
  string,
  { name: string; description: string; rarity: "common" | "uncommon" | "rare" | "epic" | "legendary" }
> = {
  hero_of_destiny: {
    name: "運命の勇者",
    description: "主要なシーンに到達した",
    rarity: "rare",
  },
  creator_of_magic: {
    name: "創造の魔術師",
    description: "創造の力を使いこなした",
    rarity: "epic",
  },
  demon_king_left_arm: {
    name: "魔王の左腕",
    description: "魔王学院での地位を確立した",
    rarity: "legendary",
  },
  ancient_demon: {
    name: "古代の魔族",
    description: "古代種の力を発動させた",
    rarity: "epic",
  },
  scholar_of_magic: {
    name: "魔法の学者",
    description: "多くのシーンを探索した",
    rarity: "uncommon",
  },
  explorer: {
    name: "探検家",
    description: "様々な場所を訪れた",
    rarity: "common",
  },
  wise_one: {
    name: "賢者",
    description: "複数の選択肢を慎重に選んだ",
    rarity: "rare",
  },
  demon_slayer: {
    name: "魔族狩り",
    description: "困難な選択肢を選び続けた",
    rarity: "rare",
  },
  bond_maker: {
    name: "絆の架け橋",
    description: "多くのキャラクターと関係を築いた",
    rarity: "uncommon",
  },
  legend: {
    name: "伝説",
    description: "全ての称号を獲得した",
    rarity: "legendary",
  },
};

interface TitlePanelProps {
  onClose?: () => void;
}

export default function TitlePanel({ onClose }: TitlePanelProps) {
  const [selectedTitle, setSelectedTitle] = useState<string | null>(null);
  const getUserTitles = trpc.titles.getUserTitles.useQuery();
  const setEquippedTitle = trpc.titles.setEquippedTitle.useMutation();

  const userTitles = getUserTitles.data?.titles || [];
  const equippedTitle = userTitles.find((t) => t.equippedTitle === t.titleId);

  const handleEquipTitle = async (titleId: string) => {
    try {
      await setEquippedTitle.mutateAsync({ titleId });
      setSelectedTitle(titleId);
      toast.success("称号を装備しました");
    } catch (error) {
      toast.error("称号の装備に失敗しました");
    }
  };

  const handleRemoveTitle = async () => {
    setSelectedTitle(null);
    toast.success("称号を外しました");
  };

  return (
    <Card className="glass-panel p-6 space-y-4 max-w-2xl">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-cyan-400">称号一覧</h2>
        {onClose && (
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-200 text-2xl"
          >
            ×
          </button>
        )}
      </div>

      {/* 装備中の称号 */}
      {equippedTitle && (
        <div className="p-4 bg-purple-900/30 border border-purple-500/30 rounded-lg">
          <p className="text-sm text-purple-300 mb-2">装備中の称号</p>
          <div className="flex items-center justify-between">
            <TitleBadge
              titleName={titleMaster[equippedTitle.titleId]?.name || equippedTitle.titleId}
              rarity={titleMaster[equippedTitle.titleId]?.rarity || "common"}
              description={titleMaster[equippedTitle.titleId]?.description}
            />
            <Button
              variant="outline"
              size="sm"
              onClick={handleRemoveTitle}
              className="border-red-500/50 hover:bg-red-500/20"
            >
              外す
            </Button>
          </div>
        </div>
      )}

      {/* 獲得した称号一覧 */}
      <div>
        <p className="text-sm text-cyan-400 mb-2">獲得した称号（{userTitles.length}個）</p>
        <ScrollArea className="h-64 border border-purple-500/30 rounded-lg p-4">
          <div className="space-y-2">
            {userTitles.length === 0 ? (
              <p className="text-gray-400 text-sm">まだ称号を獲得していません</p>
            ) : (
              userTitles.map((userTitle) => {
                const titleInfo = titleMaster[userTitle.titleId];
                return (
                  <div
                    key={userTitle.id}
                    className="flex items-center justify-between p-3 bg-purple-900/20 border border-purple-500/20 rounded hover:border-purple-500/50 transition-colors"
                  >
                    <div className="flex-1">
                      <TitleBadge
                        titleName={titleInfo?.name || userTitle.titleId}
                        rarity={titleInfo?.rarity || "common"}
                        description={titleInfo?.description}
                      />
                      <p className="text-xs text-gray-400 mt-1">
                        {new Date(userTitle.acquiredAt).toLocaleDateString("ja-JP")}
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEquipTitle(userTitle.titleId)}
                      disabled={userTitle.equippedTitle === userTitle.titleId}
                      className="border-cyan-500/50 hover:bg-cyan-500/20"
                    >
                      {userTitle.equippedTitle === userTitle.titleId ? "装備中" : "装備"}
                    </Button>
                  </div>
                );
              })
            )}
          </div>
        </ScrollArea>
      </div>

      {/* 未獲得の称号 */}
      <div>
        <p className="text-sm text-gray-400 mb-2">
          未獲得の称号（{Object.keys(titleMaster).length - userTitles.length}個）
        </p>
        <ScrollArea className="h-32 border border-purple-500/20 rounded-lg p-4">
          <div className="space-y-1">
            {Object.entries(titleMaster)
              .filter(([titleId]) => !userTitles.some((t) => t.titleId === titleId))
              .map(([titleId, titleInfo]) => (
                <div key={titleId} className="text-xs text-gray-500 p-2">
                  ？？？ - {titleInfo.description}
                </div>
              ))}
          </div>
        </ScrollArea>
      </div>
    </Card>
  );
}
