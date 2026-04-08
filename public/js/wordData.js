const wordList = [
    {
        english: "abandon",
        translation: "放弃；遗弃",
        example: "He would never abandon his friends in times of need.",
        exampleChinese: "他永远不会在朋友需要时抛弃他们。",
        difficulty: "中等"
    },
    {
        english: "ability",
        translation: "能力；才能",
        example: "She has the ability to learn languages quickly.",
        exampleChinese: "她有快速学习语言的能力。",
        difficulty: "简单"
    },
    {
        english: "abroad",
        translation: "在国外；海外",
        example: "He plans to study abroad next year.",
        exampleChinese: "他计划明年出国留学。",
        difficulty: "简单"
    },
    {
        english: "accomplish",
        translation: "完成；实现",
        example: "She accomplished all her goals for the year.",
        exampleChinese: "她实现了她今年的所有目标。",
        difficulty: "中等"
    },
    {
        english: "accurate",
        translation: "准确的；精确的",
        example: "The weather forecast was very accurate.",
        exampleChinese: "天气预报非常准确。",
        difficulty: "中等"
    },
    {
        english: "achieve",
        translation: "达到；实现",
        example: "With hard work, you can achieve anything.",
        exampleChinese: "通过努力，你可以实现任何事。",
        difficulty: "中等"
    },
    {
        english: "acknowledge",
        translation: "承认；认可",
        example: "He acknowledged his mistake and apologized.",
        exampleChinese: "他承认了自己的错误并道歉。",
        difficulty: "困难"
    },
    {
        english: "acquire",
        translation: "获得；习得",
        example: "She acquired new skills through practice.",
        exampleChinese: "她通过练习获得了新技能。",
        difficulty: "中等"
    },
    {
        english: "adapt",
        translation: "适应；调整",
        example: "Animals must adapt to survive in new environments.",
        exampleChinese: "动物必须适应才能在新环境中生存。",
        difficulty: "中等"
    },
    {
        english: "adequate",
        translation: "足够的；适当的",
        example: "Make sure you get adequate sleep each night.",
        exampleChinese: "确保你每晚获得充足的睡眠。",
        difficulty: "中等"
    },
    {
        english: "adjacent",
        translation: "邻近的；毗邻的",
        example: "Our office is adjacent to the park.",
        exampleChinese: "我们的办公室紧邻公园。",
        difficulty: "困难"
    },
    {
        english: "adjust",
        translation: "调整；适应",
        example: "You need to adjust the temperature of the room.",
        exampleChinese: "你需要调整房间的温度。",
        difficulty: "中等"
    },
    {
        english: "admire",
        translation: "钦佩；羡慕",
        example: "I admire her courage and determination.",
        exampleChinese: "我钦佩她的勇气和决心。",
        difficulty: "简单"
    },
    {
        english: "advance",
        translation: "前进；提高",
        example: "Technology continues to advance rapidly.",
        exampleChinese: "科技继续快速发展。",
        difficulty: "中等"
    },
    {
        english: "advantage",
        translation: "优势；有利条件",
        example: "Speaking multiple languages gives you an advantage.",
        exampleChinese: "会说多种语言会给你带来优势。",
        difficulty: "简单"
    },
    {
        english: "advocate",
        translation: "提倡；拥护；主张",
        example: "She advocates for environmental protection.",
        exampleChinese: "她提倡环境保护。",
        difficulty: "中等"
    },
    {
        english: "affect",
        translation: "影响；感染；作用",
        example: "Bad weather can affect your mood.",
        exampleChinese: "坏天气会影响你的心情。",
        difficulty: "简单"
    },
    {
        english: "aggressive",
        translation: "好斗的；侵略性的；积极的",
        example: "The company took an aggressive approach to marketing.",
        exampleChinese: "公司采取了积极的营销方式。",
        difficulty: "中等"
    },
    {
        english: "allocate",
        translation: "分配；分派；拨给",
        example: "We need to allocate resources efficiently.",
        exampleChinese: "我们需要有效地分配资源。",
        difficulty: "困难"
    },
    {
        english: "alternative",
        translation: "替代物；选择",
        example: "If this plan fails, we need an alternative.",
        exampleChinese: "如果这个计划失败，我们需要一个替代方案。",
        difficulty: "中等"
    },
    {
        english: "ambitious",
        translation: "有雄心的；野心勃勃的",
        example: "She has ambitious plans for her future.",
        exampleChinese: "她对自己的未来有远大的计划。",
        difficulty: "中等"
    },
    {
        english: "analyze",
        translation: "分析；解析",
        example: "Scientists analyze data to draw conclusions.",
        exampleChinese: "科学家分析数据以得出结论。",
        difficulty: "中等"
    },
    {
        english: "annual",
        translation: "年度的；每年的",
        example: "The company holds an annual meeting in December.",
        exampleChinese: "公司在十二月举行年度会议。",
        difficulty: "简单"
    },
    {
        english: "anticipate",
        translation: "预期；预料；预测",
        example: "We anticipate strong growth next year.",
        exampleChinese: "我们预计明年会有强劲的增长。",
        difficulty: "困难"
    },
    {
        english: "apparent",
        translation: "明显的；表面上的",
        example: "The problem became apparent after careful examination.",
        exampleChinese: "仔细检查后问题变得明显。",
        difficulty: "中等"
    },
    {
        english: "appreciate",
        translation: "欣赏；感激；领会",
        example: "I really appreciate your help.",
        exampleChinese: "我真的很感激你的帮助。",
        difficulty: "中等"
    },
    {
        english: "approach",
        translation: "方法；途径；接近",
        example: "We need a different approach to solve this problem.",
        exampleChinese: "我们需要一个不同的方法来解决这个问题。",
        difficulty: "中等"
    },
    {
        english: "appropriate",
        translation: "适当的；恰当的",
        example: "Please wear appropriate clothing for the interview.",
        exampleChinese: "请在面试时穿着得体的衣服。",
        difficulty: "中等"
    },
    {
        english: "approximate",
        translation: "大约的；近似的",
        example: "The approximate cost will be around $100.",
        exampleChinese: "大约费用在100美元左右。",
        difficulty: "困难"
    },
    {
        english: "arbitrary",
        translation: "任意的；武断的",
        example: "The decision seemed arbitrary and unfair.",
        exampleChinese: "这个决定看起来很武断且不公平。",
        difficulty: "困难"
    }
];

// 导出单词列表
export default wordList; 