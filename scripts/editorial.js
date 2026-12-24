(() => {
  'use strict';

  // Descriptions and short labels are paired in Chinese and English.
  const edition = {
    kai: {
      line: ['纪野 · 虚拟角色', 'Virtual character study'],
      text: [
        '书桌前的冷光、报亭里的暖光，还有擦过酒红色车窗的阳光。我用一件绿色外套，把纪野在不同光线下的时装肖像串在一起。',
        'A green jacket ties these fashion portraits of Kai together. Watch its color shift from the cool light at his desk to the warmth of a newsstand and the sun reflecting off a burgundy car.'
      ],
      labels: [
        '书桌前的纪野|Kai at his desk','报亭与街头组照|Newsstand editorial','报亭全身照|Full-length portrait at the newsstand',
        '车窗与后视镜|Window and wing mirror','酒红车窗|Burgundy car window','车内侧影|Profile inside the car','车窗组照|Car window contact sheet',
        '山间公路|Mountain road','牧场与马匹|Horses in the field','蓝天下的仰拍肖像|Low-angle portrait under a blue sky','正面设定|Front portrait',
        '眼睛、耳朵与嘴唇特写|Close studies of the face','多角度头像设定|Character turnaround'
      ]
    },
    motion: {
      line: ['人物 IP · 从静到动', 'Character design & animation'],
      text: [
        '风牵起扶光身后的白纱。玄珩抬手，一团墨在空中聚成龙。两段短片从人物设定出发，试着用衣料的轻重和水墨的流速，表现两个角色不同的性格。',
        'Solar Radiance trails white silk in the wind. Obsidian Heng summons a dragon of ink with a gesture. Two character films sit alongside the costume studies, portraits and close-ups behind them.'
      ],
      labels: [
        '白纱与风 · 动态影像|White silk in motion','墨龙 · 动态影像|Ink dragon in motion','白纱侧影|White silk in profile',
        '白衣角色全身设定|Full costume in white','白衣角色头像|Portrait with a jade crown','黑衣角色全身设定|Full costume in black',
        '黑衣角色头像|Portrait with a dark crown','金冠与侧脸|Gilded crown in profile','眼睛特写|Close-up of the eyes',
        '翡翠吊坠|Jade pendant','挥手与水墨|A gesture in ink','光带掠过双眼|A shaft of light across the eyes','金属护甲细节|Embossed armor detail'
      ]
    },
    blair: {
      line: ['黎白 · 虚拟角色', 'Virtual character study'],
      text: [
        '黎白第一次出场，坐在一只粉色火烈鸟旁。随后她走过绿篱，藏进花影。绣球、丝带、香水瓶和斑驳的光，串起这组虚拟人物的时装影像。',
        'Blair steps past a pink flamingo and into a hedge maze. Dappled light falls on hydrangeas, a ribbon and a perfume bottle in this series of fashion portraits.'
      ],
      labels: [
        '火烈鸟与粉色花园|Pink garden with a flamingo','花丛中的俯拍肖像|Overhead garden portrait','绣球花与蝴蝶结|Hydrangeas and a bow',
        '绿篱间的肖像|A portrait between hedges','花园长径|A path through the garden','回眸|Looking back','粉色花影与香水|Pink petals and perfume',
        '粉色香水组照|Pink fragrance contact sheet','树影与绿色香水|Leaf shadows and green perfume','绿色香水组照|Green fragrance contact sheet',
        '花影中的旗袍肖像|Floral portrait in a qipao','暗调肖像组照|Low-key portrait series','正面设定|Front portrait',
        '多角度头像设定|Character turnaround','面部细节|Facial details'
      ]
    },
    fox: {
      line: ['阿绯狐狸 · 东方幻想', 'Fantasy character & short films'],
      text: [
        '一边是云海中的悬城，一边是灯火通明的夜市。两个短片从不同的距离看阿绯。走近之后，还能看到她的耳饰、发丝，以及扇、伞、剑等法器的细节。',
        'A city floats above the clouds. A night market glows below. Two films introduce A-Fei at different scales, followed by portraits, costumes and a collection of talismans.'
      ],
      labels: [
        '云海悬城 · 短片|City in the clouds','花灯夜市 · 短片|Night of the lanterns','阿绯全身服装设定|A-Fei costume design','阿绯正面特写|A-Fei portrait',
        '蓝衣角色全身设定|Full costume in blue','蓝衣角色特写|Portrait of the character in blue','花扇|Petal fan','悬铃法器|Hanging ornament',
        '花伞|Blossom parasol','佩剑|Ceremonial sword','流苏法器|Sculpted talisman'
      ]
    },
    'kai-and-blair': {
      line: ['纪野 × 黎白 · 双人企划', 'A fashion story in two voices'],
      text: [
        '把纪野和黎白放在一起，人物之间的距离就成了画面的线索。电梯、房门、沙发和一辆红车，分别框住一次相遇。',
        'In a story for two, the distance between Kai and Blair becomes part of the composition. An elevator, a doorway, a sofa and a red car each frame an encounter.'
      ],
      labels: ['红色双人封面|Red cover portrait','电梯前的相遇|At the elevator','沙发双人照|On the sofa','电梯门开|Elevator doors open','门边的黎白|Blair at the door','花间双人照|Floral tableau','红车与蓝色背景|Red car on blue','车旁双人照|Two figures against the car']
    },
    'blue-queen': {
      line: ['Vesper · 个人单曲 MV', 'Vesper’s solo music video'],
      text: [
        '《Blue Queen》是虚拟女团 MIRRORA 成员 Vesper 的个人单曲。蓝色隧道映在后视镜里，镜头穿过车窗，从一张脸切进整支舞。',
        'Blue Queen is a solo track by Vesper of the virtual group MIRRORA. A tunnel glints in a wing mirror as the camera moves from an intimate close-up into full choreography.'
      ],
      labels: ['Blue Queen 完整 MV|Blue Queen music video','Vesper 蓝色造型|Vesper in blue','白色造型组照|White look contact sheet','镜面碎片与蓝色造型|Reflections in blue','蓝色造型组照|Blue look contact sheet','银色镜面与墨镜|Sunglasses in a silver set','金属造型组照|Metallic look contact sheet','聚光灯下的 Vesper|Vesper in a spotlight','自动扶梯全身照|Full-length escalator portrait','深蓝造型组照|Navy look contact sheet','正面头像|Front portrait','多角度设定|Character turnaround','面部细节|Facial details']
    },
    identity: {
      line: ['虚拟人物 · 肖像研究', 'Portrait & identity studies'],
      text: [
        '蓝紫色头发、银色头巾和挂在颈间的耳机，是这个角色的第一组识别线索。移开配饰，换一个角度，再看哪些五官细节还能让人认出他。',
        'Blue-violet hair, a silver headscarf and headphones make him easy to spot. Which features give him away when the accessories are gone?'
      ],
      labels: ['银色头巾与耳机|Silver headscarf and headphones','黑色皮衣造型|Black leather styling','白背心肖像|Portrait in a white tank','蓝色背景西装肖像|Suit portrait on blue','正面设定|Front portrait','人物转面图|Character turnaround','面部细节|Facial details']
    },
    'four-become-one': {
      line: ['MIRRORA · 女团 MV', 'MIRRORA music video'],
      text: [
        '丝绸、宝石、毒酒和香气，四种意象对应四位成员。角色海报先给每个人一套造型和色彩，再由舞蹈、镜面空间和同一段旋律把她们聚到一起。',
        'Silk, gems, poison and perfume each define one member of MIRRORA. In the music video, the four meet on a mirrored dance floor.'
      ],
      labels: ['Four Become One 完整 MV|Four Become One music video','四人主视觉|Group key visual','四人全身造型|Group costumes','黑色背景合影|Group portrait on black','四位成员头像|Four member portraits','丝绸|Silk','宝石|Gems','毒酒|Poison','香气|Perfume']
    },
    myown: {
      line: ['护肤品牌视觉全案', 'Skincare identity & brand film'],
      text: [
        '“For my body, for my mind.” 从精油的触感出发，我把雪花白、荩草黄、海天蓝和青山绿带进 MYOWN 的包装，再让它们回到影片里的森林与海岸。',
        'Snow, wild grass, sea and mountains inspired MYOWN’s palette. The film takes the colors on the bottles back to the forest and shore.'
      ],
      labels: ['品牌视觉方向|Visual direction','标志结构|Logo construction','品牌色彩|Brand palette','品牌背景|Brand story','图形与字体|Graphics and type','标志配色|Logo variations','视觉应用|Visual applications','品牌版式|Layout system','产品摄影风格|Product imagery','产品与情绪版|Product moodboard','移动端应用|Mobile screens','瓶身图形|Bottle illustrations','包装延展|Packaging studies','包装组合|Packaging family','印刷品应用|Printed stationery','品牌动态 · 完整短片|Full brand film','影片分镜总览|Contact sheet of the film']
    },
    putiputi: {
      line: ['鲜花品牌全案设计', 'Floral brand identity'],
      text: [
        'Putiputi 在毛利语里意为花朵。我把枝叶的绿色留在包装上，给花束和粗细分明的字标留出白色空间。这套视觉从花卡、手提袋延伸到手机和店面招牌。',
        'Putiputi is the Māori word for flower. Green packaging and open white space frame the bouquets and a high-contrast wordmark, from gift cards and carrier bags to mobile screens and signage.'
      ],
      labels: ['品牌主视觉|Visual identity','花艺与包装|Flowers and packaging','社交媒体版式|Social layouts','手机界面|Mobile screens','蓝天下的花卡|Floral card against the sky','手提袋与移动端|Carrier bag and phone','彩色印刷品|Printed cards','卡片与信封|Cards and envelopes','绿色包装|Green packaging','白色包装|White packaging','台历与灯箱|Calendar and signage']
    },
    'cafe-208': {
      line: ['20.8 咖啡品牌全案设计', 'Coffee identity & packaging'],
      text: [
        '20.8 取自每月平均工作天数。把数字拆成圆点、弧线和斜切的几何块，再用醒目的蓝色把咖啡杯、纸袋和门店连成一套。',
        'The name comes from the 20.8 days in a working month. I built the numerals from curves and dots, then carried the blue from cups to shop signs.'
      ],
      labels: ['数字标志与品牌概念|Numerical mark and concept','品牌色与海报|Palette and poster','咖啡杯与平面版式|Cups and graphic layouts','店面招牌|Storefront identity','外带包装|Takeaway packaging','包装产品家族|Packaging family','餐饮应用全景|Café applications']
    },
    'commercial-poster': {
      line: ['商业海报 · 微缩店铺', 'Miniature storefront posters'],
      text: [
        '把盒马鲜生、闲鱼和泡泡玛特各自的代表色与角色放进微缩街景里。店招、橱窗和送货车都跟着品牌变装。',
        'Three miniature storefront studies for Hema, Xianyu and Pop Mart. Signage, windows, delivery vehicles and characters all take on the colors of their surroundings.'
      ],
      labels: ['盒马鲜生主题海报|Hema poster','闲鱼主题海报|Xianyu poster','泡泡玛特主题海报|Pop Mart poster']
    },
    'movie-girl': {
      line: ['电影女孩 · 个人 IP', 'Personal character series'],
      text: [
        '我把自己的形象画成电影女孩，眉毛借自《簪花仕女图》，红鼻头来自小丑。换上不同电影的服装，她变成六个角色，走进海报、三视图和立体场景。',
        'Movie Girl is my self-portrait in six film costumes. A Tang dynasty painting inspired her leaf-shaped eyebrows. She gets her red nose from a clown.'
      ],
      labels: ['六个电影女孩|Six movie looks','形象灵感|Character inspiration','角色三视图|Three-view model sheet','六套造型|Six costumes','电影场景|Film scenes','经典海报再演绎|Poster reinterpretations']
    },
    ghibli: {
      line: ['吉卜力动画海报 · 个人创作', 'Personal film poster series'],
      text: [
        '四部动画，四组搭档，一辆摩托车。我把不同故事的主角安排在同一视角，靠配色、道具和表情让人认出他们各自的世界。',
        'Four films, four pairs of characters and a motorbike. A shared point of view ties the posters together, while color, props and expressions give each story its own world.'
      ],
      labels: ['系列字体主视觉|Series typography','角色与物件（一）|Characters and props I','角色与物件（二）|Characters and props II','系列周边|Printed applications','哈尔的移动城堡|Howl’s Moving Castle','天空之城|Castle in the Sky','千与千寻|Spirited Away','悬崖上的金鱼姬|Ponyo']
    },
    'new-products': {
      line: ['新品上市 · 字体与插画', 'Illustrated lettering series'],
      text: [
        '如果字母也能有绒毛、斑点和牙齿呢？我从食物、植物和动物中找形状，画成一组粗圆字母，再把它们排进一张张新品海报。',
        'What if letters had fur, spots and teeth? Shapes borrowed from food, plants and animals became rounded display letters for a playful series of launch posters.'
      ],
      labels: ['立体字母主视觉|Dimensional lettering','系列插画海报|Illustrated posters','海报弧形编排|Poster arrangement','印刷与手机应用|Print and digital applications','插画系列总览|Illustration index']
    },
    'beyond-the-known': {
      line: ['星球 · 科幻短片', 'Science fiction short film'],
      text: [
        '从瞳孔里的一道扫描光，到飞船穿过的城市天际线。镜头跟着两位角色穿过舱门、通道与空港，让人物造型和建筑在同一个世界里相遇。',
        'A scan flashes across an iris. A ship crosses a skyline. Two travelers lead us through the corridors and spaceport of an imagined planet.'
      ],
      labels: ['星球 · 完整短片|Full short film','头盔角色全身设定|Pilot suit','头盔与面部特写|Helmet portrait','银发角色全身设定|Second character design','银发角色特写|Silver-haired portrait']
    },
    coffee: {
      line: ['淘宝闪购 × 瑞幸咖啡 · 广告练习', 'Taobao × Luckin Coffee · AI spec ad'],
      text: [
        '一次办公室点单，把三位同事带到苹果园、橙园和泰国水上市场。围绕三款饮品的风味，这支 AI 广告练习用水果、冰块和水面做转场，探索人物一致性与产品还原。',
        'Three coworkers order coffee. A falling apple, slices of orange and ice carry them from the office to orchards and a Thai floating market.'
      ],
      labels: ['淘宝闪购 × 瑞幸咖啡 · 广告练习成片|Full coffee spec film','影片关键帧总览|Film contact sheet']
    }
  };

  // Slugs remain stable even when the work wall is reordered.
  const site = window.CECILE;
  site.projects.forEach((project, index) => {
    const info = edition[project.slug];
    project.number = index + 1;
    project.line = info?.line || [project.title, project.name];
    project.description = info?.text || ['', ''];
    project.media.forEach((item, i) => {
      item.alt = info?.labels[i]?.split('|') || [project.title + ' ' + (i + 1), project.name + ' ' + (i + 1)];
    });
  });
  site.categories = { ip: 'IP Design', video: 'Video Design', brand: 'Brand Design', poster: 'Poster Design' };
  site.features = ['blair', 'blue-queen', 'coffee', 'motion', 'myown', 'beyond-the-known', 'four-become-one', 'kai-and-blair', 'fox', 'identity'];
  site.loops = new Set(['blue-queen', 'coffee', 'motion', 'myown', 'beyond-the-known', 'four-become-one', 'fox']);
  site.reel = {
    key: 'assets/films/cecile-showreel', seconds: 32, compact: true, w: 1680, h: 720,
    portrait: { key: 'assets/films/cecile-showreel-portrait', w: 800, h: 1000, preferFull: true },
    chapters: [
      { time: 0, slug: 'beyond-the-known' },
      { time: 4, slug: 'blue-queen' },
      { time: 8, slug: 'four-become-one' },
      { time: 12, slug: 'myown', index: 15 },
      { time: 16, slug: 'coffee' },
      { time: 20, slug: 'fox', index: 1, cuts: [{time: 24, index: 0}] },
      { time: 25, slug: 'motion', index: 0, cuts: [{time: 26.5, index: 1}, {time: 29, index: 0}] }
    ]
  };
})();
