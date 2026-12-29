// “关于我”页面。intro 和 extras 中每个字符串是一段文字。
const profile = {
  title: "RF？崔铭哲？",
  intro: [
    "其实，你所见到的这只蓝色狼，他真正的名字叫做崔铭哲，RF 是他在互联网的代号。",
    "这也就是说，叫他崔铭哲或者 RF 都没有问题。"
  ],
  facts: [
    ["中文姓名", "崔铭哲"],
    ["英文姓名", "Mingzhe Cui / Myeong-cheol Choi"],
    ["生日", "5月24日"],
    ["年龄", "21岁"],
    ["性别", "雄"],
    ["身高", "178 cm"],
    ["体重", "70 kg"],
    ["种族", "狼"],
    ["血型", "O"]
  ],
  // 每条设定单独一行，显示时自动编号。
  extras: [
    "崔铭哲这个名字经常被人吐槽和一般两个字的兽设名不一样而且一股韩味（ 其实这个名字起的时候是真的没有想那么多的，不过小韩一点也无所谓XD所以直接英文名也有韩语转写版本了",
  ]
};

// 新约稿放最前面。alt 用于读屏，character、artist、date 和 note 只在查看大图时显示，可留空。
const gallery = [
  { src: "assets/portrait.png", alt: "戴着黑框眼镜的崔铭哲", character: "崔铭哲", artist: "", date: "", note: "" },
  { src: "assets/baseball.jpg", alt: "崔铭哲肩扛棒球棒", character: "崔铭哲", artist: "", date: "", note: "" },
  { src: "assets/station.jpg", alt: "崔铭哲在站台上挥手", character: "崔铭哲", artist: "", date: "", note: "" },
  { src: "assets/birthday.png", alt: "崔铭哲手持饮料的生日贺图", character: "崔铭哲", artist: "", date: "", note: "" }
];
const resources = [];
