# クラッシュ・ロワイヤルの対戦設計メモ

2026年11月29日に、Supercellの公式資料と公式大会の映像を調査した。基本の1対1と、公式世界大会決勝の第1ゲームを対象にした。映像はミュートで再生し、4分43秒から5分1秒前後の盤面を確認した。 [公式世界大会決勝の第1ゲーム](https://www.youtube.com/watch?v=h3xKF0jhaXg&t=283s)

## キャラクターの動き

- 左右の橋が進軍方向を読み取る目印になる。確認区間では左側の橋付近から敵タワーにかけてユニットが集まり、対岸に残る射撃ユニットと接近していくユニットの位置の差が見える。配置地点に出る小さな円形の表示と、攻撃が当たる地点のエフェクトも、盤面のどこで何が起きたかを伝えている。 [公式決勝の左レーンの交戦](https://www.youtube.com/watch?v=h3xKF0jhaXg&t=289s)
- 公式の調整情報では、初撃までの時間、突撃に必要な移動距離、弾の飛ぶ速さ、範囲攻撃の半径を別々に扱っている。王城決戦でも、歩行を遅くする調整と、構え・着弾・攻撃後の戻りを読みやすくする調整は個別に確認できる。 [突撃距離と初撃の公式調整](https://supercell.com/en/games/clashroyale/blog/release-notes/october-balance-changes-2/) · [弾速と攻撃範囲の公式調整](https://supercell.com/en/games/clashroyale/blog/release-notes/april26-balance-changes/)

## カードと対戦の仕組み

| 例 | 対戦中に見る点 |
|---|---|
| ホグライダー、ロイヤルジャイアント、ゴーレム | 建物を優先する攻城役。進軍を止めるために、相手が建物を出せるかが重要になる。 [公式の1対1ガイド](https://support.supercell.com/clash-royale/en/articles/1v1-battle-2.html) |
| ゴブリンバレルとローリングウッド | 前者は出撃地点を選べる攻め、後者は複数の小型ユニットを処理できる呪文。公式ガイドは消費差を利用する防衛例としてこの組み合わせを説明している。 [公式の1対1ガイド](https://support.supercell.com/clash-royale/ja/articles/1v1-battle-2.html) |
| テスラ、タワープリンセス | テスラは戦場に置く防衛建物。タワープリンセスはデッキ8枚とは別枠で、左右のタワーの攻撃を担当する。 [テスラの公式調整](https://supercell.com/en/games/clashroyale/blog/news/july-balance-changes/) · [公式タワーユニットガイド](https://support.supercell.com/clash-royale/ja/articles/tower-troops-4.html) |
| 進化スケルトンなど | カードを一定回数使うと進化形を出せる。専用の表示が埋まることで、その進行が分かる。 [公式カード進化ガイド](https://support.supercell.com/clash-royale/en/articles/card-evolution-8.html) |

デッキは8枚で、通常のカード循環では使ったカードが他の4枚を使うと戻る。エリクサーは時間で回復し、通常バトルでは3分目から2倍、延長5分目には3倍になる。後方から進軍させて次の出撃コストを貯めることや、別のレーンから攻めて相手に防衛コストを使わせることが戦術になる。 [公式の1対1ガイド](https://support.supercell.com/clash-royale/ja/articles/1v1-battle-2.html) · [公式エリクサーガイド](https://support.supercell.com/clash-royale/en/articles/elixir.html)

## 対戦UIと王城決戦への適用

公式配信では盤面を中央に大きく置き、到達ルートとタワーHPを盤面内、タイマーとエリクサー倍率を盤面の端、カードとエリクサーを上下に配置している。上下両陣営のカード列や使用枚数は配信で見た表示なので、プレイヤー向けの手札表示と区別して記録した。 [公式決勝の延長戦開始](https://www.youtube.com/watch?v=h3xKF0jhaXg&t=283s)

王城決戦では、出撃を判断する情報を手札の近くに置いた。各カードのゲージは必要マナまでの進み具合、ロードのゲージはマナと再使用待ちの両方を示す。盤面の空間を使い続けられるよう、ゲージはカード絵と名前の間、ロードは絵の下に収めた。カード一覧とデッキでは、主な用途が見えるようにアイコンと日本語を併記した。
