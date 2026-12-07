# 王城決戦 Unity版

`Assets/Scenes/Game.unity` がUnity版の開始シーンです。聖櫃の姫のタイトル画面からホームへ進み、出撃カードのHP・攻撃・射程を確認して、敵AIとの対戦を開始できます。対戦では手札を自陣へドラッグするか、手札と配置先を順に選んで出撃させます。

Unity Hubでこのプロジェクトを Unity 6.3.29f1 で開き、「王城決戦 → Unity版を開く」を選びます。タイトル・ホーム・対戦HUDはHierarchyのCanvasで編集できます。配布ZIPの `OujouKessen.exe` からもプレイできます。

「王城決戦 → Unity版のWindowsビルド」、またはPowerShellの `Tools/Build-Windows.ps1` で、`Build/UnityEdition/OujouKessen.exe` を生成できます。

## モーション比較シーン

元の盤面と砦を使い、剣士・弓兵・鉄壁の巨兵が移動し、敵AIと戦う試作です。対戦を開始すると両陣営が自動で出撃します。カードを選び、自陣をクリックまたはタップすると手動で配置できます。自陣の最初の手動配置で、自陣側の自動出撃は止まります。

起動時は「ボーン＋IK」で表示します。盤面下のモーションボタンを押すと、「変更前」「旧モーション」「ボーン＋IK」が切り替わります。一時停止して切り替えると、同じ盤面の姿勢を比較できます。

ボーン＋IKでは、腰、胸、脚、腕、武器をUnityのTransformで動かします。すねと靴を別の関節にし、接地している足の位置と角度を固定します。剣士は剣先を下げて移動し、振り抜いてから低い姿勢に戻ります。弓兵は両腕で弓と弦を扱い、発射後に弦と引き手が戻ります。鉄壁の巨兵は槌の柄を両手で握って振り、低い位置で受け止めてから構え直します。

### 比較版をWindowsで開く

配布ZIPを展開し、`OujouKessenComparison.exe` を実行すると対戦が始まります。

編集する場合は、Unity Hubでサインインし、設定の「Licenses」でUnity Personalを有効にします。Unity Hubの「Projects」からこのフォルダを追加し、Unity 6.3.29f1で開きます。

Unityのメニューから「王城決戦 → 比較用の盤面を開く」を選び、再生ボタンを押します。「王城決戦 → 比較用Windows版を作成」を選ぶと、`Build/Windows/OujouKessenComparison.exe` が出力されます。PowerShellからは `Tools/Build-Windows.ps1 -Comparison` で同じ処理を実行できます。

[Unity公式のライセンス手順](https://docs.unity.com/en-us/hub/manage-license)

## 以前の比較をブラウザで見る

[ブラウザの比較画面](WebComparison/比較を見る.html)を開くと、C#の対戦から書き出した32秒の映像を再生できます。一時停止や再生位置の調整を使って、同じ場面の動きを比較できます。

ブラウザ比較はボーン＋IKを追加する前に収録したリプレイを描画します。Unity試作は対戦処理と描画を行います。表示するフレーム時間は各環境の計測値です。ブラウザはWindowsのChromeで390×844の表示を確認しました。

Unity 6000.3.29f1で再ビルドし、同じWindows PCでカード配置後の「×」、一時停止中の Alt+F4、計測後の自動終了を確認しました。いずれも終了コードは0でした。 [Unityの修正履歴](https://unity.com/releases/editor/whats-new/6000.3.29f1)
