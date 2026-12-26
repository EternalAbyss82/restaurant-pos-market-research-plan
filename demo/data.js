// The made-up restaurant the demo runs on: its settings, menu, floor and opening scene.
//
// Change this file to try your own menu. Prices are in cents. The Japanese and Chinese
// names are a first draft, so have a cook correct them before you show a ticket to a kitchen.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DEMO_DATA = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  return {
    restaurant: {
      name: 'Demo Sushi House',
      // The demo clock always starts at this time, so the floor looks the same on every visit.
      clock: { hour: 18, minute: 42 },
      // Denver's combined tax on a restaurant meal, from the plan: 8.0%. In hundredths of a percent.
      taxBp: 800,
      tipPercents: [18, 20, 22],
      // What a card payment costs the restaurant. The plan's offer is cost plus 0.30% and 10 cents.
      // 1.90% is the plan's estimate of what banks and card networks take. The real figure depends on the card.
      fees: { networkBp: 190, ourBp: 30, ourFixed: 10 },
      // An example split of the day's tips. Each restaurant writes its own.
      tipPool: [
        { who: 'Servers', share: 70 },
        { who: 'Sushi chefs', share: 20 },
        { who: 'Kitchen', share: 10 }
      ],
      // A sample card with no real network's name on it.
      card: { brand: 'Card', last4: '4242' }
    },

    // Where a ticket prints. An item in a category with station "none" prints no ticket.
    stations: {
      sushi: { name: 'Sushi bar', ticket: 'SUSHI BAR', ja: '寿司場', zh: '寿司吧' },
      kitchen: { name: 'Hot kitchen', ticket: 'HOT KITCHEN', ja: '厨房', zh: '热厨' },
      none: { name: 'No ticket' }
    },

    // The second language a ticket can carry.
    languages: [
      { id: 'none', name: 'English only' },
      { id: 'ja', name: '日本語', tag: 'ja' },
      { id: 'zh', name: '中文', tag: 'zh-Hans' }
    ],

    // Fixed words on a ticket, in each second language. {n} is a number.
    words: {
      allergy: { ja: 'アレルギー', zh: '过敏' },
      seat: { ja: '{n}番席', zh: '{n}号位' },
      otherSushi: { ja: '寿司場にも{n}品', zh: '寿司吧另有{n}道' },
      otherKitchen: { ja: '厨房にも{n}品', zh: '热厨另有{n}道' }
    },

    allYouCanEat: {
      tiers: [
        { id: 'lunch', name: 'Lunch', adult: 2499, child: 1299 },
        { id: 'dinner', name: 'Dinner', adult: 3699, child: 1899 }
      ],
      childAges: 'ages 4 to 10',
      itemsPerGuestPerRound: 4,
      minutesBetweenRounds: 10,
      minutesAtTable: 90,
      lastCallMinutes: 15,
      extraMinutes: 15
    },

    categories: [
      { id: 'nigiri', name: 'Nigiri', station: 'sushi', mods: ['no-wasabi', 'less-rice', 'seared'] },
      { id: 'sashimi', name: 'Sashimi', station: 'sushi', mods: ['no-wasabi'] },
      { id: 'rolls', name: 'Rolls', station: 'sushi', mods: ['no-mayo', 'soy-paper', 'extra-spicy'] },
      { id: 'kitchen', name: 'Kitchen', station: 'kitchen', mods: ['no-green-onion', 'sauce-on-side', 'extra-spicy'] },
      { id: 'ramen', name: 'Ramen', station: 'kitchen', mods: ['firm-noodles', 'extra-chashu', 'no-egg', 'no-green-onion'] },
      { id: 'drinks', name: 'Drinks', station: 'none', mods: ['no-ice'] }
    ],

    mods: [
      { id: 'no-wasabi', name: 'No wasabi', ja: 'わさび抜き', zh: '不要芥末', price: 0 },
      { id: 'less-rice', name: 'Less rice', ja: 'シャリ少なめ', zh: '少饭', price: 0 },
      { id: 'seared', name: 'Seared', ja: '炙り', zh: '炙烤', price: 0 },
      { id: 'no-mayo', name: 'No mayo', ja: 'マヨネーズ抜き', zh: '不要蛋黄酱', price: 0 },
      { id: 'soy-paper', name: 'Soy paper', ja: 'ソイペーパー', zh: '换大豆纸', price: 100 },
      { id: 'extra-spicy', name: 'Extra spicy', ja: '辛め', zh: '加辣', price: 0 },
      { id: 'no-green-onion', name: 'No green onion', ja: 'ネギ抜き', zh: '不要葱', price: 0 },
      { id: 'sauce-on-side', name: 'Sauce on the side', ja: 'ソース別添え', zh: '酱汁另放', price: 0 },
      { id: 'firm-noodles', name: 'Firm noodles', ja: '麺かため', zh: '面硬一点', price: 0 },
      { id: 'extra-chashu', name: 'Extra chashu', ja: 'チャーシュー追加', zh: '加叉烧', price: 300 },
      { id: 'no-egg', name: 'No egg', ja: '卵抜き', zh: '不要鸡蛋', price: 0 },
      { id: 'no-ice', name: 'No ice', ja: '氷なし', zh: '去冰', price: 0 }
    ],

    // The nine major food allergens in US law.
    allergens: [
      { id: 'shellfish', name: 'Shellfish', ja: '甲殻類', zh: '甲壳类' },
      { id: 'fish', name: 'Fish', ja: '魚', zh: '鱼' },
      { id: 'soy', name: 'Soy', ja: '大豆', zh: '大豆' },
      { id: 'wheat', name: 'Wheat', ja: '小麦', zh: '小麦' },
      { id: 'sesame', name: 'Sesame', ja: 'ごま', zh: '芝麻' },
      { id: 'egg', name: 'Egg', ja: '卵', zh: '鸡蛋' },
      { id: 'milk', name: 'Milk', ja: '乳', zh: '牛奶' },
      { id: 'peanut', name: 'Peanut', ja: '落花生', zh: '花生' },
      { id: 'tree-nut', name: 'Tree nuts', ja: 'ナッツ類', zh: '坚果' }
    ],

    // ayce says how an item behaves at an all-you-can-eat table:
    //   "in"  included, and counts towards the round
    //   "cap" included, with a limit per guest for the whole meal (cap)
    //   "out" not included, so it is charged at its menu price
    // alsoAt adds a line to another station's ticket, for a dish two lines make together.
    items: [
      { id: 'salmon-nigiri', cat: 'nigiri', name: 'Salmon nigiri', unit: '2 pc', ja: 'サーモン握り', zh: '三文鱼握寿司', price: 700, ayce: 'in' },
      { id: 'tuna-nigiri', cat: 'nigiri', name: 'Tuna nigiri', unit: '2 pc', ja: 'まぐろ握り', zh: '金枪鱼握寿司', price: 800, ayce: 'in' },
      { id: 'yellowtail-nigiri', cat: 'nigiri', name: 'Yellowtail nigiri', unit: '2 pc', ja: 'はまち握り', zh: '黄尾鱼握寿司', price: 800, ayce: 'in' },
      { id: 'eel-nigiri', cat: 'nigiri', name: 'Eel nigiri', unit: '2 pc', ja: 'うなぎ握り', zh: '鳗鱼握寿司', price: 800, ayce: 'in' },
      { id: 'shrimp-nigiri', cat: 'nigiri', name: 'Shrimp nigiri', unit: '2 pc', ja: 'えび握り', zh: '虾握寿司', price: 600, ayce: 'in' },
      { id: 'egg-nigiri', cat: 'nigiri', name: 'Sweet egg nigiri', unit: '2 pc', ja: 'たまご握り', zh: '玉子握寿司', price: 500, ayce: 'in' },
      { id: 'scallop-nigiri', cat: 'nigiri', name: 'Scallop nigiri', unit: '2 pc', ja: 'ほたて握り', zh: '扇贝握寿司', price: 900, ayce: 'in' },
      { id: 'sweet-shrimp-nigiri', cat: 'nigiri', name: 'Sweet shrimp nigiri', unit: '2 pc', ja: '甘えび握り', zh: '甜虾握寿司', price: 1000, ayce: 'cap', cap: 1 },
      { id: 'uni-nigiri', cat: 'nigiri', name: 'Sea urchin nigiri', unit: '2 pc', ja: 'うに握り', zh: '海胆握寿司', price: 1400, ayce: 'cap', cap: 1 },

      { id: 'salmon-sashimi', cat: 'sashimi', name: 'Salmon sashimi', unit: '5 pc', ja: 'サーモン刺身', zh: '三文鱼刺身', price: 1300, ayce: 'cap', cap: 1 },
      { id: 'tuna-sashimi', cat: 'sashimi', name: 'Tuna sashimi', unit: '5 pc', ja: 'まぐろ刺身', zh: '金枪鱼刺身', price: 1500, ayce: 'cap', cap: 1 },
      { id: 'sashimi-platter', cat: 'sashimi', name: 'Sashimi platter', unit: '12 pc', ja: '刺身盛り合わせ', zh: '刺身拼盘', price: 3200, ayce: 'out' },

      { id: 'california-roll', cat: 'rolls', name: 'California roll', unit: '8 pc', ja: 'カリフォルニアロール', zh: '加州卷', price: 800, ayce: 'in' },
      { id: 'spicy-tuna-roll', cat: 'rolls', name: 'Spicy tuna roll', unit: '8 pc', ja: 'スパイシーツナロール', zh: '辣金枪鱼卷', price: 950, ayce: 'in' },
      { id: 'salmon-avocado-roll', cat: 'rolls', name: 'Salmon avocado roll', unit: '8 pc', ja: 'サーモンアボカドロール', zh: '三文鱼牛油果卷', price: 950, ayce: 'in' },
      { id: 'cucumber-roll', cat: 'rolls', name: 'Cucumber roll', unit: '6 pc', ja: 'かっぱ巻き', zh: '黄瓜卷', price: 550, ayce: 'in' },
      {
        id: 'shrimp-tempura-roll', cat: 'rolls', name: 'Shrimp tempura roll', unit: '8 pc', ja: 'えび天ロール', zh: '天妇罗虾卷', price: 1100, ayce: 'in',
        alsoAt: { station: 'kitchen', name: 'Fry shrimp for a roll, pass to sushi bar', ja: 'ロール用えび天（寿司場へ）', zh: '卷用炸虾（送寿司吧）' }
      },
      { id: 'dragon-roll', cat: 'rolls', name: 'Dragon roll', unit: '8 pc', ja: 'ドラゴンロール', zh: '龙卷', price: 1500, ayce: 'in' },
      { id: 'rainbow-roll', cat: 'rolls', name: 'Rainbow roll', unit: '8 pc', ja: 'レインボーロール', zh: '彩虹卷', price: 1500, ayce: 'in' },

      { id: 'edamame', cat: 'kitchen', name: 'Edamame', unit: '', ja: '枝豆', zh: '毛豆', price: 500, ayce: 'in' },
      { id: 'miso-soup', cat: 'kitchen', name: 'Miso soup', unit: '', ja: '味噌汁', zh: '味噌汤', price: 300, ayce: 'in' },
      { id: 'gyoza', cat: 'kitchen', name: 'Gyoza', unit: '6 pc', ja: '餃子', zh: '煎饺', price: 750, ayce: 'in' },
      { id: 'agedashi-tofu', cat: 'kitchen', name: 'Agedashi tofu', unit: '', ja: '揚げ出し豆腐', zh: '日式炸豆腐', price: 700, ayce: 'in' },
      { id: 'vegetable-tempura', cat: 'kitchen', name: 'Vegetable tempura', unit: '', ja: '野菜天ぷら', zh: '蔬菜天妇罗', price: 900, ayce: 'in' },
      { id: 'chicken-karaage', cat: 'kitchen', name: 'Chicken karaage', unit: '', ja: '鶏の唐揚げ', zh: '日式炸鸡', price: 900, ayce: 'in' },
      { id: 'chicken-teriyaki', cat: 'kitchen', name: 'Chicken teriyaki', unit: '', ja: '照り焼きチキン', zh: '照烧鸡', price: 1600, ayce: 'in' },
      { id: 'katsu-curry', cat: 'kitchen', name: 'Chicken katsu curry', unit: '', ja: 'チキンカツカレー', zh: '炸鸡排咖喱饭', price: 1500, ayce: 'in' },

      { id: 'tonkotsu-ramen', cat: 'ramen', name: 'Tonkotsu ramen', unit: '', ja: '豚骨ラーメン', zh: '豚骨拉面', price: 1550, ayce: 'in' },
      { id: 'shoyu-ramen', cat: 'ramen', name: 'Shoyu ramen', unit: '', ja: '醤油ラーメン', zh: '酱油拉面', price: 1450, ayce: 'in' },

      { id: 'green-tea', cat: 'drinks', name: 'Hot green tea', unit: '', ja: '緑茶', zh: '绿茶', price: 300, ayce: 'out' },
      { id: 'lager', cat: 'drinks', name: 'Japanese lager', unit: '12 oz', ja: 'ビール', zh: '啤酒', price: 700, ayce: 'out' },
      { id: 'hot-sake', cat: 'drinks', name: 'Hot sake', unit: 'small', ja: '熱燗', zh: '热清酒', price: 800, ayce: 'out' },
      { id: 'soda', cat: 'drinks', name: 'Soda', unit: '', ja: 'ソフトドリンク', zh: '汽水', price: 350, ayce: 'out' }
    ],

    floor: [
      { id: 'S1', area: 'bar', name: 'Sushi bar seat 1', short: 'S1', seats: 1 },
      { id: 'S2', area: 'bar', name: 'Sushi bar seat 2', short: 'S2', seats: 1 },
      { id: 'S3', area: 'bar', name: 'Sushi bar seat 3', short: 'S3', seats: 1 },
      { id: 'S4', area: 'bar', name: 'Sushi bar seat 4', short: 'S4', seats: 1 },
      { id: 'S5', area: 'bar', name: 'Sushi bar seat 5', short: 'S5', seats: 1 },
      { id: 'S6', area: 'bar', name: 'Sushi bar seat 6', short: 'S6', seats: 1 },
      { id: 'T1', area: 'room', name: 'Table 1', short: '1', seats: 2 },
      { id: 'T2', area: 'room', name: 'Table 2', short: '2', seats: 2 },
      { id: 'T3', area: 'room', name: 'Table 3', short: '3', seats: 4 },
      { id: 'T4', area: 'room', name: 'Table 4', short: '4', seats: 4 },
      { id: 'T5', area: 'room', name: 'Table 5', short: '5', seats: 4 },
      { id: 'T6', area: 'room', name: 'Table 6', short: '6', seats: 6 },
      { id: 'T7', area: 'room', name: 'Table 7', short: '7', seats: 4 },
      { id: 'T8', area: 'room', name: 'Table 8', short: '8', seats: 2 }
    ],

    // What has already happened when the demo opens. Every time is in minutes from the start
    // of the demo clock, so -30 is half an hour earlier. Each "send" becomes kitchen tickets.
    opening: {
      paid: [
        {
          place: 'T3', guests: 2, at: -392, paidAt: -348, pay: { method: 'card', tipOn: 'receipt', tipPercent: 20 },
          sends: [{ at: -388, items: [['miso-soup', 2], ['salmon-nigiri', 2], ['tuna-nigiri', 1], ['california-roll', 1], ['spicy-tuna-roll', 1], ['green-tea', 2]] }]
        },
        {
          takeout: { name: 'Jo', pickup: -355 }, at: -371, paidAt: -370, pay: { method: 'card', tipOn: 'reader', tipPercent: 18 },
          sends: [{ at: -371, items: [['dragon-roll', 1], ['rainbow-roll', 1], ['edamame', 1]] }]
        },
        {
          place: 'T1', guests: 2, service: 'ayce', tier: 'lunch', at: -350, paidAt: -285, pay: { method: 'card', tipOn: 'receipt', tipPercent: 20 },
          sends: [
            { at: -346, items: [['salmon-nigiri', 2], ['tuna-nigiri', 2], ['california-roll', 1], ['miso-soup', 2], ['green-tea', 2]] },
            { at: -330, items: [['eel-nigiri', 1], ['spicy-tuna-roll', 1], ['salmon-avocado-roll', 1], ['gyoza', 1], ['chicken-karaage', 1]] },
            { at: -312, items: [['egg-nigiri', 1], ['cucumber-roll', 1], ['edamame', 1]] }
          ]
        },
        {
          place: 'S4', guests: 1, at: -325, paidAt: -290, pay: { method: 'cash' },
          sends: [
            { at: -322, items: [['tuna-nigiri', 1], ['yellowtail-nigiri', 1], ['eel-nigiri', 1]] },
            { at: -306, items: [['scallop-nigiri', 1], ['hot-sake', 1]] }
          ]
        },
        {
          place: 'T6', guests: 5, at: -300, paidAt: -238, pay: { method: 'card', tipOn: 'receipt', tipPercent: 22 },
          sends: [
            { at: -295, items: [['edamame', 2], ['gyoza', 2], ['miso-soup', 5], ['lager', 3], ['soda', 2]] },
            { at: -280, items: [['tonkotsu-ramen', 2], ['katsu-curry', 1], ['chicken-teriyaki', 1], ['sashimi-platter', 1], ['dragon-roll', 1], ['rainbow-roll', 1]] }
          ]
        },
        {
          // The guest wrote a tip on the paper receipt, and nobody has typed it in yet.
          place: 'T5', guests: 2, at: -50, paidAt: -24, pay: { method: 'card', tipOn: 'receipt' },
          sends: [{ at: -46, items: [['agedashi-tofu', 1], ['salmon-sashimi', 1], ['tuna-nigiri', 1], ['salmon-avocado-roll', 1], ['hot-sake', 2]] }]
        }
      ],
      open: [
        {
          place: 'S2', guests: 1, at: -22,
          sends: [
            { at: -18, done: true, items: [['salmon-nigiri', 1], ['yellowtail-nigiri', 1]] },
            { at: -4, items: [['eel-nigiri', 1], ['scallop-nigiri', 1]] }
          ]
        },
        { place: 'S5', guests: 1, at: -6, unsent: [['tuna-nigiri', 1], ['hot-sake', 1]] },
        {
          place: 'T2', guests: 2, at: -54,
          sends: [
            { at: -47, done: true, items: [['edamame', 1], ['miso-soup', 2], ['lager', 2]] },
            { at: -32, done: true, items: [['salmon-nigiri', 1], ['tuna-nigiri', 1], ['dragon-roll', 1], ['spicy-tuna-roll', 1]] }
          ]
        },
        {
          place: 'T4', guests: 4, children: 1, service: 'ayce', tier: 'dinner', at: -38,
          allergies: [{ allergen: 'shellfish', seat: 3 }],
          sends: [
            { at: -34, done: true, items: [['salmon-nigiri', 3], ['tuna-nigiri', 2], ['eel-nigiri', 1], ['california-roll', 2], ['spicy-tuna-roll', 1], ['edamame', 2], ['miso-soup', 3], ['green-tea', 2], ['soda', 1]] },
            { at: -12, items: [['yellowtail-nigiri', 2], ['egg-nigiri', 1], ['uni-nigiri', 2], ['dragon-roll', 1], ['shrimp-tempura-roll', 1], ['gyoza', 2], ['chicken-karaage', 1], ['vegetable-tempura', 1]] }
          ]
        },
        { place: 'T7', guests: 3, at: -3 },
        {
          takeout: { name: 'Alex', pickup: 18 }, at: -7,
          sends: [{ at: -7, items: [['rainbow-roll', 2], ['california-roll', 1], ['shrimp-tempura-roll', 1], ['gyoza', 1]] }]
        }
      ]
    }
  };
});
