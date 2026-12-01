// 仅给已知共用底稿的文件分组。各组可以在不同的图片版本里独立浏览。
const aliasesByPack = {
    CreaturePack10: [
        'KoboldBlackBow|KoboldBlueBow|KoboldGreenBow|KoboldRedBow|KoboldWhiteBow',
        'KoboldBlackSpear|KoboldBlueSpear|KoboldGreenSpear|KoboldRedSpear|KoboldWhiteSpear',
        'KoboldBlackSword|KoboldBlueSword|KoboldGreenSword',
    ],
    CreaturePack11: ['Troll|TrollCave', 'TrollBrute|TrollBruteCave'],
    CreaturePack12: ['FaerieDragon|FaerieDragon2'],
    CreaturePack13: ['StarMarine|StarMarine3|StarMarine5', 'StarMarine2|StarMarine4|StarMarine6'],
    CreaturePack14: ['Goblin8|Goblin11'],
    CreaturePack15: ['Manticore|Manticore Blue'],
    CreaturePack16: [
        'CityGuard|CityGuard4|CityGuard7|CityGuard10|CityGuard13|CityGuard16|CityGuard19',
        'CityGuard2|CityGuard5|CityGuard8|CityGuard14|CityGuard17',
        'CityGuard3|CityGuard9|CityGuard15|CityGuard18',
        'CityGuard11|CityGuard20', 'CityGuard12|CityGuard21',
    ],
    CreaturePack18: ['SpaceBugEgg1|SpaceBugEgg2|SpaceBugEgg3|SpaceBugEgg6'],
    CreaturePack20: ['Werewolf|Werewolf2|Werewolf3'],
    CreaturePack22: ['Boggard2|Boggard8', 'Boggard3|Boggard4|Boggard7|Boggard10', 'Boggard5|Boggard11|Boggard12', 'Boggard6|Boggard9'],
    CreaturePack24: ['Lich|Lich 2'],
    CreaturePack26: ['Jelly|Jelly 2|Jelly 3'],
    CreaturePack27: ['Bloater|Bloater2'],
    CreaturePack28: ['Carnosaur|Carnosaur2', 'Tyrannosaurus Rex|Tyrannosaurus Rex2'],
    CreaturePack29: ['Animated Golem|Animated Golem2'],
    CreaturePack30: ['Black Widow|Black Widow 2', 'Giant Spider|Giant Spider 2'],
    CreaturePack32: ['Basilik|BasilikLarge'],
    CreaturePack33: ['Arcanaloth|Arcanaloth Large', 'Yochol|Yochol Large'],
    CreaturePack34: ['Couatl|CouatlLarge'],
    CreaturePack35: ['Dryad|DryadAutumn|DryadSummer|DryadWinter'],
    CreaturePack36: ['HillGiant|HillGiant2|HillGiantEnraged|HillGiantEnragedHair|HillGiantHair|HillGiantHair2'],
    CreaturePack37: ['Shambling Mound|Shambling Mound Autumn|Shambling Mound Winter'],
    CreaturePack39: ['Treant|Treant2|Treant3'],
    CreaturePack40: ['Lamia|Lamia2', 'NightHag|NightHag2', 'UmberHulk|UmberHulk2'],
    CreaturePack41: ['Gorgon|Gorgon2', 'Medusa|Medusa2', 'Minotaur|Minotaur2'],
    'CR0 Free Tokens': ['cat 1|cat 2', 'deer 1|deer 2', 'goat 1|goat 2', 'Owl 1|owl 2'],
    'CR1 Free Tokens': ['Animated Armour 1|Animated Armour 2', 'Giant Spider 1|Giant Spider 2'],
    'CR1-4th Free Tokens': ['Blink Dog 1|Blink Dog 2'],
    'CR 1-8th Free Tokens': ['Merfolk 1|Merfolk 2', 'merfolk tail 1|merfolk tail 2'],
    'Commissioned Tokens March - June 2021': ['SteamTank|SteamTankSmoke'],
    'Eldritch Creature Tokens': ['Cultist|Cultist2', 'DeepOne|DeepOne2', 'LesserSpawn|LesserSpawn2'],
    'Feywild Creature Tokens': ['AxalotlDragon|AxalotlDragon2|AxalotlDragon3', 'Fairy|Fairy2|Fairy3|Fairy4'],
    'Halloween Creatures': [
        'BatBlack|BatBrown|BatWhite', 'BrainJar|BrainJar2', 'CatBlack|CatGinger|CatWhite',
        'Flameskull|Flameskull2', 'SpiderBlack|SpiderBrown|SpiderRed',
    ],
    'Morguulos Madness Tokens': ['Human Fighter|Human Fighter Echo'],
    Nezmira_Creature_Tokens: [
        'Sandray Red|Sandray Yellow', 'Skruk 1|Skruk 2', 'Skruk 3|Skruk 4',
        "Ta'jak Ambusher Purple|Ta'jak Ambusher Tan", "Ta'jak Elite Scout Purple|Ta'jak Elite Scout Red",
    ],
};

const aliases = new Map(Object.entries(aliasesByPack).map(([pack, series]) => [pack,
    new Map(series.flatMap(group => {
        const [first, ...rest] = group.split('|');
        return [first, ...rest].map(name => [name, first]);
    })),
]));

// NPC 的编号按配色循环，同职业可以有多个独立造型。
const npcPoses = new Map(Object.entries({
    'Human NPC Tokens': { Barmaid: 3, Blacksmith: 2, Bodyguard: 2, Courtesan: 2, Guard: 2, Messenger: 2, 'Shop Keep': 2 },
    'Dwarven NPC Tokens': { Barmaid: 2, Guard: 3, Man: 4, 'Shop Keep': 2, Woman: 4 },
    'Elven NPC Tokens': { Bard: 2, Guard: 2, Man: 4, Mayor: 2, Noble: 2, Scholar: 2, 'Shop Keep': 2, Woman: 4 },
    Gnome_and_Halfling_NPC_Tokens: {
        Gnome_Engineer: 4, Gnome_Hermit: 2, Gnome_Hermit_Glasses: 2, Gnome_Mage: 3,
        Gnome_Man: 5, Gnome_Tinkerer: 3, Gnome_Woman: 3, Halfling_Bard: 3,
        Halfling_Courier: 2, Halfling_Farmer: 2, Halfling_Guard: 2, Halfling_Man: 6,
        Halfling_Noble: 2, Halfling_Woman: 2,
    },
}));

export function subtypeFor(pack, folders, stem) {
    if (pack === 'Hero Pack - Humans') return folders[0];
    if (pack === 'Goblins' && folders.some(folder => folder.endsWith('-Tribe'))) return stem;
    if (pack === 'Subnautica Tokens 1.1') return stem.replace(/\d+$/, '');
    if (pack === 'CreaturePack31' || pack === 'CreaturePack42') {
        return stem.replace(/Underwater$/, '').replace(/^Pike2$/, 'Pike');
    }
    const poses = npcPoses.get(pack);
    if (poses) {
        const [, name, number = '1'] = /^(.*?)(?:[ _](\d+))?$/.exec(stem);
        const pose = (Number(number) - 1) % (poses[name] || 1) + 1;
        return `${name} ${pose}`;
    }
    return aliases.get(pack)?.get(stem);
}
