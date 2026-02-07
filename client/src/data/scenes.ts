import type { Scenes } from '../types/game';

export const scenes: Scenes = {
  start: {
    text: `
      <div class="space-y-4">
        <p class="text-lg leading-relaxed">
          あなたは<span class="text-cyan-400 font-semibold">ギルベア=アレストリア</span>。
        </p>
        <p class="text-lg leading-relaxed">
          2000年前、魔王<span class="text-amber-400 font-semibold">アノス・ヴォルディゴード</span>様に仕えた、最も信頼された側近の一人だった。
        </p>
        <p class="text-lg leading-relaxed">
          あなたの根源は<span class="text-cyan-400 font-semibold">創造の力</span>。<span class="text-cyan-400 font-semibold italic">創世の魔眼</span>であらゆる物質を改変し、<span class="text-cyan-400 font-semibold italic">創万杖ヴァルナガ</span>で万物を創造する究極の魔法を操る。
        </p>
        <div class="my-6 p-4 bg-purple-900/30 border-l-4 border-purple-500 rounded italic">
          神魔大戦の終結後、魔王様の命により深い眠りについた...
        </div>
        <p class="text-lg leading-relaxed">
          そして今、2000年の時を経て、あなたは目覚めた。
        </p>
        <p class="text-lg leading-relaxed">
          目の前には見慣れない天井。体を起こすと、そこは古びた石造りの部屋だった。
        </p>
        <p class="text-lg leading-relaxed">
          <span class="text-amber-400 font-bold">「ここは...どこだ?」</span>
        </p>
        <p class="text-lg leading-relaxed">
          窓の外を見ると、見知らぬ街並みが広がっている。魔族の気配は感じるが、2000年前とは何かが違う。
        </p>
      </div>
    `,
    choices: [
      { text: '外へ出て状況を確認する', next: 'scene1a' },
      { text: '魔法で周囲を探査する', next: 'scene1b', magicCost: 200 },
      { text: '記憶を整理する', next: 'scene1c' }
    ],
    chapterTitle: '第1章: 目覚め'
  },
  
  scene1a: {
    text: `
      <div class="space-y-4">
        <p class="text-lg leading-relaxed">
          あなたは部屋を出て、外へ向かう。
        </p>
        <p class="text-lg leading-relaxed">
          石造りの廊下を歩くと、やがて大きな扉に辿り着いた。扉を開けると、眩しい光が差し込んでくる。
        </p>
        <p class="text-lg leading-relaxed">
          目の前に広がるのは、魔族の街<span class="text-purple-400 font-semibold">ディルヘイド</span>。しかし、2000年前とは様子が違う。
        </p>
        <p class="text-lg leading-relaxed">
          建物は近代的になり、魔族たちの服装も変わっている。何より、街全体の魔力が...弱い。
        </p>
        <div class="my-6 p-4 bg-purple-900/30 border-l-4 border-purple-500 rounded italic">
          2000年の間に、世界は大きく変わったようだ
        </div>
        <p class="text-lg leading-relaxed">
          街の中心には、巨大な建造物が聳え立っている。その門には<span class="text-purple-400 font-semibold">「デルゾゲード魔王学院」</span>と刻まれていた。
        </p>
      </div>
    `,
    choices: [
      { text: '魔王学院へ向かう', next: 'scene2a', location: 'デルゾゲード魔王学院前' },
      { text: '街の人々に話を聞く', next: 'scene2b' },
      { text: '魔法で身を隠して情報収集する', next: 'scene2c', magicCost: 150 }
    ],
    location: 'ディルヘイド'
  },
  
  scene1b: {
    text: `
      <div class="space-y-4">
        <p class="text-lg leading-relaxed">
          あなたは<span class="text-cyan-400 font-semibold italic">探査魔法</span>を展開する。
        </p>
        <div class="my-6 p-4 bg-purple-900/30 border-l-4 border-purple-500 rounded italic">
          魔力消費: -200
        </div>
        <p class="text-lg leading-relaxed">
          魔力の波が周囲に広がり、情報が流れ込んでくる。
        </p>
        <p class="text-lg leading-relaxed">
          ここは魔族の街<span class="text-purple-400 font-semibold">ディルヘイド</span>。しかし、街全体の魔力レベルが2000年前と比べて著しく低下している。
        </p>
        <p class="text-lg leading-relaxed">
          さらに探査を続けると、一つの強大な魔力源を感知した。その方向には<span class="text-purple-400 font-semibold">「デルゾゲード魔王学院」</span>という建物がある。
        </p>
        <p class="text-lg leading-relaxed">
          その魔力は...まさか。
        </p>
        <div class="my-6 p-4 bg-purple-900/30 border-l-4 border-purple-500 rounded italic">
          魔王様の根源に似た魔力を感知した
        </div>
      </div>
    `,
    choices: [
      { text: 'すぐに魔王学院へ向かう', next: 'scene2a', location: 'デルゾゲード魔王学院前' },
      { text: 'さらに詳しく探査する', next: 'scene2d', magicCost: 300 }
    ],
    magicCost: 200,
    location: 'ディルヘイド'
  },
  
  scene1c: {
    text: `
      <div class="space-y-4">
        <p class="text-lg leading-relaxed">
          あなたは懐から<span class="text-amber-400 font-semibold">古代の記憶結晶</span>を取り出す。これは魔王様から賜った、重要な記憶を保存する魔道具だ。
        </p>
        <p class="text-lg leading-relaxed">
          結晶に魔力を注ぎ込むと、2000年前の記憶が鮮明に蘇る。
        </p>
        <div class="my-6 p-4 bg-purple-900/30 border-l-4 border-purple-500 rounded italic">
          記憶の再生...
        </div>
        <p class="text-lg leading-relaxed">
          ―――神魔大戦の最終局面。
        </p>
        <p class="text-lg leading-relaxed">
          <span class="text-amber-400 font-bold">「ギルベア、お前には眠ってもらう」</span>
        </p>
        <p class="text-lg leading-relaxed">
          魔王アノス・ヴォルディゴード様の声。
        </p>
        <p class="text-lg leading-relaxed">
          <span class="text-amber-400 font-bold">「この戦いが終われば、世界は大きく変わる。だが、お前の創造の力は、必ず未来で必要になる」</span>
        </p>
        <p class="text-lg leading-relaxed">
          あなたは問うた。「魔王様、あなたはどうされるのですか?」
        </p>
        <p class="text-lg leading-relaxed">
          <span class="text-amber-400 font-bold">「私は...消える。いや、転生する、と言うべきか」</span>
        </p>
        <p class="text-lg leading-relaxed">
          魔王様は微笑んだ。
        </p>
        <p class="text-lg leading-relaxed">
          <span class="text-amber-400 font-bold">「心配するな。私の根源は決して消えない。いつか、どこかで、また会おう」</span>
        </p>
        <div class="my-6 p-4 bg-purple-900/30 border-l-4 border-purple-500 rounded italic">
          記憶終了
        </div>
        <p class="text-lg leading-relaxed">
          そうだった。魔王様は<span class="text-amber-400 font-semibold">転生</span>を選ばれたのだ。ならば、今この時代に...
        </p>
      </div>
    `,
    choices: [
      { text: '魔王様を探すために外へ出る', next: 'scene1a' },
      { text: '魔法で魔王様の根源を探知する', next: 'scene2d', magicCost: 300 }
    ],
    flags: { knowsAboutReincarnation: true }
  },
  
  scene2a: {
    text: `
      <div class="space-y-4">
        <p class="text-lg leading-relaxed">
          あなたは<span class="text-purple-400 font-semibold">デルゾゲード魔王学院</span>の門前に立つ。
        </p>
        <p class="text-lg leading-relaxed">
          壮麗な門には魔王の紋章が刻まれているが、どこか違和感がある。紋章の形が、わずかに異なっているのだ。
        </p>
        <p class="text-lg leading-relaxed">
          門をくぐろうとした瞬間、守衛の魔族が声をかけてきた。
        </p>
        <p class="text-lg leading-relaxed">
          <span class="text-amber-400 font-bold">「待て! 貴様、どこの...」</span>
        </p>
        <p class="text-lg leading-relaxed">
          守衛の声が震える。あなたの放つ魔力の圧が、彼を本能的に怯えさせているのだ。
        </p>
        <p class="text-lg leading-relaxed">
          <span class="text-amber-400 font-bold">「こ、この魔力...い、一体何者だ!? こ、皇族でもこれほどの...いや、それ以上...」</span>
        </p>
        <p class="text-lg leading-relaxed">
          守衛は完全に気圧されている。汗が額を伝い、膝が震えているのが見て取れる。
        </p>
        <div class="my-6 p-4 bg-purple-900/30 border-l-4 border-purple-500 rounded italic">
          守衛はあなたの規格外の魔力に恐怖している
        </div>
      </div>
    `,
    choices: [
      { text: '「私はギルベア=アレストリア。魔王様の側近だった者だ」と正直に名乗る', next: 'scene3a' },
      { text: '「見学に来ただけだ」と適当に答える', next: 'scene3b' },
      { text: '魔力を抑えて、丁寧に事情を説明する', next: 'scene3c' }
    ]
  },
  
  scene2b: {
    text: `
      <div class="space-y-4">
        <p class="text-lg leading-relaxed">
          街を歩くと、多くの魔族たちが行き交っている。しかし、2000年前の魔族とは明らかに違う。
        </p>
        <p class="text-lg leading-relaxed">
          魔力が弱々しく、何より、彼らの間に明確な<span class="text-red-400 font-semibold">差別意識</span>が存在している。
        </p>
        <p class="text-lg leading-relaxed">
          「混血の分際で、皇族様の前を横切るとは...」
        </p>
        <p class="text-lg leading-relaxed">
          「所詮は庶民。根源の質が違うのだ」
        </p>
        <p class="text-lg leading-relaxed">
          そんな会話が聞こえてくる。
        </p>
        <div class="my-6 p-4 bg-purple-900/30 border-l-4 border-purple-500 rounded italic">
          この時代の魔族社会は、血統による厳格な階級制度が敷かれているようだ
        </div>
        <p class="text-lg leading-relaxed">
          一人の老魔族が、露店で魔道具を売っている。その者は比較的魔力が強く、知識も豊富そうだ。
        </p>
        <p class="text-lg leading-relaxed">
          あなたは老魔族に近づき、話しかけた。
        </p>
        <p class="text-lg leading-relaxed">
          「この街について教えてほしい。私は長い間、眠っていたもので...」
        </p>
        <p class="text-lg leading-relaxed">
          老魔族は怪訝そうな顔をしたが、あなたの纏う強大な魔力を感じ取ると、恭しく答えた。
        </p>
        <p class="text-lg leading-relaxed">
          <span class="text-amber-400 font-bold">「おお、これは...皇族の方でしょうか。はい、この街は魔王アヴォス・ディルヘヴィア様が統治するディルヘイドでございます」</span>
        </p>
        <p class="text-lg leading-relaxed">
          「アヴォス・ディルヘヴィア...?」
        </p>
        <div class="my-6 p-4 bg-purple-900/30 border-l-4 border-purple-500 rounded italic">
          その名前には聞き覚えがない。魔王様の名は、アノス・ヴォルディゴードだったはずだ
        </div>
      </div>
    `,
    choices: [
      { text: '「アヴォス・ディルヘヴィアとは誰だ? 詳しく教えてくれ」と尋ねる', next: 'scene3d' },
      { text: '「アノス・ヴォルディゴードという名を知っているか?」と聞く', next: 'scene3e' },
      { text: 'これ以上聞かず、魔王学院へ向かう', next: 'scene2a', location: 'デルゾゲード魔王学院前' }
    ]
  },
  
  scene2c: {
    text: `
      <div class="space-y-4">
        <p class="text-lg leading-relaxed">
          あなたは<span class="text-cyan-400 font-semibold italic">隠蔽魔法＜ナーズラ＞</span>を自身にかけ、魔力を最小限に抑える。
        </p>
        <div class="my-6 p-4 bg-purple-900/30 border-l-4 border-purple-500 rounded italic">
          魔力消費: -150
        </div>
        <p class="text-lg leading-relaxed">
          街を歩きながら、この2000年で何が起きたのかを探る。
        </p>
        <p class="text-lg leading-relaxed">
          書店の前を通りかかると、店頭に<span class="text-amber-400 font-semibold">「魔王アヴォス・ディルヘヴィア伝」</span>という本が並んでいる。
        </p>
        <p class="text-lg leading-relaxed">
          「アヴォス・ディルヘヴィア...?」
        </p>
        <p class="text-lg leading-relaxed">
          その名前には全く覚えがない。
        </p>
        <p class="text-lg leading-relaxed">
          あなたは書店に入り、その本を手に取る。
        </p>
        <p class="text-lg leading-relaxed">
          内容を読むと、驚愕の事実が書かれていた。
        </p>
        <p class="text-lg leading-relaxed">
          この本によれば、<span class="text-amber-400 font-semibold">魔王アヴォス・ディルヘヴィア</span>が2000年前に勇者カノンと戦い、世界を二分したという。そして最終的に魔王が勝利し、現在の平和な世界が築かれたと。
        </p>
        <div class="my-6 p-4 bg-purple-900/30 border-l-4 border-purple-500 rounded italic">
          これは...歴史が改変されている?
        </div>
        <p class="text-lg leading-relaxed">
          魔王アノス・ヴォルディゴード様の名前は、どこにも記されていない。
        </p>
      </div>
    `,
    choices: [
      { text: '魔王学院へ向かい真相を探る', next: 'scene2a', location: 'デルゾゲード魔王学院前' },
      { text: 'さらに調査を続ける', next: 'scene3f' }
    ],
    magicCost: 150
  },
  
  scene2d: {
    text: `
      <div class="space-y-4">
        <p class="text-lg leading-relaxed">
          あなたは<span class="text-cyan-400 font-semibold italic">根源探査魔法</span>を行使する。これは魔王様から直接教わった、特別な魔法だ。
        </p>
        <div class="my-6 p-4 bg-purple-900/30 border-l-4 border-purple-500 rounded italic">
          魔力消費: -300
        </div>
        <p class="text-lg leading-relaxed">
          膨大な魔力が消費されるが、その効果は絶大だ。
        </p>
        <p class="text-lg leading-relaxed">
          あなたの<span class="text-cyan-400 font-semibold italic">創世の魔眼</span>が輝き、世界の根源の流れが視えるようになる。
        </p>
        <p class="text-lg leading-relaxed">
          そして、見つけた。
        </p>
        <p class="text-lg leading-relaxed">
          <span class="text-red-400 font-semibold">滅びの魔眼</span>を持つ、圧倒的な根源。
        </p>
        <p class="text-lg leading-relaxed">
          「魔王様...!」
        </p>
        <p class="text-lg leading-relaxed">
          その根源は紛れもなく、アノス・ヴォルディゴード様のものだ。しかし若い。肉体年齢は10代半ばといったところか。
        </p>
        <p class="text-lg leading-relaxed">
          場所は...デルゾゲード魔王学院。
        </p>
        <div class="my-6 p-4 bg-purple-900/30 border-l-4 border-purple-500 rounded italic">
          魔王アノス・ヴォルディゴードは転生し、魔王学院に在籍している!
        </div>
        <p class="text-lg leading-relaxed">
          あなたの心に、2000年ぶりの感情が溢れる。
        </p>
        <p class="text-lg leading-relaxed">
          「必ず...お会いしなければ」
        </p>
      </div>
    `,
    choices: [
      { text: 'すぐに魔王学院へ向かう', next: 'scene2a', location: 'デルゾゲード魔王学院前' },
      { text: '落ち着いて身なりを整えてから向かう', next: 'scene3g' }
    ],
    magicCost: 300,
    flags: { knowsAboutReincarnation: true }
  },
  
  scene3a: {
    text: `
      <div class="space-y-4">
        <p class="text-lg leading-relaxed">
          あなたは堂々と名乗った。
        </p>
        <p class="text-lg leading-relaxed">
          「私はギルベア=アレストリア。2000年前、魔王アノス・ヴォルディゴード様に仕えた者だ」
        </p>
        <p class="text-lg leading-relaxed">
          守衛の顔が蒼白になる。
        </p>
        <p class="text-lg leading-relaxed">
          <span class="text-amber-400 font-bold">「あ、アノス・ヴォルディゴード...? そんな名の魔王など存在しない! 魔王の名はアヴォス・ディルヘヴィア様だ!」</span>
        </p>
        <p class="text-lg leading-relaxed">
          守衛は動揺しているが、同時に怒りも含んでいる。
        </p>
        <p class="text-lg leading-relaxed">
          <span class="text-amber-400 font-bold">「貴様、魔王様を冒涜する気か!」</span>
        </p>
        <p class="text-lg leading-relaxed">
          その時、背後から落ち着いた声が響いた。
        </p>
        <p class="text-lg leading-relaxed">
          <span class="text-purple-400 font-bold">「待て。その者を通せ」</span>
        </p>
        <p class="text-lg leading-relaxed">
          振り返ると、そこには銀髪の初老の魔族が立っていた。強大な魔力を持つ、位の高い者だと分かる。
        </p>
        <p class="text-lg leading-relaxed">
          <span class="text-purple-400 font-bold">「私はエルドメード・ディティジョン。この魔王学院の教師だ。あなたの魔力...並の魔族ではない。話を聞かせてもらおうか」</span>
        </p>
        <div class="my-6 p-4 bg-purple-900/30 border-l-4 border-purple-500 rounded italic">
          魔王学院の教師エルドメードと出会った
        </div>
        <p class="text-lg leading-relaxed">
          エルドメードはあなたを学院内へと案内する。
        </p>
        <p class="text-lg leading-relaxed">
          「続きはここで話そう」
        </p>
      </div>
    `,
    choices: [
      { text: 'エルドメードについていく', next: 'custom' },
      { text: '自分で魔王アノス様を探す', next: 'custom' }
    ]
  },
  
  scene3b: {
    text: `
      <div class="space-y-4">
        <p class="text-lg leading-relaxed">
          「見学に来ただけだ」
        </p>
        <p class="text-lg leading-relaxed">
          あなたは適当に答えた。
        </p>
        <p class="text-lg leading-relaxed">
          守衛は疑わしげな目を向けるが、あなたの圧倒的な魔力に気圧されて、深くは追及できないようだ。
        </p>
        <p class="text-lg leading-relaxed">
          <span class="text-amber-400 font-bold">「そ、そうか...。ならば入学試験の受験者として登録が必要だ」</span>
        </p>
        <p class="text-lg leading-relaxed">
          守衛は怯えながらも、職務を全うしようとしている。
        </p>
        <div class="my-6 p-4 bg-purple-900/30 border-l-4 border-purple-500 rounded italic">
          魔王学院への入学を勧められた
        </div>
        <p class="text-lg leading-relaxed">
          学院内部の様子を観察すると、生徒たちは皆、魔力が弱い。2000年前の魔族の平均と比べると、驚くほど劣化している。
        </p>
        <p class="text-lg leading-relaxed">
          そして、生徒たちの間には明確な<span class="text-red-400 font-semibold">序列</span>が存在している。
        </p>
      </div>
    `,
    choices: [
      { text: '入学試験を受ける', next: 'custom' },
      { text: '「やはり入学は必要ない」と断って魔王を探す', next: 'custom' }
    ]
  },
  
  scene3c: {
    text: `
      <div class="space-y-4">
        <p class="text-lg leading-relaxed">
          あなたは意識的に魔力を抑え、穏やかな声で話しかける。
        </p>
        <p class="text-lg leading-relaxed">
          「申し訳ない。私は長い眠りから目覚めたばかりで、この時代のことをよく知らないのだ。魔王学院について教えていただけないだろうか」
        </p>
        <p class="text-lg leading-relaxed">
          守衛は少し落ち着きを取り戻したようだ。
        </p>
        <p class="text-lg leading-relaxed">
          <span class="text-amber-400 font-bold">「そ、そうでしたか。デルゾゲード魔王学院は、魔王アヴォス・ディルヘヴィア様の子孫を育成するための学院です」</span>
        </p>
        <p class="text-lg leading-relaxed">
          「魔王の...子孫?」
        </p>
        <p class="text-lg leading-relaxed">
          <span class="text-amber-400 font-bold">「はい。皇族、貴族、そして優秀な庶民が学んでいます。ただ...」</span>
        </p>
        <p class="text-lg leading-relaxed">
          守衛は言葉を濁した。
        </p>
        <p class="text-lg leading-relaxed">
          <span class="text-amber-400 font-bold">「最近、不適合者と呼ばれる生徒が入学しまして...その者は、魔王の子孫でありながら、試験で0点を取るという...」</span>
        </p>
        <div class="my-6 p-4 bg-purple-900/30 border-l-4 border-purple-500 rounded italic">
          不適合者...もしかして、それが魔王様?
        </div>
      </div>
    `,
    choices: [
      { text: '「その不適合者について詳しく教えてくれ」と尋ねる', next: 'custom' },
      { text: '学院内に入って自分で確かめる', next: 'custom' }
    ]
  },
  
  scene3d: {
    text: `
      <div class="space-y-4">
        <p class="text-lg leading-relaxed">
          「アヴォス・ディルヘヴィアとは誰だ? 詳しく教えてくれ」
        </p>
        <p class="text-lg leading-relaxed">
          老魔族は驚いた表情を浮かべる。
        </p>
        <p class="text-lg leading-relaxed">
          <span class="text-amber-400 font-bold">「ご存じないのですか? アヴォス・ディルヘヴィア様は、2000年前に勇者カノンと戦い、世界を平和に導いた偉大なる魔王様です」</span>
        </p>
        <p class="text-lg leading-relaxed">
          「...そうか」
        </p>
        <p class="text-lg leading-relaxed">
          あなたは内心で驚愕していた。歴史が完全に改変されている。
        </p>
        <p class="text-lg leading-relaxed">
          魔王アノス・ヴォルディゴード様の名前は、この時代では忘れ去られているのだ。
        </p>
        <div class="my-6 p-4 bg-purple-900/30 border-l-4 border-purple-500 rounded italic">
          歴史改変の事実を知った
        </div>
        <p class="text-lg leading-relaxed">
          「もう一つ聞きたい。デルゾゲード魔王学院とは何だ?」
        </p>
        <p class="text-lg leading-relaxed">
          <span class="text-amber-400 font-bold">「魔王様の子孫を育成する学院です。そこで魔王の転生者を見つけ出すことが、学院の目的の一つでもあります」</span>
        </p>
        <p class="text-lg leading-relaxed">
          転生者...まさか。
        </p>
      </div>
    `,
    choices: [
      { text: '魔王学院へ急ぐ', next: 'scene2a', location: 'デルゾゲード魔王学院前' },
      { text: 'さらに情報を集める', next: 'custom' }
    ],
    flags: { knowsHistoryAltered: true }
  },
  
  scene3e: {
    text: `
      <div class="space-y-4">
        <p class="text-lg leading-relaxed">
          「アノス・ヴォルディゴードという名を知っているか?」
        </p>
        <p class="text-lg leading-relaxed">
          老魔族は首を傾げる。
        </p>
        <p class="text-lg leading-relaxed">
          <span class="text-amber-400 font-bold">「いえ...聞いたことがありません。魔王様の名はアヴォス・ディルヘヴィアです」</span>
        </p>
        <p class="text-lg leading-relaxed">
          やはり。魔王様の名前は、この時代では完全に消されている。
        </p>
        <div class="my-6 p-4 bg-purple-900/30 border-l-4 border-purple-500 rounded italic">
          魔王アノス・ヴォルディゴードの名は歴史から抹消されている
        </div>
        <p class="text-lg leading-relaxed">
          あなたは礼を言い、老魔族から離れた。
        </p>
        <p class="text-lg leading-relaxed">
          「一体、誰が...何のために歴史を改変したのだ」
        </p>
        <p class="text-lg leading-relaxed">
          真相を探るには、魔王学院へ行くしかない。
        </p>
      </div>
    `,
    choices: [
      { text: '魔王学院へ向かう', next: 'scene2a', location: 'デルゾゲード魔王学院前' }
    ],
    flags: { knowsHistoryAltered: true }
  },
  
  scene3f: {
    text: `
      <div class="space-y-4">
        <p class="text-lg leading-relaxed">
          あなたは街中の図書館へ向かい、歴史書を調べ始めた。
        </p>
        <p class="text-lg leading-relaxed">
          どの本を読んでも、魔王の名は<span class="text-amber-400 font-semibold">アヴォス・ディルヘヴィア</span>と記されている。
        </p>
        <p class="text-lg leading-relaxed">
          アノス・ヴォルディゴードの名前は、どこにも見当たらない。
        </p>
        <p class="text-lg leading-relaxed">
          さらに調べると、現代の魔族社会は血統主義に支配されていることが分かった。
        </p>
        <p class="text-lg leading-relaxed">
          皇族、貴族、庶民、混血という明確な階級が存在し、純血であることが何よりも重視されている。
        </p>
        <div class="my-6 p-4 bg-purple-900/30 border-l-4 border-purple-500 rounded italic">
          2000年前の魔族社会とは大きく異なる価値観だ
        </div>
        <p class="text-lg leading-relaxed">
          「魔王様が望んだ世界は、こんなものではなかったはずだ...」
        </p>
      </div>
    `,
    choices: [
      { text: '魔王学院へ向かい、真実を確かめる', next: 'scene2a', location: 'デルゾゲード魔王学院前' }
    ],
    flags: { knowsBloodlineSystem: true }
  },
  
  scene3g: {
    text: `
      <div class="space-y-4">
        <p class="text-lg leading-relaxed">
          あなたは一度深呼吸をして、心を落ち着ける。
        </p>
        <p class="text-lg leading-relaxed">
          2000年ぶりに魔王様にお会いするのだ。身なりを整えなければ。
        </p>
        <p class="text-lg leading-relaxed">
          あなたは<span class="text-cyan-400 font-semibold italic">創造魔法</span>で、白と薄い青の長いローブを創り出す。
        </p>
        <p class="text-lg leading-relaxed">
          髪を整え、魔力を適度に抑える。
        </p>
        <div class="my-6 p-4 bg-purple-900/30 border-l-4 border-purple-500 rounded italic">
          準備が整った
        </div>
        <p class="text-lg leading-relaxed">
          「さあ、参りましょう。魔王様」
        </p>
        <p class="text-lg leading-relaxed">
          あなたは決意を胸に、デルゾゲード魔王学院へと向かった。
        </p>
      </div>
    `,
    choices: [
      { text: '魔王学院の門をくぐる', next: 'scene2a', location: 'デルゾゲード魔王学院前' }
    ]
  },
  
  custom: {
    text: `
      <div class="space-y-4">
        <p class="text-lg leading-relaxed">
          物語はここから、あなた自身の選択で進んでいきます。
        </p>
        <div class="my-6 p-4 bg-purple-900/30 border-l-4 border-purple-500 rounded italic">
          下のテキストエリアに、ギルベアとしての行動を自由に入力してください
        </div>
        <p class="text-lg leading-relaxed">
          あなたの<span class="text-cyan-400 font-semibold">創世の魔眼</span>と<span class="text-cyan-400 font-semibold">創造の力</span>を使って、この世界の真実を解き明かしましょう。
        </p>
      </div>
    `,
    choices: []
  }
};
