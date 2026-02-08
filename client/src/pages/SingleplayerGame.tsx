import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sparkles, Save, RotateCcw, Eye, Wand2, Loader, Award } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useLocation } from "wouter";
import TitlePanel from "@/components/TitlePanel";
import TitleBadge from "@/components/TitleBadge";

const titleMaster: Record<string, any> = {
  hero_of_destiny: { name: "運命の勇者", rarity: "rare" },
  creator_of_magic: { name: "創造の魔術師", rarity: "epic" },
  demon_king_left_arm: { name: "魔王の左腕", rarity: "legendary" },
  ancient_demon: { name: "古代の魔族", rarity: "epic" },
  scholar_of_magic: { name: "魔法の学者", rarity: "uncommon" },
  explorer: { name: "探検家", rarity: "common" },
  wise_one: { name: "賢者", rarity: "rare" },
  demon_slayer: { name: "魔族狩り", rarity: "rare" },
  bond_maker: { name: "絆の架け橋", rarity: "uncommon" },
  legend: { name: "伝説", rarity: "legendary" },
};

interface GameState {
  characterName: string;
  characterRace: string;
  characterOrigin: string;
  initialLocation: string;
  initialSituation: string;
  currentScene: number;
  magicPower: number;
  maxMagicPower: number;
  location: string;
  chapter: number;
  inventory: string[];
  relationships: Record<string, number>;
  flags: Record<string, any>;
}

export default function SingleplayerGame() {
  const [, navigate] = useLocation();
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [storyText, setStoryText] = useState("");
  const [choices, setChoices] = useState<Array<{ text: string; description: string }>>([]);
  const [storyHistory, setStoryHistory] = useState<string[]>([]);
  const [customAction, setCustomAction] = useState("");
  const [showTitlePanel, setShowTitlePanel] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  const generateStoryMutation = trpc.story.generateStory.useMutation();
  const getUserTitles = trpc.titles.getUserTitles.useQuery();
  const getEquippedTitle = trpc.titles.getEquippedTitle.useQuery();

  const isGenerating = generateStoryMutation.isPending;
  const magicPercentage = gameState ? (gameState.magicPower / gameState.maxMagicPower) * 100 : 0;

  // ゲーム状態の初期化
  useEffect(() => {
    if (!isInitialized && gameState) {
      initializeStory();
      setIsInitialized(true);
    }
  }, [gameState, isInitialized]);

  // ゲーム状態を受け取る（前のページから）
  useEffect(() => {
    const savedGameState = localStorage.getItem("singleplayerGameState");
    if (savedGameState) {
      try {
        const state = JSON.parse(savedGameState);
        setGameState(state);
      } catch (error) {
        toast.error("ゲーム状態の読み込みに失敗しました");
        navigate("/");
      }
    } else {
      navigate("/");
    }
  }, [navigate]);

  const initializeStory = async () => {
    if (!gameState) return;

    const initialAction = `${gameState.characterName}として、${gameState.initialSituation}`;
    await generateNewStory(
      initialAction,
      gameState.initialLocation,
      ""
    );
  };

  const generateNewStory = async (
    action: string,
    currentLocation: string,
    context: string
  ) => {
    try {
      const result = await generateStoryMutation.mutateAsync({
        userAction: action,
        currentLocation,
        storyContext: context,
      });

      if (result.success) {
        setStoryText(result.story);
        setChoices(result.choices || []);
        setStoryHistory([...storyHistory, result.story]);

        // ゲーム状態を更新
        setGameState((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            currentScene: prev.currentScene + 1,
            location: result.location,
            magicPower: Math.max(0, prev.magicPower - (result.magicCostHint || 0)),
          };
        });

        toast.success("ストーリーを生成しました");
      } else {
        toast.error(result.error || "ストーリー生成に失敗しました");
      }
    } catch (error) {
      console.error("Story generation error:", error);
      toast.error("ストーリー生成中にエラーが発生しました");
    }
  };

  const handleCustomAction = async () => {
    if (!customAction.trim()) {
      toast.error("行動を入力してください");
      return;
    }

    if (gameState && gameState.magicPower < 50) {
      toast.error("魔力が不足しています");
      return;
    }

    const action = customAction;
    setCustomAction("");

    const context = storyHistory.slice(-2).join("\n");
    await generateNewStory(action, gameState?.location || "魔王学院", context);
  };

  const handleChoice = async (choiceText: string) => {
    if (gameState && gameState.magicPower < 50) {
      toast.error("魔力が不足しています");
      return;
    }

    const context = storyHistory.slice(-2).join("\n");
    await generateNewStory(choiceText, gameState?.location || "魔王学院", context);
  };

  const handleSave = () => {
    if (gameState) {
      localStorage.setItem("singleplayerGameState", JSON.stringify(gameState));
      toast.success("ゲームを保存しました");
    }
  };

  const handleReset = () => {
    if (confirm("本当にゲームをリセットしますか？")) {
      localStorage.removeItem("singleplayerGameState");
      navigate("/");
      toast.success("ゲームをリセットしました");
    }
  };

  if (!gameState) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <Sparkles className="w-12 h-12 mx-auto animate-pulse text-purple-400" />
          <p className="text-lg text-purple-300">読み込み中...</p>
        </div>
      </div>
    );
  }

  const equippedTitle = getEquippedTitle.data?.title;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950">
      {/* Header */}
      <header className="glass-panel border-b border-purple-500/30 sticky top-0 z-50">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">
                {gameState.characterName}
              </h1>
              <p className="text-sm md:text-base text-cyan-300 mt-1">
                {equippedTitle && titleMaster[equippedTitle.titleId] ? (
                  <>
                    ★ {titleMaster[equippedTitle.titleId].name}
                  </>
                ) : (
                  "魔王学院の物語"
                )}
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowTitlePanel(!showTitlePanel)}
                className="border-amber-500/50 hover:bg-amber-500/20"
              >
                <Award className="w-4 h-4 mr-1" />
                <span className="hidden sm:inline">称号</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleSave}
                className="border-purple-500/50 hover:bg-purple-500/20"
              >
                <Save className="w-4 h-4 mr-1" />
                <span className="hidden sm:inline">保存</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleReset}
                className="border-red-500/50 hover:bg-red-500/20"
              >
                <RotateCcw className="w-4 h-4 mr-1" />
                <span className="hidden sm:inline">リセット</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container py-6">
        {showTitlePanel && (
          <div className="mb-6">
            <TitlePanel onClose={() => setShowTitlePanel(false)} />
          </div>
        )}

        <div className="grid lg:grid-cols-[350px_1fr] gap-6">
          {/* Status Panel */}
          <aside className="space-y-4">
            {/* Character Info */}
            <Card className="glass-panel p-4 space-y-4">
              <div className="flex items-center gap-2 text-purple-300 font-semibold border-b border-purple-500/30 pb-2">
                <Eye className="w-5 h-5" />
                <span>キャラクター情報</span>
              </div>

              <div className="space-y-2 text-sm">
                <div>
                  <span className="text-cyan-400 font-semibold">名前:</span>
                  <span className="ml-2 text-gray-300">{gameState.characterName}</span>
                </div>
                <div>
                  <span className="text-cyan-400 font-semibold">種族:</span>
                  <span className="ml-2 text-gray-300">{gameState.characterRace}</span>
                </div>
                <div>
                  <span className="text-cyan-400 font-semibold">出身:</span>
                  <span className="ml-2 text-gray-300">{gameState.characterOrigin}</span>
                </div>
              </div>
            </Card>

            {/* Status */}
            <Card className="glass-panel p-4 space-y-4">
              <div className="flex items-center gap-2 text-purple-300 font-semibold border-b border-purple-500/30 pb-2">
                <Wand2 className="w-5 h-5" />
                <span>ステータス</span>
              </div>

              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-cyan-400">魔力</span>
                    <span className="text-gray-300">
                      {gameState.magicPower} / {gameState.maxMagicPower}
                    </span>
                  </div>
                  <Progress value={magicPercentage} className="h-2 bg-purple-900/50" />
                </div>

                <div>
                  <div className="text-sm mb-1">
                    <span className="text-cyan-400">場所:</span>
                    <span className="ml-2 text-gray-300">{gameState.location}</span>
                  </div>
                </div>

                <div>
                  <div className="text-sm mb-1">
                    <span className="text-cyan-400">章:</span>
                    <span className="ml-2 text-gray-300">第{gameState.chapter}章</span>
                  </div>
                </div>
              </div>
            </Card>

            {/* Story Progress */}
            <Card className="glass-panel p-4 space-y-4">
              <div className="text-purple-300 font-semibold border-b border-purple-500/30 pb-2">
                ストーリー進行
              </div>

              <div className="text-sm space-y-2">
                <div>
                  <span className="text-cyan-400">シーン数:</span>
                  <span className="ml-2 text-gray-300">{gameState.currentScene}</span>
                </div>
                <div>
                  <span className="text-cyan-400">状態:</span>
                  <span className="ml-2 text-gray-300">
                    {isGenerating ? (
                      <span className="flex items-center gap-1">
                        <Loader className="w-3 h-3 animate-spin" />
                        生成中...
                      </span>
                    ) : (
                      "アイドル"
                    )}
                  </span>
                </div>
              </div>
            </Card>
          </aside>

          {/* Story Panel */}
          <main className="space-y-6">
            <Card className="glass-panel p-6 md:p-8 min-h-[500px] flex flex-col">
              <div className="prose prose-invert max-w-none flex-1 mb-6">
                <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">{storyText}</p>
              </div>

              {/* Choices */}
              {choices.length > 0 && (
                <div className="mt-8 space-y-4">
                  {choices.map((choice, index) => (
                    <Button
                      key={index}
                      onClick={() => handleChoice(choice.text)}
                      disabled={isGenerating}
                      className="w-full justify-start text-left h-auto py-4 px-6 bg-gradient-to-r from-purple-900/80 to-purple-800/80 hover:from-purple-800 hover:to-purple-700 border border-cyan-500/30 hover:border-cyan-400/50 transition-all duration-300 hover:translate-x-2 hover:shadow-lg hover:shadow-purple-500/50"
                    >
                      <span className="flex-1">{choice.text}</span>
                    </Button>
                  ))}
                </div>
              )}

              {/* Custom Action Input */}
              <div className="mt-8 space-y-4 p-6 bg-purple-900/30 border border-purple-500/30 rounded-lg">
                <label className="block text-purple-300 font-semibold">次の行動を入力:</label>
                <Textarea
                  value={customAction}
                  onChange={(e) => setCustomAction(e.target.value)}
                  placeholder="次の行動を記述してください..."
                  className="min-h-[100px] bg-purple-950/50 border-cyan-500/30 focus:border-cyan-400 text-gray-200 resize-none"
                  disabled={isGenerating}
                />
                <Button
                  onClick={handleCustomAction}
                  disabled={isGenerating || !customAction.trim()}
                  className="w-full bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-bold"
                >
                  {isGenerating ? (
                    <>
                      <Sparkles className="w-4 h-4 mr-2 animate-spin" />
                      実行中...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 mr-2" />
                      実行
                    </>
                  )}
                </Button>
              </div>
            </Card>
          </main>
        </div>
      </div>
    </div>
  );
}
