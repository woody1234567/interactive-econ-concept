export interface ChapterMeta {
  number: number
  part: string
  titleZh: string
  titleEn: string
  description: string
  status: 'available' | 'coming-soon'
  estimatedMinutes?: number
  interactiveCount?: number
}

export const CHAPTERS: ChapterMeta[] = [
  {
    number: 1,
    part: 'Part I: 導論 (Introduction)',
    titleZh: '經濟學十大原理',
    titleEn: 'Ten Principles of Economics',
    description: '透過效率與公平大餅、大學機會成本計算機、邊際決策與誘因模擬、政策分類挑戰及總體複利與短期權衡圖表，全面掌握經濟學十大核心原理。',
    status: 'available',
    estimatedMinutes: 35,
    interactiveCount: 6
  },
  {
    number: 2,
    part: 'Part I: 導論 (Introduction)',
    titleZh: '像經濟學家一樣思考',
    titleEn: 'Thinking Like an Economist',
    description: '透過假設模擬、循環流程圖 1 美元旅程、外凸 PPF 與科技外移圖表、實證與規範挑戰、經濟學家共識探索及圖表斜率與因果陷阱，掌握經濟學方法論。',
    status: 'available',
    estimatedMinutes: 40,
    interactiveCount: 7
  },
  {
    number: 3,
    part: 'Part I: 導論 (Introduction)',
    titleZh: '相互依存與貿易利得',
    titleEn: 'Interdependence and the Gains from Trade',
    description: '透過 Frank 與 Rose 的寓言、PPF 動態圖表與貿易價格區間，深入理解絕對利益與比較利益如何讓雙方都獲利。',
    status: 'available',
    estimatedMinutes: 35,
    interactiveCount: 6
  },
  {
    number: 4,
    part: 'Part II: 市場如何運作 (How Markets Work)',
    titleZh: '供給與需求的市場力量',
    titleEn: 'The Market Forces of Supply and Demand',
    description: '透過個人與市場供需水平加總、香菸政策對照、剩餘與短缺自動調整模擬、比較靜態三步驟與供需變動九宮格及災後漲價機制，完整掌握供需模型。',
    status: 'available',
    estimatedMinutes: 40,
    interactiveCount: 7
  },
  {
    number: 5,
    part: 'Part II: 市場如何運作 (How Markets Work)',
    titleZh: '彈性與其應用',
    titleEn: 'Elasticity and Its Application',
    description: '透過中點法計算機、五種需求與供給曲線光譜、總收益面積拔河、線性需求倒 U 收益曲線、所得與交叉彈性、產能瓶頸及小麥／OPEC／反毒三大經典應用，全面掌握彈性分析。',
    status: 'available',
    estimatedMinutes: 40,
    interactiveCount: 6
  },
  {
    number: 6,
    part: 'Part II: 市場如何運作 (How Markets Work)',
    titleZh: '供給、需求與政府政策',
    titleEn: 'Supply, Demand, and Government Policies',
    description: '透過價格上限與加油站排隊危機、租金管制短期與長期對比、最低工資勞動市場模擬、補貼替代方案、租稅等價性楔子與雙彈性租稅歸宿實驗室，全面剖析政府政策對市場的影響。',
    status: 'available',
    estimatedMinutes: 40,
    interactiveCount: 6
  },
  {
    number: 7,
    part: 'Part III: 市場與福利 (Markets and Welfare)',
    titleZh: '消費者、生產者與市場效率',
    titleEn: 'Consumers, Producers, and the Efficiency of Markets',
    description: '透過貓王黑膠拍賣、降價與漲價剩餘面積拆解、油漆工逆向競標、仁慈社會規劃者總剩餘模擬，以及智慧停車、器官市場與市場失靈分析，深入掌握福利經濟學。',
    status: 'available',
    estimatedMinutes: 40,
    interactiveCount: 6
  },
  {
    number: 8,
    part: 'Part III: 市場與福利 (Markets and Welfare)',
    titleZh: '應用：課稅的代價',
    titleEn: 'Application: The Costs of Taxation',
    description: '透過租稅楔子與 A–F 福利面積拆解、Joe 與 Jane 清潔交易沙盒、雙彈性無謂損失與勞動稅之辯、平方法則與拉弗曲線三圖連動，以及富人稅與成長論戰，全面掌握課稅的效率代價。',
    status: 'available',
    estimatedMinutes: 35,
    interactiveCount: 6
  },
  {
    number: 9,
    part: 'Part III: 市場與福利 (Markets and Welfare)',
    titleZh: '應用：國際貿易',
    titleEn: 'Application: International Trade',
    description: '透過孤島國世界價格與比較利益互動圖、出口國與進口國 A–D 剩餘拆解、關稅與進口配額（含 VER）無謂損失實驗室、五大限制貿易論點公聽會攻防、WTO 多邊政治力與神祕發明家寓言，全面掌握國際貿易福利分析。',
    status: 'available',
    estimatedMinutes: 40,
    interactiveCount: 6
  },
  {
    number: 10,
    part: 'Part IV: 公共部門經濟學 (The Economics of the Public Sector)',
    titleZh: '外部性',
    titleEn: 'Externalities',
    description: '透過造紙廠戴奧辛與生活外部性分類、煉鋁／教育／社區劇院社會最適實驗室、快樂谷許可證交易與矯正稅等價雙面板、寇斯定理談判桌及胡村 Zlurp 福利實戰，全面掌握外部性與市場失靈對策。',
    status: 'available',
    estimatedMinutes: 40,
    interactiveCount: 6
  },
  {
    number: 11,
    part: 'Part IV: 公共部門經濟學 (The Economics of the Public Sector)',
    titleZh: '公共財與共有資源',
    titleEn: 'Public Goods and Common Resources',
    description: '透過排他性與敵對性四象限互動分類與動態邊界轉換、小鎮煙火搭便車與室友租片模擬、紅綠燈成本效益與統計生命價值計算機、維克南湖泊共有財悲劇矯正稅模擬，以及尖峰擁擠定價與牛象產權之謎，全面掌握公共財與共有資源。',
    status: 'available',
    estimatedMinutes: 40,
    interactiveCount: 6
  },
  {
    number: 12,
    part: 'Part IV: 公共部門經濟學 (The Economics of the Public Sector)',
    titleZh: '稅制的設計',
    titleEn: 'The Design of the Tax System',
    description: '透過百年政府收支與高齡化財政模擬、披薩無謂損失與 40 年複利對照、邊際與平均稅率及定額稅計算機、受益與量能原則及五等分位分布、企業稅蒼蠅紙謬誤與效率公平歷史鐘擺，全面掌握稅制設計核心。',
    status: 'available',
    estimatedMinutes: 40,
    interactiveCount: 6
  },
  {
    number: 13,
    part: 'Part V: 廠商行為與產業組織 (Firm Behavior and the Organization of Industry)',
    titleZh: '生產成本',
    titleEn: 'The Costs of Production',
    description: '透過餅乾工廠經濟與會計利潤對照、短期生產函數與總成本斜率連動、咖啡店四曲線與 GPA 類比、定額稅與從量稅移位實驗室，以及汽車工廠短期長期包絡線與別針工廠規模經濟，完整掌握生產成本模型。',
    status: 'available',
    estimatedMinutes: 40,
    interactiveCount: 6
  },
  {
    number: 14,
    part: 'Part V: 廠商行為與產業組織 (Firm Behavior and the Organization of Industry)',
    titleZh: '競爭市場中的廠商',
    titleEn: 'Firms in Competitive Markets',
    description: '透過加油站與自來水公司市場勢力對照、酪農場邊際決策與 MC 供給線推導、短期歇業與沉沒成本生活沙盒、市場水平加總與零經濟利潤拆解，以及需求衝擊三階段劇場與油漆工成本階梯，全面掌握完全競爭市場。',
    status: 'available',
    estimatedMinutes: 40,
    interactiveCount: 6
  },
  {
    number: 15,
    part: 'Part V: 廠商行為與產業組織 (Firm Behavior and the Organization of Industry)',
    titleZh: '獨佔',
    titleEn: 'Monopoly',
    description: '透過進入障礙與自來水管網自然獨佔模擬、水廠產量與價格效果拆解、獨佔定價二步驟與專利藥案例、無謂損失與競租分析、出版社差別定價寓言，以及自然獨佔管制兩難與四大公共政策，全面掌握獨佔經濟學。',
    status: 'available',
    estimatedMinutes: 45,
    interactiveCount: 6
  },
  {
    number: 16,
    part: 'Part V: 廠商行為與產業組織 (Firm Behavior and the Organization of Industry)',
    titleZh: '獨占性競爭',
    titleEn: 'Monopolistic Competition',
    description: '透過書店小說謎題與四大市場決策樹、N 家廠商動態進出與相切均衡模擬、超額產能與價格加價雙面板對照、進入外部性天平、眼鏡自然實驗與穀片品質訊號模擬器，以及品牌聲譽與三種市場總比較，全面掌握獨占性競爭。',
    status: 'available',
    estimatedMinutes: 40,
    interactiveCount: 6
  },
  {
    number: 17,
    part: 'Part V: 廠商行為與產業組織 (Firm Behavior and the Organization of Industry)',
    titleZh: '寡占市場',
    titleEn: 'Oligopoly',
    description: '透過傑克與吉兒雙占水井互動圖、N 家寡占收斂與產量／價格效果天平、四大囚徒困境 2×2 矩陣分析器、重複賽局與以牙還牙實戰沙盒，以及反托拉斯法與維持轉售價格／掠奪性定價／搭售三大爭議實驗室，全面掌握寡占與賽局理論。',
    status: 'available',
    estimatedMinutes: 40,
    interactiveCount: 6
  },
  {
    number: 18,
    part: 'Part VI: 勞動市場經濟學 (The Economics of Labor Markets)',
    titleZh: '生產要素市場',
    titleEn: 'The Markets for the Factors of Production',
    description: '透過工程師與加油員薪資之謎、蘋果衍生需求雙市場、果園生產函數與 VMPL 最適僱用實驗室、工作與休閒機會成本、生產力與實質薪資歷史實證、獨買對照，以及颶風採果梯與黑死病跨要素連動模擬，全面掌握新古典分配理論。',
    status: 'available',
    estimatedMinutes: 40,
    interactiveCount: 6
  },
  {
    number: 19,
    part: 'Part VI: 勞動市場經濟學 (The Economics of Labor Markets)',
    titleZh: '所得與歧視',
    titleEn: 'Earnings and Discrimination',
    description: '透過海灘巡查與清潔員補償性工資雙市場模擬、技能溢酬與大學投資報酬率計算機、人力資本 vs. 學歷訊號政策模擬、超級巨星檢測器、高於均衡工資失業圖，以及履歷田野實驗與利潤動機動態演化模擬，全面剖析薪資差異與歧視經濟學。',
    status: 'available',
    estimatedMinutes: 40,
    interactiveCount: 6
  },
  {
    number: 20,
    part: 'Part VI: 勞動市場經濟學 (The Economics of Labor Markets)',
    titleZh: '所得不均與貧窮',
    titleEn: 'Income Inequality and Poverty',
    description: '透過家庭五等分位歷史演變與全球 25 國差距比較、貧窮線走勢與 15 倍縮至 2.1 倍量測修正、生命週期與柳橙霜害平滑模擬、功利主義漏水桶與三大政治哲學沙盒、負所得稅與最低工資彈性圖，以及有效邊際稅率貧窮陷阱與跨國稅制悖論，全面剖析所得分配與反貧窮政策。',
    status: 'available',
    estimatedMinutes: 40,
    interactiveCount: 6
  },
  {
    number: 21,
    part: 'Part VII: 進階專題研究 (Topics for Further Study)',
    titleZh: '消費者選擇理論',
    titleEn: 'The Theory of Consumer Choice',
    description: '透過預算限制線即時模擬、無異曲線與邊際替代率探測、完全替代／互補偏好光譜、相切最適點與需求曲線雙圖連動、所得與替代效果兩步驟分解、季芬財實驗室，以及凱莉勞動供給與索爾跨期儲蓄應用，全面掌握消費者選擇理論。',
    status: 'available',
    estimatedMinutes: 45,
    interactiveCount: 6
  },
  {
    number: 22,
    part: 'Part VII: 進階專題研究 (Topics for Further Study)',
    titleZh: '個體經濟學的前沿',
    titleEn: 'Frontiers of Microeconomics',
    description: '透過委託代理與道德風險實驗室、二手車檸檬市場與車險自負額篩選、孔多塞投票循環與波達 IIA 逆轉、中位數選民兩黨競選、左位數里程斷崖，以及最後通牒賽局與跨期承諾儲蓄，全面探索不對稱資訊、政治經濟學與行為經濟學三大前沿。',
    status: 'available',
    estimatedMinutes: 40,
    interactiveCount: 6
  },
  {
    number: 23,
    part: 'Part VIII: 總體經濟學的數據 (The Data of Macroeconomics)',
    titleZh: '衡量一國的所得',
    titleEn: "Measuring a Nation's Income",
    description: '透過循環流程與個體／總體分類、GDP 定義七關鍵字檢核與附加價值／五大所得瀑布、Y = C + I + G + NX 結構與進口抵銷記帳沙盒、熱狗漢堡實質與名目 GDP 雙圖連動、長期成長與景氣衰退時間軸，以及四大盲點測試、跨國生活品質散佈圖與超越 GDP 福祉指數，全面掌握國民所得衡量。',
    status: 'available',
    estimatedMinutes: 40,
    interactiveCount: 6
  },
  {
    number: 24,
    part: 'Part VIII: 總體經濟學的數據 (The Data of Macroeconomics)',
    titleZh: '衡量生活成本',
    titleEn: 'Measuring the Cost of Living',
    description: '透過 CPI 五步驟與家庭購物籃權重甜甜圈圖、蘋果水梨替代偏誤與三大偏誤挑戰、CPI 與 GDP 平減指數雙軌對決、Babe Ruth 與影史票房跨時空換算、COLA 指數化，以及 Sally 的 DVD 購買力與未預期通膨借貸沙盒，全面掌握物價指數與通膨校正。',
    status: 'available',
    estimatedMinutes: 40,
    interactiveCount: 6
  },
  {
    number: 25,
    part: 'Part IX: 長期實質經濟 (The Real Economy in the Long Run)',
    titleZh: '生產與成長',
    titleEn: 'Production and Growth',
    description: '透過 13 國百年成長排行榜與 70 法則複利賽跑、魯賓遜孤島與規模報酬不變生產函數、資本報酬遞減與追趕效應模擬、外人投資 GDP/GNP 拆解、五大公共政策工具箱，以及馬爾薩斯／資本稀釋／克雷默人口假說，全面掌握長期經濟成長引擎。',
    status: 'available',
    estimatedMinutes: 45,
    interactiveCount: 6
  },
  {
    number: 26,
    part: 'Part IX: 長期實質經濟 (The Real Economy in the Long Run)',
    titleZh: '儲蓄、投資與金融體系',
    titleEn: 'Saving, Investment, and the Financial System',
    description: '透過金融體系地圖與債券定價模擬、股市指標與指數基金複利對照、封閉經濟體儲蓄投資恆等式與生活分類挑戰、可貸資金市場均衡與三人校園借貸沙盒、三大財政政策與排擠效果實驗室，以及百年國債軌跡與金融危機六階段骨牌，全面掌握金融市場如何協調儲蓄與投資。',
    status: 'available',
    estimatedMinutes: 40,
    interactiveCount: 6
  },
  {
    number: 27,
    part: 'Part IX: 長期實質經濟 (The Real Economy in the Long Run)',
    titleZh: '財務金融的基本工具',
    titleEn: 'The Basic Tools of Finance',
    description: '透過現值折現與百萬樂透計算機、七十法則複利雙軌比較、凹形效用函數與保險資訊不對稱分類、持股分散風險與股債配置前緣、股利折現合理價模型，以及隨機漫步、5,000 人擲硬幣與效率市場思辨，全面掌握財務金融核心工具。',
    status: 'available',
    estimatedMinutes: 40,
    interactiveCount: 6
  },
  {
    number: 28,
    part: 'Part IX: 長期實質經濟 (The Real Economy in the Long Run)',
    titleZh: '失業',
    titleEn: 'Unemployment',
    description: '透過成人人口三分法計算機與男女勞參率趨勢、自然與循環失業走勢及 U-1～U-6 低度就業階梯、失業期間悖論模擬器、部門移動與失業保險權衡、最低工資勞動剩餘圖、工會雙部門外溢效應及福特日薪五美元效率工資模型，全面掌握失業衡量與長期成因。',
    status: 'available',
    estimatedMinutes: 45,
    interactiveCount: 7
  },
  {
    number: 29,
    part: 'Part X: 長期的貨幣與物價 (Money and Prices in the Long Run)',
    titleZh: '貨幣制度',
    titleEn: 'The Monetary System',
    description: '透過餐廳紙鈔與黃金篩選器、M1/M2 貨幣存量與流動性光譜、央行架構與公開市場操作、部分準備 T 字帳與貨幣乘數、銀行資本槓桿放大器、四大貨幣政策工具、Elmendyn 小鎮擠兌控制模擬及聯邦資金利率供需圖，全面掌握貨幣制度。',
    status: 'available',
    estimatedMinutes: 45,
    interactiveCount: 7
  },
  {
    number: 30,
    part: 'Part X: 長期的貨幣與物價 (Money and Prices in the Long Run)',
    titleZh: '貨幣成長與通貨膨脹',
    titleEn: 'Money Growth and Inflation',
    description: '透過 5 美分冰淇淋複利與跨國通膨光譜、雙縱軸貨幣市場均衡與直升機撒錢、古典二分法與貨幣中立分類挑戰、披薩流通速度與數量方程式、四國惡性通膨與通膨稅、費雪效果、預期通膨代價、稅制指數化扭曲及《綠野仙蹤》銀本位解碼，全面掌握貨幣成長與通貨膨脹。',
    status: 'available',
    estimatedMinutes: 50,
    interactiveCount: 10
  },
  {
    number: 31,
    part: 'Part XI: 開放經濟的總體經濟學 (The Macroeconomics of Open Economies)',
    titleZh: '開放經濟體總體經濟學：基本概念',
    titleEn: 'Open-Economy Macroeconomics: Basic Concepts',
    description: '透過商品貿易與服務業新出口、NCO = NX 四路徑追蹤、儲蓄投資與三大貿易逆差歷史診斷、名目與實質匯率比價天平、購買力平價與德國惡性通膨實證，以及 12 國大麥克指數分析，全面掌握開放經濟體核心概念。',
    status: 'available',
    estimatedMinutes: 45,
    interactiveCount: 7
  },
  {
    number: 32,
    part: 'Part XI: 開放經濟的總體經濟學 (The Macroeconomics of Open Economies)',
    titleZh: '開放經濟的總體經濟理論',
    titleEn: 'A Macroeconomic Theory of the Open Economy',
    description: '透過可貸資金與外匯雙市場基礎、PPP 水平需求特例、三圖連動同時均衡沙盒、政府預算赤字與雙赤字五步驟推演、進口配額與出口補貼悖論及資本外逃與強勢貨幣思辨，全面掌握開放經濟總體模型。',
    status: 'available',
    estimatedMinutes: 40,
    interactiveCount: 6
  },
  {
    number: 33,
    part: 'Part XII: 短期經濟波動 (Short-Run Economic Fluctuations)',
    titleZh: '總合需求與總合供給',
    titleEn: 'Aggregate Demand and Aggregate Supply',
    description: '透過三合一景氣波動時間軸與投資放大器、貨幣面紗長短期對比、AD 負斜率三大傳導鏈與移動實驗室、垂直 LRAS 與跨十年成長通膨、SRAS 三大理論與預期物價沙盒，以及大蕭條／金融海嘯與停滯性通膨政策兩難模擬，全面掌握 AD-AS 模型。',
    status: 'available',
    estimatedMinutes: 50,
    interactiveCount: 8
  },
  {
    number: 34,
    part: 'Part XII: 短期經濟波動 (Short-Run Economic Fluctuations)',
    titleZh: '貨幣與財政政策對總合需求的影響',
    titleEn: 'The Influence of Monetary and Fiscal Policy on Aggregate Demand',
    description: '透過流動性偏好貨幣市場均衡、物價與貨幣供給雙圖連動、利率目標與零利率下限實驗室、航太採購支出乘數瀑布、排擠效果與減稅比較，以及政策時間落差與自動穩定器模擬，全面掌握短期總體需求調控。',
    status: 'available',
    estimatedMinutes: 45,
    interactiveCount: 7
  },
  {
    number: 35,
    part: 'Part XII: 短期經濟波動 (Short-Run Economic Fluctuations)',
    titleZh: '通貨膨脹與失業之間的短期權衡',
    titleEn: 'The Short-Run Trade-off between Inflation and Unemployment',
    description: '透過痛苦指數與 AD-AS 菲利浦曲線雙圖連動、長期垂直曲線與自然失業率政策、預期通膨移位模擬、石油供給衝擊與停滯性通膨兩難、犧牲比率與央行公信力，以及 1961–2012 五大歷史軌跡巡禮，全面掌握通膨與失業的短期與長期關係。',
    status: 'available',
    estimatedMinutes: 45,
    interactiveCount: 7
  },
  {
    number: 36,
    part: 'Part XIII: 結語與總體思辨 (Final Thoughts)',
    titleZh: '總體經濟政策的六大辯論',
    titleEn: 'Six Debates over Macroeconomic Policy',
    description: '透過政策時滯景氣波形、支出與減稅乘數及 AD-AS 移位、時間不一致性菲利浦曲線賽局、反通膨犧牲率與負實質利率、20 年國債永續性與跨世代重分配、45 年複利稅負侵蝕與國民儲蓄拔河，全面思辨六大總體政策爭議。',
    status: 'available',
    estimatedMinutes: 45,
    interactiveCount: 7
  }
]
