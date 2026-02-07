# 魔王学院シミュレーション - デザインアイデア

## 選択されたデザインアプローチ

<response>
<probability>0.08</probability>
<text>
**Design Movement**: ネオ・ゴシック・サイバーパンク

**Core Principles**:
- 古代魔法と現代技術の融合を視覚的に表現
- 深い紫と青のグラデーションで神秘性を演出
- 鋭角的なラインと流動的な魔法エフェクトの対比
- 階層構造を明確にする空間設計

**Color Philosophy**:
- Primary: 深紫(#1a0033)から濃青(#330066)へのグラデーション - 魔王の威厳と神秘性
- Accent: 水色(#8fcdff) - 創世の魔眼の輝き
- Highlight: 金橙(#ffb347) - 魔力と古代の力
- Background: 多層グラデーションで深度を表現

**Layout Paradigm**:
- 左右非対称の分割レイアウト(1:2比率)
- ステータスパネルは固定サイドバー(sticky)
- メインストーリーエリアは流動的で拡張可能
- カードベースのUI要素で情報を階層化

**Signature Elements**:
- グラスモーフィズム効果のパネル(半透明+ブラー)
- 魔法陣を模したボーダーデザイン
- 魔力ゲージの流動的なアニメーション
- ホバー時の発光エフェクト

**Interaction Philosophy**:
- 選択肢ボタンは横方向にスライド
- 魔法発動時は画面全体に光のパルス
- テキストはフェードインで段階的に表示
- 重要な決断時は画面を暗転させて強調

**Animation**:
- entrance: fade-in + translateY(20px) - 0.5s ease-out
- hover: scale(1.02) + glow shadow - 0.3s
- magic-effect: pulse + shimmer - 1s infinite
- transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1)

**Typography System**:
- Display: 'Noto Serif JP' 700 - タイトル、章名
- Body: 'Noto Sans JP' 400 - 本文、説明
- UI: 'Noto Sans JP' 500 - ボタン、ラベル
- Special: 'Noto Serif JP' 600 italic - 魔法名、重要用語
</text>
</response>

## 実装する主要機能

1. **ストーリーシステム**
   - 分岐選択肢
   - カスタム行動入力
   - フラグ管理

2. **ステータス管理**
   - 魔力ゲージ
   - 関係性メーター
   - 所持品リスト

3. **セーブ/ロード**
   - LocalStorageを使用
   - 複数スロット対応

4. **視覚効果**
   - 魔法エフェクト
   - トランジションアニメーション
   - レスポンシブデザイン
