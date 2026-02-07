import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Sparkles, Users, Copy, Check, ArrowLeft } from 'lucide-react';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';
import { useLocation } from 'wouter';
import { useSocket } from '@/hooks/useSocket';

type Mode = 'select' | 'host' | 'join' | 'character_setup' | 'waiting';

export default function Multiplayer() {
  const [mode, setMode] = useState<Mode>('select');
  const [sessionCode, setSessionCode] = useState('');
  const [inputCode, setInputCode] = useState('');
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const [isHost, setIsHost] = useState(false);
  const [, navigate] = useLocation();

  // tRPCミューテーション
  const createSessionMutation = trpc.multiplayer.createSession.useMutation();
  const joinSessionMutation = trpc.multiplayer.joinSession.useMutation();

  const handleCreateSession = async () => {
    try {
      const result = await createSessionMutation.mutateAsync();
      if (result.success) {
        setSessionCode(result.sessionCode);
        setSessionId(result.sessionId);
        setIsHost(true);
        setMode('character_setup');
        toast.success('セッションを作成しました');
      }
    } catch (error) {
      console.error('Failed to create session:', error);
      toast.error('セッション作成に失敗しました');
    }
  };

  const handleJoinSession = async () => {
    if (!inputCode.trim()) {
      toast.error('コードを入力してください');
      return;
    }

    try {
      const result = await joinSessionMutation.mutateAsync({
        sessionCode: inputCode.toUpperCase(),
      });
      if (result.success) {
        setSessionId(result.sessionId);
        setSessionCode(inputCode.toUpperCase());
        setIsHost(false);
        setMode('character_setup');
        toast.success('セッションに参加しました');
      }
    } catch (error) {
      console.error('Failed to join session:', error);
      toast.error('セッション参加に失敗しました');
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(sessionCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success('コードをコピーしました');
  };

  if (mode === 'select') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 flex items-center justify-center p-4">
        <Card className="glass-panel p-8 max-w-md w-full space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">
              マルチプレイ
            </h1>
            <p className="text-cyan-300">友達と一緒にストーリーを楽しもう</p>
          </div>

          <div className="space-y-4">
            <Button
              onClick={handleCreateSession}
              disabled={createSessionMutation.isPending}
              className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-500 hover:to-purple-600 text-white font-bold h-12"
            >
              <Users className="w-5 h-5 mr-2" />
              ホストになる
            </Button>

            <Button
              onClick={() => setMode('join')}
              variant="outline"
              className="w-full border-cyan-500/50 hover:bg-cyan-500/20 text-cyan-300 font-bold h-12"
            >
              <Sparkles className="w-5 h-5 mr-2" />
              参加する
            </Button>

            <Button
              onClick={() => navigate('/')}
              variant="outline"
              className="w-full border-gray-500/50 hover:bg-gray-500/20 text-gray-300 h-12"
            >
              シングルプレイに戻る
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  if (mode === 'join') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 flex items-center justify-center p-4">
        <Card className="glass-panel p-8 max-w-md w-full space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-2xl font-bold text-purple-300">セッションに参加</h1>
            <p className="text-sm text-gray-400">ホストから受け取ったコードを入力</p>
          </div>

          <div className="space-y-4">
            <Input
              type="text"
              placeholder="セッションコード"
              value={inputCode}
              onChange={(e) => setInputCode(e.target.value.toUpperCase())}
              maxLength={6}
              className="text-center text-2xl tracking-widest font-bold bg-purple-900/30 border-cyan-500/30 focus:border-cyan-400"
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleJoinSession();
                }
              }}
            />

            <Button
              onClick={handleJoinSession}
              disabled={joinSessionMutation.isPending || !inputCode.trim()}
              className="w-full bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-500 hover:to-cyan-600 text-white font-bold h-12"
            >
              {joinSessionMutation.isPending ? '参加中...' : '参加する'}
            </Button>

            <Button
              onClick={() => setMode('select')}
              variant="outline"
              className="w-full border-gray-500/50 hover:bg-gray-500/20 text-gray-300"
            >
              戻る
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  if (mode === 'character_setup' && sessionId) {
    return (
      <CharacterSetup
        sessionId={sessionId}
        isHost={isHost}
        sessionCode={sessionCode}
        onComplete={() => setMode('waiting')}
        onCancel={() => {
          setMode('select');
          setSessionId(null);
          setSessionCode('');
        }}
      />
    );
  }

  if (mode === 'waiting' && sessionId) {
    return <WaitingScreen sessionId={sessionId} isHost={isHost} />;
  }

  return null;
}

function CharacterSetup({
  sessionId,
  isHost,
  sessionCode,
  onComplete,
  onCancel,
}: {
  sessionId: number;
  isHost: boolean;
  sessionCode: string;
  onComplete: () => void;
  onCancel: () => void;
}) {
  const [characterName, setCharacterName] = useState('');
  const [characterRace, setCharacterRace] = useState('');
  const [characterOrigin, setCharacterOrigin] = useState('');
  const [initialLocation, setInitialLocation] = useState('');
  const [initialSituation, setInitialSituation] = useState('');
  const [copied, setCopied] = useState(false);

  const saveCharacterMutation = trpc.multiplayer.saveCharacter.useMutation();

  const handleSaveCharacter = async () => {
    if (!characterName || !characterRace || !characterOrigin || !initialLocation) {
      toast.error('すべての項目を入力してください');
      return;
    }

    try {
      const result = await saveCharacterMutation.mutateAsync({
        sessionId,
        characterName,
        characterRace,
        characterOrigin,
        initialLocation,
        initialSituation,
      });
      if (result.success) {
        toast.success('キャラクターを設定しました');
        onComplete();
      }
    } catch (error) {
      console.error('Failed to save character:', error);
      toast.error('キャラクター設定に失敗しました');
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(sessionCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success('コードをコピーしました');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 p-4">
      <div className="max-w-2xl mx-auto">
        <Card className="glass-panel p-8 space-y-6">
          <div className="flex items-center justify-between">
            <div className="text-center flex-1">
              <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">
                キャラクター設定
              </h1>
              <p className="text-cyan-300 mt-1">あなたのキャラクターを設定してください</p>
            </div>
            <Button
              onClick={onCancel}
              variant="outline"
              size="sm"
              className="border-gray-500/50 hover:bg-gray-500/20 text-gray-300"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </div>

          {isHost && (
            <div className="bg-purple-900/30 border border-cyan-500/30 rounded-lg p-4 space-y-2">
              <p className="text-sm text-gray-400">セッションコード</p>
              <div className="flex items-center gap-2">
                <p className="text-2xl font-bold text-cyan-300 tracking-widest flex-1">
                  {sessionCode}
                </p>
                <Button
                  onClick={copyToClipboard}
                  size="sm"
                  className="bg-cyan-600 hover:bg-cyan-500"
                >
                  {copied ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </Button>
              </div>
              <p className="text-xs text-gray-500">友達にこのコードを教えてください</p>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-sm text-cyan-300 font-semibold mb-2">
                キャラクター名 *
              </label>
              <Input
                type="text"
                placeholder="例: ギルベア=アレストリア"
                value={characterName}
                onChange={(e) => setCharacterName(e.target.value)}
                className="bg-purple-900/30 border-cyan-500/30 focus:border-cyan-400 text-gray-200"
              />
            </div>

            <div>
              <label className="block text-sm text-cyan-300 font-semibold mb-2">
                種族 *
              </label>
              <Input
                type="text"
                placeholder="例: 魔族(古代種)"
                value={characterRace}
                onChange={(e) => setCharacterRace(e.target.value)}
                className="bg-purple-900/30 border-cyan-500/30 focus:border-cyan-400 text-gray-200"
              />
            </div>

            <div>
              <label className="block text-sm text-cyan-300 font-semibold mb-2">
                根源 *
              </label>
              <Input
                type="text"
                placeholder="例: 創造の力"
                value={characterOrigin}
                onChange={(e) => setCharacterOrigin(e.target.value)}
                className="bg-purple-900/30 border-cyan-500/30 focus:border-cyan-400 text-gray-200"
              />
            </div>

            <div>
              <label className="block text-sm text-cyan-300 font-semibold mb-2">
                初期位置 *
              </label>
              <Input
                type="text"
                placeholder="例: 魔王学院・校門"
                value={initialLocation}
                onChange={(e) => setInitialLocation(e.target.value)}
                className="bg-purple-900/30 border-cyan-500/30 focus:border-cyan-400 text-gray-200"
              />
            </div>

            <div>
              <label className="block text-sm text-cyan-300 font-semibold mb-2">
                初期状況（オプション）
              </label>
              <textarea
                placeholder="例: 2000年前の戦いから転生したばかり"
                value={initialSituation}
                onChange={(e) => setInitialSituation(e.target.value)}
                className="w-full min-h-24 bg-purple-900/30 border border-cyan-500/30 focus:border-cyan-400 text-gray-200 rounded-md p-3"
              />
            </div>
          </div>

          <Button
            onClick={handleSaveCharacter}
            disabled={saveCharacterMutation.isPending}
            className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-500 hover:to-purple-600 text-white font-bold h-12"
          >
            {saveCharacterMutation.isPending ? '設定中...' : '設定完了'}
          </Button>
        </Card>
      </div>
    </div>
  );
}

function WaitingScreen({ sessionId, isHost }: { sessionId: number; isHost: boolean }) {
  const [isReady, setIsReady] = useState(false);
  const [refreshInterval, setRefreshInterval] = useState(0);
  const [, navigate] = useLocation();
  const { on, emit } = useSocket(sessionId);

  const setReadyMutation = trpc.multiplayer.setReady.useMutation();
  const getSessionQuery = trpc.multiplayer.getSession.useQuery(
    { sessionId },
    {
      refetchInterval: 2000, // 2秒ごとに更新
    }
  );

  useEffect(() => {
    // 両プレイヤーが準備完了したかチェック
    if (getSessionQuery.data?.session) {
      const session = getSessionQuery.data.session;
      if (session.hostReady && session.guestReady && session.status === 'playing') {
        toast.success('ゲーム開始！');
        // ゲーム画面に遷移
        setTimeout(() => {
          navigate(`/multiplayer-game/${sessionId}`);
        }, 1000);
      }
    }
  }, [getSessionQuery.data, sessionId, navigate]);

  const handleSetReady = async () => {
    try {
      const result = await setReadyMutation.mutateAsync({
        sessionId,
        ready: !isReady,
      });
      if (result.success) {
        setIsReady(!isReady);
        toast.success(isReady ? '準備をキャンセルしました' : '準備完了しました');
      }
    } catch (error) {
      console.error('Failed to set ready:', error);
      toast.error('準備完了設定に失敗しました');
    }
  };

  const session = getSessionQuery.data?.session;
  const characters = getSessionQuery.data?.characters || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 p-4">
      <div className="max-w-4xl mx-auto">
        <Card className="glass-panel p-8 space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">
              準備完了待機中
            </h1>
            <p className="text-cyan-300">両プレイヤーが準備完了したらストーリーが始まります</p>
          </div>

          {isHost && session && (
            <div className="bg-purple-900/30 border border-cyan-500/30 rounded-lg p-4">
              <p className="text-sm text-gray-400 mb-2">セッションコード</p>
              <p className="text-2xl font-bold text-cyan-300 tracking-widest">{session.sessionCode}</p>
              <p className="text-xs text-gray-500 mt-2">
                {session.guestUserId ? '✓ ゲストが参加しました' : '○ ゲストの参加を待機中...'}
              </p>
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-6">
            {characters.map((char) => (
              <Card key={char.id} className="glass-panel p-6 space-y-3">
                <h3 className="text-xl font-bold text-cyan-300">{char.characterName}</h3>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="text-purple-300">種族:</span>
                    <span className="ml-2 text-gray-300">{char.characterRace}</span>
                  </div>
                  <div>
                    <span className="text-purple-300">根源:</span>
                    <span className="ml-2 text-gray-300">{char.characterOrigin}</span>
                  </div>
                  <div>
                    <span className="text-purple-300">位置:</span>
                    <span className="ml-2 text-gray-300">{char.initialLocation}</span>
                  </div>
                  {char.initialSituation && (
                    <div>
                      <span className="text-purple-300">状況:</span>
                      <span className="ml-2 text-gray-300">{char.initialSituation}</span>
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>

          <Button
            onClick={handleSetReady}
            disabled={setReadyMutation.isPending}
            className={`w-full h-12 font-bold text-white ${
              isReady
                ? 'bg-gradient-to-r from-green-600 to-green-700 hover:from-green-500 hover:to-green-600'
                : 'bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-500 hover:to-purple-600'
            }`}
          >
            {setReadyMutation.isPending
              ? '更新中...'
              : isReady
              ? '準備完了済み'
              : '準備完了'}
          </Button>

          {session && (
            <div className="text-center text-sm text-gray-400 space-y-1">
              <p>
                {isHost ? 'あなた' : 'ホスト'}の準備:{' '}
                {session.hostReady ? (
                  <span className="text-green-400">✓ 完了</span>
                ) : (
                  <span className="text-gray-500">○ 待機中</span>
                )}
              </p>
              <p>
                {isHost ? 'ゲスト' : 'あなた'}の準備:{' '}
                {session.guestReady ? (
                  <span className="text-green-400">✓ 完了</span>
                ) : (
                  <span className="text-gray-500">
                    {session.guestUserId ? '○ 待機中' : '○ 参加待機中'}
                  </span>
                )}
              </p>
            </div>
          )}

          <Button
            onClick={() => navigate('/')}
            variant="outline"
            className="w-full border-gray-500/50 hover:bg-gray-500/20 text-gray-300"
          >
            キャンセル
          </Button>
        </Card>
      </div>
    </div>
  );
}
