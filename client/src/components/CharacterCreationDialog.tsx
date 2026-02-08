import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useLocation } from "wouter";
import { toast } from "sonner";

interface CharacterCreationDialogProps {
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export default function CharacterCreationDialog({
  isOpen = false,
  onOpenChange,
}: CharacterCreationDialogProps) {
  const [, navigate] = useLocation();
  const [characterName, setCharacterName] = useState("");
  const [characterRace, setCharacterRace] = useState("");
  const [characterOrigin, setCharacterOrigin] = useState("");
  const [initialLocation, setInitialLocation] = useState("魔王学院");
  const [initialSituation, setInitialSituation] = useState("");

  const handleStartGame = () => {
    if (!characterName.trim()) {
      toast.error("キャラクター名を入力してください");
      return;
    }
    if (!characterRace.trim()) {
      toast.error("種族を入力してください");
      return;
    }
    if (!characterOrigin.trim()) {
      toast.error("出身を入力してください");
      return;
    }
    if (!initialSituation.trim()) {
      toast.error("初期状況を入力してください");
      return;
    }

    const gameState = {
      characterName,
      characterRace,
      characterOrigin,
      initialLocation,
      initialSituation,
      currentScene: 0,
      magicPower: 10000,
      maxMagicPower: 10000,
      location: initialLocation,
      chapter: 1,
      inventory: [],
      relationships: {},
      flags: {},
    };

    localStorage.setItem("singleplayerGameState", JSON.stringify(gameState));
    navigate("/singleplayer-game");
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="glass-panel border-purple-500/30 max-w-md">
        <DialogHeader>
          <DialogTitle className="text-cyan-400">オリジナルキャラクター作成</DialogTitle>
          <DialogDescription className="text-gray-400">
            あなたのキャラクターを作成して、魔王学院の物語を始めましょう
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-purple-300 mb-2">
              キャラクター名 *
            </label>
            <Input
              value={characterName}
              onChange={(e) => setCharacterName(e.target.value)}
              placeholder="例：アルベルト、エリナ"
              className="bg-purple-950/50 border-cyan-500/30 focus:border-cyan-400 text-gray-200"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-purple-300 mb-2">
              種族 *
            </label>
            <Input
              value={characterRace}
              onChange={(e) => setCharacterRace(e.target.value)}
              placeholder="例：魔族、人間、精霊"
              className="bg-purple-950/50 border-cyan-500/30 focus:border-cyan-400 text-gray-200"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-purple-300 mb-2">
              出身 *
            </label>
            <Input
              value={characterOrigin}
              onChange={(e) => setCharacterOrigin(e.target.value)}
              placeholder="例：古代魔族、人間界、異世界"
              className="bg-purple-950/50 border-cyan-500/30 focus:border-cyan-400 text-gray-200"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-purple-300 mb-2">
              初期位置
            </label>
            <Input
              value={initialLocation}
              onChange={(e) => setInitialLocation(e.target.value)}
              placeholder="例：魔王学院"
              className="bg-purple-950/50 border-cyan-500/30 focus:border-cyan-400 text-gray-200"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-purple-300 mb-2">
              初期状況 *
            </label>
            <Textarea
              value={initialSituation}
              onChange={(e) => setInitialSituation(e.target.value)}
              placeholder="例：魔王学院に入学したばかりで、アノスを探している"
              className="min-h-[100px] bg-purple-950/50 border-cyan-500/30 focus:border-cyan-400 text-gray-200 resize-none"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              variant="outline"
              onClick={() => onOpenChange?.(false)}
              className="flex-1 border-gray-500/50 hover:bg-gray-500/20"
            >
              キャンセル
            </Button>
            <Button
              onClick={handleStartGame}
              className="flex-1 bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white font-bold"
            >
              ゲーム開始
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
