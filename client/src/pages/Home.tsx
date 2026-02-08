/* Design Philosophy: Neo-Gothic Cyberpunk
 * 深紫と青のグラデーションで神秘性を表現
 * ガラスモーフィズム効果とシャープなレイアウト
 * AIによる無限ストーリー生成
 */

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Sparkles, Save, RotateCcw, Eye, Wand2, Loader, Users, Zap } from 'lucide-react';
import { useGameState } from '@/hooks/useGameState';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';
import { useLocation } from 'wouter';
import CharacterCreationDialog from '@/components/CharacterCreationDialog';

export default function Home() {
  const [, navigate] = useLocation();
  const {
    gameState,
    isLoading: gameLoading,
    saveGame,
    resetGame,
    updateGameState,
    addToHistory,
  } = useGameState();

  const [customAction, setCustomAction] = useState('');
  const [storyText, setStoryText] = useState('');
  const [choices, setChoices] = useState<Array<{ text: string; description: string }>>([]);
  const [location, setLocation] = useState('魔王学院');
  const [storyHistory, setStoryHistory] = useState<string[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);
  const [showCharacterCreation, setShowCharacterCreation] = useState(false);

  // tRPCミューテーション
  const generateStoryMutation = trpc.story.generateStory.useMutation();
  const generateChoicesMutation = trpc.story.generateChoices.useMutation();

  const magicPercentage = (gameState.magicPower / gameState.maxMagicPower) * 100;
  const isGenerating = generateStoryMutation.isPending || generateChoicesMutation.isPending;

  // 初期化：最初のストーリーを生成
  useEffect(() => {
    if (!isInitialized && !gameLoading) {
      initializeStory();
      setIsInitialized(true);
    }
  }, [gameLoading, isInitialized]);

  const initializeStory = async () => {
    const initialAction = '2000年前の戦いから転生して、魔王学院の校門をくぐる。アノスを探すため。';
    await generateNewStory(initialAction, '魔王学院・校門', '');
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
        setLocation(result.location);
        setChoices(result.choices || []);
        setStoryHistory([...storyHistory, result.story]);
        addToHistory(action, result.story);

        // 魔力を消費
        if (result.magicCostHint && result.magicCostHint > 0) {
          updateGameState({
            magicPower: Math.max(0, gameState.magicPower - result.magicCostHint),
          });
        }

        toast.success('ストーリーを生成しました');
      } else {
        toast.error(result.error || 'ストーリー生成に失敗しました');
      }
    } catch (error) {
      console.error('Story generation error:', error);
      toast.error('ストーリー生成中にエラーが発生しました');
    }
  };

  const handleCustomAction = async () => {
    if (!customAction.trim()) {
      toast.error('行動を入力してください');
      return;
    }

    if (gameState.magicPower < 50) {
      toast.error('魔力が不足しています');
      return;
    }

    const action = customAction;
    setCustomAction('');

    // 最後のストーリーのコンテキストを取得
    const context = storyHistory.slice(-2).join('\n');

    await generateNewStory(action, location, context);
  };

  const handleChoice = async (choiceText: string) => {
    if (gameState.magicPower < 50) {
      toast.error('魔力が不足しています');
      return;
    }

    const context = storyHistory.slice(-2).join('\n');
    await generateNewStory(choiceText, location, context);
  };

  const handleSave = () => {
    const success = saveGame();
    if (success) {
      toast.success('ゲームを保存しました');
    } else {
      toast.error('保存に失敗しました');
    }
  };

  const handleReset = () => {
    if (confirm('本当にゲームをリセットしますか？')) {
      resetGame();
      setStoryText('');
      setChoices([]);
      setStoryHistory([]);
      setCustomAction('');
      setIsInitialized(false);
      toast.success('ゲームをリセットしました');
    }
  };

  if (gameLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <Sparkles className="w-12 h-12 mx-auto animate-pulse text-purple-400" />
          <p className="text-lg text-purple-300">読み込み中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950">
      {/* Header */}
      <header className="glass-panel border-b border-purple-500/30 sticky top-0 z-50">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">
                魔王学院の不適合者
              </h1>
              <p className="text-sm md:text-base text-cyan-300 mt-1">創世の魔眼が見つめる現代</p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowCharacterCreation(true)}
                className="border-amber-500/50 hover:bg-amber-500/20"
              >
                <Zap className="w-4 h-4 mr-1" />
                <span className="hidden sm:inline">新規</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/multiplayer')}
                className="border-cyan-500/50 hover:bg-cyan-500/20"
              >
                <Users className="w-4 h-4 mr-1" />
                <span className="hidden sm:inline">マルチ</span>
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

      <CharacterCreationDialog
        isOpen={showCharacterCreation}
        onOpenChange={setShowCharacterCreation}
      />

      <div className="container py-6">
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
                  <span className="ml-2 text-gray-300">ギルベア=アレストリア</span>
                </div>
                <div>
                  <span className="text-cyan-400 font-semibold">性別:</span>
                  <span className="ml-2 text-gray-300">女性</span>
                </div>
                <div>
                  <span className="text-cyan-400 font-semibold">二つ名:</span>
                  <span className="ml-2 text-gray-300">魔王の左腕</span>
                </div>
                <div>
                  <span className="text-cyan-400 font-semibold">種族:</span>
                  <span className="ml-2 text-gray-300">魔族(古代種)</span>
                </div>
                <div>
                  <span className="text-cyan-400 font-semibold">根源:</span>
                  <span className="ml-2 text-gray-300">創造の力</span>
                </div>
                <div>
                  <span className="text-cyan-400 font-semibold">状況:</span>
                  <span className="ml-2 text-gray-300">転生したばかり</span>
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
                  <Progress
                    value={magicPercentage}
                    className="h-2 bg-purple-900/50"
                  />
                </div>

                <div>
                  <div className="text-sm mb-1">
                    <span className="text-cyan-400">場所:</span>
                    <span className="ml-2 text-gray-300">{location}</span>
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
                  <span className="ml-2 text-gray-300">{storyHistory.length}</span>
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
                      'アイドル'
                    )}
                  </span>
                </div>
              </div>
            </Card>
          </aside>

          {/* Story Panel */}
          <main className="space-y-6">
            <Card className="glass-panel p-6 md:p-8 min-h-[500px] flex flex-col">
              {/* Story Text */}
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
              {storyHistory.length > 0 && (
                <div className="mt-8 space-y-4 p-6 bg-purple-900/30 border border-purple-500/30 rounded-lg">
                  <label className="block text-purple-300 font-semibold">
                    次の行動を入力:
                  </label>
                  <Textarea
                    value={customAction}
                    onChange={(e) => setCustomAction(e.target.value)}
                    placeholder="次の行動を記述してください...

例:
- 創世の魔眼で周囲を完全に解析する
- 創万杖ヴァルナガで武器を創造する
- 魔王学院へ空間転移する
- 守衛の記憶を読み取る
- アノス様を探す"
                    className="min-h-[150px] bg-purple-950/50 border-cyan-500/30 focus:border-cyan-400 text-gray-200 resize-none"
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
              )}
            </Card>
          </main>
        </div>
      </div>
    </div>
  );
}
