import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Sparkles, ArrowLeft, Users } from 'lucide-react';
import { trpc } from '@/lib/trpc';
import { useSocket } from '@/hooks/useSocket';
import { toast } from 'sonner';

interface MultiplayerGameProps {
  sessionId: number;
  userId: number;
  isHost: boolean;
}

export default function MultiplayerGame({
  sessionId,
  userId,
  isHost,
}: MultiplayerGameProps) {
  const [, navigate] = useLocation();
  const { on, emit } = useSocket(sessionId);

  const [storyText, setStoryText] = useState('');
  const [location, setLocation] = useState('');
  const [choices, setChoices] = useState<Array<{ text: string; description: string }>>([]);
  const [player1Action, setPlayer1Action] = useState('');
  const [player2Action, setPlayer2Action] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [otherPlayerReady, setOtherPlayerReady] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [magicPower, setMagicPower] = useState(10000);
  const [maxMagicPower] = useState(10000);

  // マルチプレイストーリー生成
  const generateMultiplayerStory = trpc.multiplayerStory.generateMultiplayerStory.useMutation();
  const generateInitialStory = trpc.multiplayerStory.generateInitialMultiplayerStory.useMutation();

  // ゲーム開始時に初期ストーリーを生成
  useEffect(() => {
    if (gameStarted && !storyText) {
      generateInitialStory.mutate(
        { sessionId },
        {
          onSuccess: (data) => {
            setStoryText(data.story);
            setLocation(data.location);
            setChoices(data.choices);
            emit('story-update', {
              sessionId,
              story: data.story,
              location: data.location,
              choices: data.choices,
            });
          },
          onError: (error) => {
            toast.error('ストーリー生成に失敗しました');
            console.error(error);
          },
        }
      );
    }
  }, [gameStarted, storyText, sessionId, emit, generateInitialStory]);

  // Socket.ioイベントリスナー
  useEffect(() => {
    const unsubscribe = on('story-action-received', (data) => {
      if (data.userId !== userId) {
        if (userId === 1) {
          setPlayer2Action(data.action);
        } else {
          setPlayer1Action(data.action);
        }
      }
    });

    return unsubscribe;
  }, [on, userId]);

  useEffect(() => {
    const unsubscribe = on('story-updated', (data) => {
      setStoryText(data.story);
      setLocation(data.location);
      setChoices(data.choices);
    });

    return unsubscribe;
  }, [on]);

  useEffect(() => {
    const unsubscribe = on('user-joined', (data) => {
      if (data.userId !== userId) {
        setOtherPlayerReady(true);
        toast.success('他のプレイヤーが参加しました');
      }
    });

    return unsubscribe;
  }, [on, userId]);

  // セッション情報を取得
  useEffect(() => {
    const getSession = async () => {
      try {
        const session = await trpc.multiplayer.getSession.useQuery({ sessionId });
        if (session.data) {
          const otherPlayerExists = !!(session.data.session.guestUserId && session.data.session.guestUserId !== userId) ||
                                   !!(session.data.session.thirdPlayerId && session.data.session.thirdPlayerId !== userId);
          setOtherPlayerReady(otherPlayerExists);
        }
      } catch (error) {
        console.error('Failed to get session:', error);
      }
    };

    getSession();
  }, [sessionId, userId]);

  // アクション実行
  const handleExecuteAction = async () => {
    if (!player1Action && !player2Action) {
      toast.error('少なくとも1つのアクションを入力してください');
      return;
    }

    setIsProcessing(true);

    try {
      const response = await generateMultiplayerStory.mutateAsync({
        sessionId,
        player1Action: player1Action || 'じっと様子を見ている',
        player2Action: player2Action || 'じっと様子を見ている',
        currentLocation: location,
        storyContext: storyText,
      });

      setStoryText(response.story);
      setLocation(response.location);
      setChoices(response.choices);
      setPlayer1Action('');
      setPlayer2Action('');

      // 他のプレイヤーに更新を送信
      emit('story-update', {
        sessionId,
        story: response.story,
        location: response.location,
        choices: response.choices,
      });

      // 魔力を消費
      const newMagicPower = Math.max(0, magicPower - response.magicCostHint);
      setMagicPower(newMagicPower);

      toast.success('ストーリーが更新されました');
    } catch (error) {
      toast.error('ストーリー生成に失敗しました');
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleStartGame = () => {
    setGameStarted(true);
    toast.success('ゲームを開始しました');
  };

  const magicPercentage = (magicPower / maxMagicPower) * 100;

  if (!gameStarted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-purple-900 p-6">
        <div className="max-w-2xl mx-auto">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/multiplayer')}
            className="mb-6 border-purple-500/50 hover:bg-purple-500/20"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            戻る
          </Button>

          <Card className="glass-panel p-8 space-y-6">
            <div className="text-center space-y-4">
              <Users className="w-12 h-12 mx-auto text-cyan-400" />
              <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">
                マルチプレイゲーム開始
              </h2>
              <p className="text-gray-300">
                {otherPlayerReady
                  ? '他のプレイヤーが参加しました。ゲームを開始できます。'
                  : '他のプレイヤーの参加を待っています...'}
              </p>
            </div>

            <div className="space-y-4">
              <div className="p-4 bg-purple-900/30 border border-purple-500/30 rounded-lg">
                <p className="text-sm text-cyan-300 mb-2">セッションID: {sessionId}</p>
                <p className="text-sm text-gray-300">
                  {otherPlayerReady ? '✓ 他のプレイヤー: 参加済み' : '○ 他のプレイヤー: 待機中'}
                </p>
              </div>

              <Button
                onClick={handleStartGame}
                className="w-full bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-bold py-6"
              >
                <Sparkles className="w-4 h-4 mr-2" />
                ゲーム開始
              </Button>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-purple-900">
      <header className="glass-panel border-b border-purple-500/30 sticky top-0 z-50">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">
                マルチプレイ: {location}
              </h1>
              <p className="text-sm md:text-base text-cyan-300 mt-1">
                {isHost ? 'ホスト' : 'ゲスト'}
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/multiplayer')}
              className="border-red-500/50 hover:bg-red-500/20"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              <span className="hidden sm:inline">終了</span>
            </Button>
          </div>
        </div>
      </header>

      <div className="container py-6">
        <div className="grid lg:grid-cols-[350px_1fr] gap-6">
          {/* ステータスパネル */}
          <aside className="space-y-4">
            <Card className="glass-panel p-4 space-y-4">
              <div className="text-purple-300 font-semibold border-b border-purple-500/30 pb-2">
                ステータス
              </div>

              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-cyan-400">魔力</span>
                    <span className="text-gray-300">
                      {magicPower} / {maxMagicPower}
                    </span>
                  </div>
                  <Progress value={magicPercentage} className="h-2 bg-purple-900/50" />
                </div>
              </div>
            </Card>
          </aside>

          {/* ストーリーパネル */}
          <main className="space-y-6">
            <Card className="glass-panel p-6 md:p-8 min-h-[500px]">
              <div
                className="prose prose-invert max-w-none fade-in mb-8"
                dangerouslySetInnerHTML={{ __html: storyText }}
              />

              {/* 選択肢 */}
              {choices.length > 0 && (
                <div className="mt-8 space-y-4">
                  {choices.map((choice, index) => (
                    <Button
                      key={index}
                      onClick={() => {
                        setPlayer1Action(choice.text);
                        emit('story-action', {
                          sessionId,
                          userId,
                          action: choice.text,
                        });
                      }}
                      className="w-full justify-start text-left h-auto py-4 px-6 bg-gradient-to-r from-purple-900/80 to-purple-800/80 hover:from-purple-800 hover:to-purple-700 border border-cyan-500/30 hover:border-cyan-400/50 transition-all duration-300"
                    >
                      <span className="flex-1">{choice.text}</span>
                      <span className="text-xs text-cyan-300">{choice.description}</span>
                    </Button>
                  ))}
                </div>
              )}

              {/* アクション入力 */}
              <div className="mt-8 space-y-4 p-6 bg-purple-900/30 border border-purple-500/30 rounded-lg">
                <label className="block text-purple-300 font-semibold">
                  あなたのアクション:
                </label>
                <Textarea
                  value={player1Action}
                  onChange={(e) => {
                    setPlayer1Action(e.target.value);
                    emit('story-action', {
                      sessionId,
                      userId,
                      action: e.target.value,
                    });
                  }}
                  placeholder="次のアクションを入力..."
                  className="min-h-[100px] bg-purple-950/50 border-cyan-500/30 focus:border-cyan-400 text-gray-200 resize-none"
                  disabled={isProcessing}
                />

                <div className="p-4 bg-purple-900/20 border border-purple-500/20 rounded">
                  <p className="text-sm text-cyan-300 mb-2">他のプレイヤーのアクション:</p>
                  <p className="text-gray-300">
                    {player2Action || '(待機中...)'}
                  </p>
                </div>

                <Button
                  onClick={handleExecuteAction}
                  disabled={isProcessing || (!player1Action && !player2Action)}
                  className="w-full bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-bold"
                >
                  {isProcessing ? (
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
