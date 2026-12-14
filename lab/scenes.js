// Each row has an action, identifying clues, Java project, and a separately checked Bedrock option.
const essentials='plenty',generic='market';
export const bedlinks={
 plenty:['Plenty Of Essentials','marketplace/pdp/owls-cubed/plenty-of-essentials-v1.0.0-add--on/f240f428-ed83-4c33-9178-b1111caf4d8b'],
 pegasus:['神話上の獣 Add-On','marketplace/pdp/lunar-client/mythical-beasts-add--on/c1b79488-9ca9-4e65-91de-a4978c6dabba'],
 skies:['チェイス・ザ・スカイ','article/chase-the-skies-and-vibrant-visuals-playable-today-jp'],
 bag:['バックパック 追加コンテンツ','marketplace/pdp?id=fa9abff4-e940-4a04-bb40-10f7544c5faa'],
 market:['マーケットプレイスで探す','marketplace'],base:['公式の遊び方','about-minecraft']
};
export const scenes=[
['map','画面の隅にミニマップ','地図 右上 左上 小さなマップ 現在地 方角 レーダー まるい地図 minimap','a small circular radar minimap with coordinates in a corner','xaeros-minimap',"Xaero’s Minimap",'画面の端に地形が出て、プレイヤーの向きで表示が変わる。','base','標準の地図をオフハンドに持つ方法が近いです。常時表示型の小窓とは違います。'],
['trees','木を一度で倒したい','一括破壊 木こり 木が全部 木が倒れる 原木 斧 伐採 まとめて切る','chopping a whole tree with an axe','tree-harvester-plus','Tree Harvester','しゃがみながら斧で原木を切ると、木全体を伐採できるタイプ。',generic,'「Tree Feller」「木こり」で検索。鉱石の一括採掘と木の一括伐採は別機能です。'],
['village','巨大な村が出てくる','でかい村 大きい村 巨大な街 村が豪華 村人 町 集落 城下町','a huge sprawling village of houses and villagers','ct-overhaul-village',"ChoiceTheorem’s Overhauled Village",'自然生成の村の建物や様式が増える。配布ワールドで作り込まれた街の可能性もあります。',generic,'「Villages」で検索。既存の世界に加えたい場合はワールド専用商品を除いて探してください。'],
['hp','敵の頭上にHPが見える','体力ゲージ 敵 体力表示 ハート モブ ダメージ バー health hp 残り体力','health bars above the heads of monsters','health-indicators','Health Indicators','敵の真上にゲージが追従する。画面上端で見た先の情報が変わる場合はJadeも候補。',generic,'「Health Bar」「体力表示」で検索。プレイヤー専用か、敵にも表示されるかを確認します。'],
['pegasus','ペガサスを出したい','翼 馬 羽の生えた馬 空飛ぶ馬 ユニコーン 天馬 ペガサス','a white winged horse pegasus',null,'ハッピーガスト','乗って空を飛ぶ目的ならハッピーガストが標準で使えます。ペガサスそのもののJava版候補は未確認です。','pegasus','ペガサスの登場は商品説明に記載あり。騎乗・飛行操作は未確認です。飛ぶだけなら標準のハッピーガストも選べます。'],
['shadow','水や光をリアルにしたい','影mod 光る水 シェーダー 水面 綺麗 空 リアル 反射 太陽 shader','realistic sun rays reflecting on water and shadows','iris','Iris Shaders','Irisはシェーダーを読み込むためのMOD。別途対応シェーダーパックが必要です。','skies','映像設定の「バイブラントビジュアルズ」を確認。対応機器のみ利用できます。Java版のシェーダーとは見え方が変わります。'],
['recipe','右側にアイテムの一覧が出る','レシピ 検索 インベントリ 右側 作り方 アイテム一覧 jei rei emi','inventory screen with a grid of item recipes on the right','jei','Just Enough Items','右にアイテム一覧、下に検索窓。REIやEMIにも似た表示があります。','base','標準のレシピ本を使うか、当サイトのアイテム図鑑で作り方を検索できます。'],
['block','見たブロックの名前を表示','上部 名前 どのmod ツールチップ 表示 視線 jade waila','a small information tooltip describing a block at the top of the screen','jade','Jade','照準を当てた物の情報が画面上部で切り替わります。',essentials,'情報HUDを含むアドオンが候補です。表示対象は導入前に確認してください。'],
['gears','歯車で工場を動かす','工業 自動化 回転 機械 ベルトコンベア 水車 風車 create','mechanical factory with cogs gears and conveyor belts','create','Create','回転する軸と歯車で動力を伝える機械が特徴です。',generic,'「Machinery」「Factory」で検索。Createと同じ部品や回路の互換性は未確認です。'],
['pack','リュックに荷物を入れる','バックパック カバン 背負う バッグ 持ち物 増やす','a player wearing a large backpack','travelersbackpack',"Traveler’s Backpack",'背負うタイプの追加収納。タンクや寝袋の有無が手がかりです。','bag','バックパックを追加する候補です。収納できる数と死亡時の挙動は商品ごとに確認してください。'],
['lights','松明を持つだけで明るい','手持ち 光源 明かり たいまつ ダイナミックライト 洞窟 暗い','a torch in the players hand illuminating a dark cave','lambdynamiclights','LambDynamicLights','歩くと周囲の光も移動。見た目の明るさと湧き対策は別です。',essentials,'動く光源のヘルメットが代替候補。手に持つ松明とは装備方法が違います。'],
['warp','石碑でワープする','ウェイストーン 移動 テレポート 瞬間移動 拠点 石の塔','a carved glowing stone teleportation monument','waystones','Waystones','登録した石碑を使って拠点を行き来します。',essentials,'ウェイストーンを含む追加コンテンツが候補です。移動条件を確認してください。'],
['grave','死亡地点にお墓が残る','墓石 ロスト 死んだ 持ち物 回収 墓 死亡','a gravestone on the ground marking a death location','gravestone-mod','Gravestone Mod','死亡地点に墓石が生成されるタイプ。死亡座標を示す標識だけのMODもあります。',essentials,'墓石を含むアドオンが候補です。持ち物を失わない設定とは挙動が違います。'],
['terrain','見たことのない絶景を探す','バイオーム 峡谷 地形 新しい山 大自然 火山 桜 景色','unusual biomes with towering cliffs colorful mountains and valleys','terralith','Terralith','地形とバイオームを追加。新しい世界で生成を確認するのがおすすめです。',generic,'「Biomes」「Terrain」で検索。地形を追加するタイプか、専用ワールドかを確認してください。'],
['food','鍋とまな板で料理する','農業 作物 新しい食べ物 キッチン 調理 レストラン 包丁','a kitchen with cooking pot and cutting board vegetables','farmers-delight',"Farmer’s Delight",'鍋やまな板を使い、食材を加工します。',generic,'「Cooking」「Kitchen」で検索。装飾だけの家具か、実際に料理できるかがポイント。'],
['ruins','大きなダンジョンや城を探検','攻略 迷宮 大きな建物 城塞 遺跡 ダンジョン 要塞','a giant fantasy dungeon fortress with tall towers','when-dungeons-arise','When Dungeons Arise','大きな構造物が自然生成される冒険向けの候補。','base','標準のトライアルチャンバーも探索できます。見た目が同一の城は未確認です。'],
['zoom','キーを押すと遠くが拡大する','望遠鏡 ズーム 拡大 遠くを見る zoom','a magnified zoomed view through a spyglass','zoomify','Zoomify','手に道具を持たずに視野が狭くなるタイプ。','base','銅インゴットとアメジストの欠片で望遠鏡を作ると、アイテムで拡大できます。'],
['range','地平線の先まで見える','遠景 描画距離 遠くまで見える チャンク 遠い山 lod','very distant landscape with a horizon of mountains','distanthorizons','Distant Horizons','遠くの地形を簡略化して表示。描画距離とシミュレーション距離は異なります。','base','映像設定から描画距離を調整できます。機器ごとの上限があり、同等の遠景描画は未確認です。'],
['ride','チェストや動物を持ち上げる','運ぶ 担ぐ 抱える 持ち運び 豚 牛 carry','a player carrying a chest or animal in their arms','carry-on','Carry On','両手でブロックや動物を運ぶ動作が特徴です。','base','荷物はシュルカーボックス、動物はリードやボートで運ぶ方法があります。'],
['hunger','食べる前に回復量を確認','満腹度 空腹 隠し満腹度 食事 もも肉 食料','food and hunger icons next to the health bar','appleskin','AppleSkin','食べ物を選ぶと空腹ゲージの増加量が分かるタイプ。',generic,'「Food HUD」で検索。隠し満腹度が表示できるかは個別に確認してください。'],
['train','自作の列車を走らせる','鉄道 電車 機関車 線路 蒸気機関車 列車','steam train locomotive on railway tracks','create-steam-n-rails',"Create: Steam ’n’ Rails",'Createの鉄道を拡張する候補。前提MODと対応版を配布元で確認。','base','標準レールとトロッコで路線を作れます。車体そのものの再現は別途確認が必要です。'],
['sleep','どこでも寝袋で寝る','寝る キャンプ リスポーン地点 ハンモック 寝袋','camping sleeping bag or hammock between trees','comforts','Comforts','リスポーン地点を変えずに夜を過ごす寝袋などが特徴。',generic,'「Camping」で検索。寝る機能やリスポーン位置への影響を確認してください。'],
['voice','近くの友達とだけ通話','ボイスチャット 距離 声 話す マイク 近づく proximity','voice chat microphone and speaker icons','simple-voice-chat','Simple Voice Chat','プレイヤーとの距離で声が変わるタイプ。サーバー側の設定も確認が必要です。',generic,'同じ機能は未確認。チャットや、利用できる本体の通話機能も選択肢です。'],
['sort','チェストを自動で整理','倉庫 ソート 整頓 インベントリ 並べ替え 一括収納','sorted inventory with rows of identical item stacks','inventory-profiles-next','Inventory Profiles Next','整理ボタンやショートカットでアイテムを並べ替えるタイプです。','base','ホッパーとコンパレーターを使って種類別の自動仕分け機を作る方法があります。']
];
