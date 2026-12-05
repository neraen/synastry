/**
 * Birth chart: English version of aspect-pairs.ts.
 * Same keys as the French source (`${a}-${b}` in PLANETS order).
 */

import type { AspectPairTexts } from './aspect-pairs';

export const ASPECT_PAIRS_EN: Record<string, AspectPairTexts> = {

    // ── Sun ──────────────────────────────────────────────────────────────────

    'Sun-Moon': {
        conjunction: "Your will and your emotions speak with a single voice: what you want and what you need merge. It is the signature of a new moon birth: a fine inner coherence and great momentum. Its flip side: little distance from yourself. Other people act as your mirror: listen to what they reflect back.",
        soft: "What you want and what you need go in the same direction: your decisions respect your emotions without you having to think about it. This gives a balanced temperament, at ease with itself, often soothing to others. This inner comfort is real capital: lean on it in stormy periods.",
        hard: "Your will pulls one way, your emotional needs the other: what you decide doesn't always nourish what you feel. Hence a recurring sense of inner tug-of-war, sometimes dissatisfaction with no visible cause. The key: stop picking a side. Your goals and your sensitivity are two partners to sit at the same table.",
    },
    'Sun-Mercury': {
        conjunction: "Your identity and your intelligence are welded together: you think what you are and say what you think. This gives a quick, subjective mind, very identified with its ideas: criticism of your opinions can feel aimed at you personally. Your strength: embodied, convincing speech. Your exercise: welcoming contradiction as information, not as an attack.",
    },
    'Sun-Venus': {
        conjunction: "Charm is part of your identity: a need to love, to be appreciated, to put beauty into what you do. This conjunction softens the personality and naturally attracts goodwill. Its trap: smoothing the edges to please, to the point of forgetting yourself. Your real power of attraction begins where you stay true to yourself.",
    },
    'Sun-Mars': {
        conjunction: "Will and action are one: you want, so you do. This conjunction gives courage, endurance and a direct temperament that doesn't cheat. The energy is immense, and so is the impatience: anger can rise fast when something slows your drive. Channeled into a project, a sport, a battle worth fighting, it is a pioneer's strength.",
        soft: "Your energy is well connected: when you decide, your body follows without forcing. You know how to fight for what matters without crushing anyone, and your quiet confidence inspires trust. This talent is so natural that you may underestimate it: put it in the service of ambitious goals, it is made for that.",
        hard: "Your energy sometimes outruns your will: impatience, haste, words that come out too fast. This aspect gives a real fighting spirit that needs an outlet, otherwise it turns into irritability or repeated conflicts. Once tamed, it is an engine: great capacities for work and for surpassing yourself often lie here.",
    },
    'Sun-Jupiter': {
        conjunction: "Optimism is your foundation: confidence in life, a need to think big, natural generosity. This conjunction attracts opportunities because you dare to ask and your enthusiasm is contagious. Its excess: promising too much, scattering yourself, believing everything will always be fine. Keep the drive, add measure: that is your recipe for success.",
        soft: "Confidence comes easily to you: you see possibilities where others see obstacles, and life often seems to return the favor. It is a real luck factor, but a luck that sleeps if you don't call on it. Dare to aim higher than is reasonable: this aspect is made to support your bold moves.",
        hard: "Your need to grow runs into your sense of measure: a tendency toward excess, promising too much, seeing bigger than your current means. The enthusiasm is real but it overflows. This aspect teaches discernment: not every open door deserves to be walked through. When you choose your battles, your ambition becomes a formidable strength.",
    },
    'Sun-Saturn': {
        conjunction: "Seriousness entered your life early: a sense of duty, high standards for yourself, a feeling that you had to earn your place. This conjunction gives rare substance: patience, reliability, the ability to build over time. Its shadow: harsh self-criticism and difficulty enjoying your successes. What you build stands firm: allow yourself to be proud of it.",
        soft: "Ambition and patience work hand in hand: you know where you are going and accept that it will take time. This aspect gives natural maturity, sound judgment and a quiet authority that inspires trust. It is the profile of a builder: what you undertake seriously ends up standing, and for a long time.",
        hard: "Your drive meets an inner brake: doubt, fear of failure, a feeling that nothing will be handed to you. This aspect weighs heavily in youth, then becomes an asset: it forges a tenacity that easy times never give. The turning point: stopping looking for approval from an authority, real or inner, and becoming your own reference.",
    },
    'Sun-Uranus': {
        conjunction: "Independence is not a choice for you, it is a necessity: a need to be yourself, even if it means standing out. This conjunction gives intuition, magnetism and a visceral refusal of boxes. Its challenge: stability, which you sometimes confuse with confinement. Your path: building a life original enough that you don't have to run from it.",
        soft: "Your originality expresses itself without provoking: you innovate, you surprise, you keep your freedom without breaking what holds. Quick intuitions, ease with novelty, a gift for reinventing what is running out of steam. It is a natural modernity: trust it when routine sets in, it always finds a way out.",
        hard: "Your need to be yourself shakes up your stability: impulsive moves, breakups, a sudden urge to throw everything away when you feel cramped. Behind the restlessness lies a real question: where is your non-negotiable freedom? As long as it has no place in your life, it will take one by surprise. Give it a territory, and it will become creativity.",
    },
    'Sun-Neptune': {
        conjunction: "Your identity has porous borders: great sensitivity, imagination, an intuition for atmospheres and people. This conjunction gives a soft, almost elusive charisma and real artistic or spiritual potential. Its risk: losing yourself in other people's expectations or in your dreams. Your anchor: a concrete practice that gives inspiration a body.",
        soft: "Inspiration and identity cooperate: you finely pick up atmospheres, things left unsaid, what is happening beneath the surface, and you can make something of it: art, help, the right intuition at the right moment. This sensitivity doesn't destabilize you, it informs you. It is a discreet radar: the more you listen to it, the more precise it becomes.",
        hard: "Your self-image blurs at times: idealization, doubts about your worth, the temptation to escape into dreams when reality disappoints. This aspect asks for lucidity: telling apart who you are from what others project onto you, and from what you project onto others. Worked with, it refines a rare intuition and compassion.",
    },
    'Sun-Pluto': {
        conjunction: "A deep intensity lives in your personality: a powerful will, a gaze that pierces facades, a need to see things through to the end. This conjunction gives an extraordinary capacity for transformation: you can reinvent yourself where others collapse. Its shadow: control. Learning to trust without mastering everything is your great work.",
        soft: "Your inner strength is well integrated: you know how to hold on in crises, understand what is happening deep down, and regenerate. Others sense this solidity and come to lean on it. It is a discreet power that grows with use: every ordeal you go through consciously makes it more available.",
        hard: "Your will meets a force greater than itself: a need for control, power struggles, crises that transform you from top to bottom. This aspect is demanding, but it forges the deepest personalities: every act of letting go you agree to releases enormous energy. The power you look for outside is waiting for you inside.",
    },

    // ── Moon ─────────────────────────────────────────────────────────────────

    'Moon-Mercury': {
        conjunction: "For you, feeling and thinking are a single operation: your emotions turn into words almost instantly. This gives an intelligence of lived experience, a precise emotional memory and a real talent for telling stories. The flip side: the mind chews over what the heart feels. Writing, talking, laying things out: that is your natural way of digesting life.",
        soft: "Your heart and your mind talk to each other easily: you know how to say what you feel accurately and listen without distorting. This gift makes your exchanges nourishing: people feel understood around you. It is also an asset for writing and storytelling: your words touch people because they come from lived experience.",
        hard: "Your head and your heart don't always tell the same story: the mind analyzes what the emotion lives through, and the emotion interferes with what the mind decides. Hence rumination, and words that go beyond your thoughts when you are in a mood. The key: giving both a channel. Write down what you feel, say things once you have cooled down.",
    },
    'Moon-Venus': {
        conjunction: "Gentleness is your native language: a need for harmony, affection and beauty in daily life. This conjunction gives charm, taste and a warm way of welcoming others. Its trap: buying peace at the cost of your real needs. You deserve the tenderness you offer: learn to ask for it too.",
        soft: "Loving and being loved feels natural to you: your emotional needs and your way of loving fit together effortlessly. This gives easy contact, sure taste and a talent for creating moments and places where people feel good. This relational comfort is precious: it makes you a safe harbor for your loved ones.",
        hard: "Your need for security and your affectionate impulses get in each other's way: wanting to please but needing reassurance, wishing for gentleness but having moods that complicate things. Hence occasional compensations: sugar, shopping, dependence on how others see you. The work: nourishing your inner security yourself instead of waiting for love to do it for you.",
    },
    'Moon-Mars': {
        conjunction: "Your emotions go straight into action: reactivity, spontaneity, courage of the heart. You defend your loved ones like a fortress and you can't pretend. The flip side: irritability, heated reactions regretted once things cool down. Your emotional energy is a driving force: give it movement, sport, projects, rather than arguments.",
        soft: "Your sensitivity and your energy work as a team: you react quickly but fairly, defend without attacking, and dare to say what touches you. This gives a contagious emotional vitality: people know where they stand with you, and that is reassuring. It is the courage of the heart: acting in line with what you feel.",
        hard: "Your emotions and your aggression ignite together: touchiness, sharp reactions, anger that rises faster than you would like. Behind the flammability lies a heart that quickly feels threatened. The point is not to calm down but to translate: anger always says that a need is being trampled. Name the need before your voice rises.",
    },
    'Moon-Jupiter': {
        conjunction: "A generous heart, almost too big: a need to give, to welcome, to see the bright side of life. This conjunction gives an emotional optimism that protects you from real discouragement and attracts goodwill. Its excess: giving too much, consuming too much, promising too much to please. Your good mood is a public gift: keep some of it for yourself.",
        soft: "Your emotional world is naturally confident: you bounce back quickly, see the good in people, and know how to comfort. This generosity of heart creates a climate around you where people breathe more easily. It is real emotional luck: relationships work out for you when you dare to widen them.",
        hard: "Your emotions think big: outsized enthusiasms, disappointments on the same scale, difficulty saying no when your heart gets carried away. This aspect gives a lot of warmth but few brakes: excesses console the low points. The work: telling a real need apart from a passing urge. Measure will make your generosity last.",
    },
    'Moon-Saturn': {
        conjunction: "Your emotions learned early to hold themselves in: restraint, modesty, a feeling of having had to grow up fast. This conjunction gives rare emotional reliability: you are there, truly, over the long run. Its shadow: difficulty asking for comfort, as if your needs were a bother. They are not. The solidity you offer, allow yourself to receive it.",
        soft: "Your sensitivity has a solid frame: you feel deeply without being overwhelmed, and your stability reassures those around you. This aspect gives early emotional maturity, a sense of emotional responsibility and unshakable loyalty. You are a discreet rock: your loved ones know they can build on you.",
        hard: "Between your need for tenderness and your fear of rejection stands an old wall: you hold back, anticipate disappointment, spare yourself from asking. This restraint comes from far back, but it is not inevitable. Every time you express a need and the world doesn't collapse, the wall loses a stone. Security is built, not waited for.",
    },
    'Moon-Uranus': {
        conjunction: "Your emotional world runs on alternating current: changing moods, dazzling intuitions, a need for air in relationships. This conjunction gives an original, unpredictable sensitivity, resistant to emotional routine. Its challenge: letting others come close without feeling trapped. The right distance exists: close, but never captive.",
        soft: "Your sensitivity loves freedom without making a drama of it: you need space in your relationships and know how to take it without hurting anyone. Quick intuition, openness to different people, an ability to defuse drama: your detachment is an elegance, not coldness. You remind others that loving and breathing are not opposites.",
        hard: "Your needs for security and for freedom argue with each other: a wish for closeness, then an urgent need for distance as soon as the bond tightens. Hence zigzagging moods and sometimes abrupt breakups. Behind it: the fear of being swallowed up. The work: announcing your need for space instead of taking it by running away. Negotiated freedom doesn't destroy the bond.",
    },
    'Moon-Neptune': {
        conjunction: "Your heart is a sponge: you feel other people's emotions as if they were your own, sometimes before they do. This conjunction gives immense compassion, a fertile imagination and a natural connection to the subtle. Its risk: confusion between what is yours and what isn't. Boundaries don't betray your gentleness: they make it last.",
        soft: "Your sensitivity sees far: fine empathy, a soothing imagination, an intuition that senses what others need. This gift makes you a natural refuge, and it nourishes everything creative or spiritual in your life. It works best when recharged: set aside time alone to lay down what you have absorbed.",
        hard: "Your sensitivity overflows its banks: blurry emotions, nostalgia with no object, a tendency to idealize and then be disappointed. You absorb atmospheres to the point of losing your own signal. This aspect asks for a daily sorting: what is mine, and what comes from others? Grounded in the concrete, your sensitivity becomes a compass of rare accuracy.",
    },
    'Moon-Pluto': {
        conjunction: "Your emotions live in deep waters: nothing is lukewarm, everything leaves a mark. This conjunction gives an almost X-ray intuition about people, and bonds of rare intensity. Its shadow: a fear of abandonment that can make you hold on too tight. Your heart knows how to be reborn from anything: that is its real power, trust it.",
        soft: "Your emotional depth is a quiet asset: you sense what is happening beneath the surface, hold firm in other people's storms, and know how to accompany them through truly difficult passages. This controlled intensity attracts trust: people confide in you what they tell no one else. It is a gift for accompanying others, whatever your job.",
        hard: "Your attachments are intense to the point of clenching: fear of losing, jealousy, a need to control the bond to reassure yourself. These storms come from far back, often from a memory of abandonment. The way out is not to love less, but to love without holding on: the more you loosen your grip, the safer the bond becomes. This paradox is your lesson.",
    },

    // ── Mercury ──────────────────────────────────────────────────────────────

    'Mercury-Venus': {
        conjunction: "Your intelligence has charm: well-chosen words, the right tone, a gift for the phrase that puts people at ease. This conjunction gives an aesthete's mind, gifted for diplomacy, negotiation and all the arts of connection. Its flip side: watering down the message to preserve harmony. Your words already charm: they can also afford to be frank.",
        soft: "Thinking and pleasing cooperate in you: you know how to say things tactfully, find the word that soothes, give an idea elegance. It is a social and artistic talent: conversation, writing, taste. It is maintained like a living language: the more you use it, the more precise it becomes.",
    },
    'Mercury-Mars': {
        conjunction: "Your mind is a blade: fast, incisive, direct. You think as you move forward and your words carry, sometimes more forcefully than you realize. This conjunction gives quick comebacks, real intellectual courage and a talent for deciding. Its flip side: words that wound or impose. Your mental striking power deserves better than sparring: give it causes.",
        soft: "Your intelligence knows how to fight cleanly: clear arguments, quick decisions, frankness without brutality. You think fast and dare to speak, which makes you a valuable ally in debates and emergencies. This natural edge is best used for demanding projects: it gets blunt in petty arguments.",
        hard: "Your mind and your impulsiveness flare up together: words that come too fast, a rising tone, a contrary streak. Discussions quickly turn into duels, often despite yourself. Behind it: a combative mind that needs adversity worthy of it. Give it real problems to solve: it will make useful sparks instead of burning up exchanges.",
    },
    'Mercury-Jupiter': {
        conjunction: "Your mind sees wide: a need to understand meaning, not just facts. This conjunction gives an optimistic mind, gifted for teaching, persuading and connecting ideas. Its excess: generalizations and promises too many. When your vision rests on verified details, it becomes a true, communicative wisdom.",
        soft: "Understanding and passing on come to you together: you explain clearly, make people want to learn, and see the overall pattern without losing the person you are talking to. This aspect favors study, travel and everything that broadens the mind. It is a generous intelligence: it grows by being shared.",
        hard: "Your mind wants to take in everything: too many projects, too many promises, conclusions faster than checks. The intellectual enthusiasm is real but it skims. This aspect teaches rigor: one great verified idea is worth ten brilliant intuitions. Your vision needs method to become influence.",
    },
    'Mercury-Saturn': {
        conjunction: "Your mind builds: methodical thinking, measured speech, long-term memory. You say nothing you can't stand behind, and these rare words carry weight. This conjunction gives depth, sometimes at the cost of doubt: you may underestimate your intelligence because it is slow to conclude. It concludes correctly: that is better.",
        soft: "Your thinking has foundations: concentration, logic, an eye for the detail that counts. You learn for good, structure what others leave in a heap, and your word is as good as a contract. It is the intelligence of builders: it shines less quickly than others, but it holds, and people always end up relying on it.",
        hard: "Your mind censors itself: fear of saying something foolish, ruminated thoughts, a pessimism that filters out new ideas. This doubt often has an old history. But it hides real rigor: when you dare, your analyses are solid. Treat your skepticism as a verification tool, not as a verdict on your worth.",
    },
    'Mercury-Uranus': {
        conjunction: "Your brain runs faster than average: sudden intuitions, unexpected associations, solutions that come out of nowhere. This conjunction gives an inventive, original mind, allergic to conventional reasoning. Its flip side: nervousness and impatience with slower minds. Your genius is real: teaching is its last mile.",
        soft: "Your intelligence innovates effortlessly: you see the shortcuts, the fresh angles, what routine keeps others from seeing. At ease with technology and novelty, you learn quickly and differently. This talent loves unprecedented problems: the newer the question, the more your mind lights up.",
        hard: "Your mind is electric: ideas in bursts, difficulty holding a line, lightning boredom as soon as things repeat. You sometimes contradict by reflex, just to get some air. This nervousness is the price of a truly original mind: it needs projects worthy of it and breathing space. Structure your genius without taming it.",
    },
    'Mercury-Neptune': {
        conjunction: "Your mind thinks in images: a rich imagination, verbal intuition, a gift for poetry, the music of words, indirect languages. This conjunction sometimes blurs the line between what is perceived and what is imagined: distraction, vagueness, misunderstandings. Your mind isn't made for bookkeeping: it is made to translate the invisible. Give it its true subjects.",
        soft: "Intuition and reason work together: you understand both the lyrics and the music, the facts and the unsaid. This gift nourishes listening, creativity and work involving meaning and images. It also makes your explanations vivid: you make people see what you describe. It is a poetic intelligence: the practical world needs it more than it thinks.",
        hard: "Your mind and your imagination interfere with each other: fuzzy ideas, forgetfulness, a tendency to embellish or to understand what you were hoping to hear. Misunderstandings follow you as long as you don't check. The discipline of the concrete (writing things down, rephrasing, confirming) brings out the best: a truly inspired way of thinking, able to grasp what logic alone can't see.",
    },
    'Mercury-Pluto': {
        conjunction: "Your mind digs: a need to understand what hides beneath appearances, a nose for the unsaid, questions that go straight to the sore spot. This conjunction gives an investigator's intelligence and words that leave a mark. Its shadow: rumination and suspicion. Your lucidity is a powerful lamp: shine it, without questioning everyone as a suspect.",
        soft: "Your thinking naturally goes to the essential: you detect hidden stakes, understand motivations, and know how to keep a secret. This depth makes you a valuable adviser in complex situations. It is a quiet strategic intelligence: it sees far because it sees underneath.",
        hard: "Your mind can become obsessive: fixed ideas, suspicion, discussions experienced as power struggles. You want the truth, the whole truth, sometimes with a bulldozer. This intellectual intensity is a rare investigative force: aimed at puzzles worthy of it, it uncovers what no one else sees. Aimed at loved ones, it exhausts. Choose your investigations.",
    },

    // ── Venus ────────────────────────────────────────────────────────────────

    'Venus-Mars': {
        conjunction: "Desire and tenderness live in the same house: when you love, your whole being is involved. This conjunction gives magnetism, a direct warmth, a wholehearted art of loving. Its flip side: impatience in love and bonds that catch fire quickly. Your passion is a quality fire: it deserves wood that lasts.",
        soft: "For you, loving and desiring are in tune: no war of feelings, no lukewarmness. You express your attraction simply, receive affection without suspicion, and this ease keeps your relationships alive. It is a precious harmony between gentleness and intensity: the kind found in loves that don't burn out.",
        hard: "Your heart and your desire don't always beat together: attracted to what doesn't soothe you, soothed by what no longer attracts you. This tension gives your relationships a real but tiring vibration: conquests, friction, fresh starts. The point: stop demanding that the same person be both the blaze and the refuge in quick alternation. Both exist in the same place, but not at the same pace.",
    },
    'Venus-Jupiter': {
        conjunction: "Loving on a grand scale: emotional generosity, a taste for beauty, the pleasure of receiving and giving. This conjunction attracts goodwill, and often luck through the people you meet. Its excess: abundance that overflows: too many pleasures, too much spending, too many yeses. Your heart is a celebration: just make sure it doesn't go on without you.",
        soft: "Relationships go well for you: natural warmth, sure taste, a generosity that draws generosity. Encounters open doors for you, and your emotional optimism brightens your loved ones' lives. This ease is real luck: it gives its best when you put it in the service of deep relationships, not just pleasant ones.",
        hard: "Your heart always wants a little more: idealization, compensating pleasures, difficulty being content with what is there. This thirst for the emotional absolute is beautiful, but it wears out real relationships, which are always smaller than the dream. The turning point: looking for intensity in depth rather than in novelty. The 'more' you are looking for is a 'better'.",
    },
    'Venus-Saturn': {
        conjunction: "You take love seriously: faithfulness, modesty, a commitment that isn't given lightly. This conjunction gives bonds that last and rare loyalty. Its shadow: the fear of not deserving to be loved, which makes you keep your distance. Your reserve is not coldness: but tell that to the people who love you.",
        soft: "Your heart knows how to build: constancy, loyalty, a preference for what is true over what is dazzling. You don't love quickly, you love well: your relationships age like good houses, gaining value. This emotional reliability is a discreet treasure: those who know you know what it is worth.",
        hard: "Between the wish to love and the fear of being disappointed, your heart hesitates: protective distances, a feeling that you have to earn affection, relationships where something holds back. This caution has a history, but it is not your destiny: this aspect makes for loves that ripen late and last long. Every emotional risk taken consciously loosens the old armor.",
    },
    'Venus-Uranus': {
        conjunction: "Your heart needs air: sudden attractions, a refusal of bonds that confine, love and freedom demanded together. This conjunction gives an unusual charm and relationships off the beaten track. Its challenge: duration, which you sometimes confuse with a cage. The bond that suits you exists: it will have open windows.",
        soft: "You love without imprisoning: your affection lets people breathe, your originality refreshes relationships, and you stay curious about the other person instead of taking them for granted. This blend of warmth and freedom is rare: it makes for couples that stay alive and friendships that cross the years without freezing.",
        hard: "Your need for love and your need for freedom step on each other's toes: sudden infatuations, equally sudden weariness, a feeling of suffocating as soon as the bond stabilizes. This is not fickleness: it is a freedom that hasn't yet found its place in intimacy. Negotiate space instead of taking it by running away: lasting love can be an open space.",
    },
    'Venus-Neptune': {
        conjunction: "You love with your soul: deep romanticism, compassion, an attraction to beauty that uplifts. This conjunction gives an artist's heart and an almost unconditional capacity for love. Its risk: loving a dream rather than a person, and paying for it in disillusionment. Your ideal is precious: offer it to real people.",
        soft: "Your heart perceives beauty everywhere: in people, art, moments. This emotional sensitivity brings gentleness to your relationships and real inspiration: you make what you touch more beautiful. It also attracts confidences: people sense a welcome without judgment in you. It is a love that does good, to be measured out without forgetting yourself.",
        hard: "The dreamed-of love and the real one compete for your heart: idealizations, disappointments, sometimes an attraction to people who need saving. You love what the person could be; meanwhile, they simply are. This path leads to great emotional wisdom: loving lucidly without closing your heart. Tenderness without illusion is your destination.",
    },
    'Venus-Pluto': {
        conjunction: "You love deeply or not at all: intense attachments, absolute loyalty, a need for truth in the relationship. This conjunction gives real magnetism and loves that transform. Its shadow: possessiveness and emotional power games. Loving without holding on: that is the learning that releases all the power of your heart.",
        soft: "Your emotional depth is tamed: you know how to love intensely without smothering, get through a relationship's crises without breaking it, and regenerate the bonds that matter. Others sense that with you, they can be whole. It is a love that isn't afraid of reality: it always comes out stronger.",
        hard: "In love, intensity serves as proof for you: passions, jealousy, a fear of losing that grips too tight. Lukewarm bonds bore you, strong ones consume you. Behind this fire: a memory of lack or betrayal that asks to be repaired. A safe bond is not one you control: it is one where you can be seen entirely. Aim for that one.",
    },

    // ── Mars ─────────────────────────────────────────────────────────────────

    'Mars-Jupiter': {
        conjunction: "Energy and faith together: when you believe in something, your strength multiplies. This conjunction gives boldness, endurance and a rousing enthusiasm: a true entrepreneur's or captain's temperament. Its excess: too much at once, then nothing. Consistency is your only real opponent: beat it, and few things will resist you.",
        soft: "Your energy is well aimed: you act with confidence, dare at the right moment, and your initiatives often hit the mark. This blend of drive and vision moves projects forward and motivates teams. It is a dynamic kind of luck: it multiplies when you aim big and honest.",
        hard: "Your fervor outruns your strength: too many fronts open, promises of energy your body has to pay for, impatience when results drag. This aspect gives real power of action, but poorly measured. Learn tempo: one big goal, stages, rest you own. Your channeled fervor can move a mountain, not ten.",
    },
    'Mars-Saturn': {
        conjunction: "Brake and accelerator under the same foot: your energy is powerful but controlled, sometimes to the point of inhibition. This conjunction forges a marathon runner's endurance: long effort, discipline, precision. Its shadow: harshness toward yourself. Your strength doesn't need to be punished to be reliable: it already is.",
        soft: "Your energy is disciplined without being bridled: you know how to measure your effort, go the distance and finish what you start. This mastery gives formidable efficiency and natural authority in action. It is the strength of craftspeople and strategists: less spectacular than fervor, infinitely more dependable.",
        hard: "Your drive runs into an inner wall: alternating intense effort and blockages, frustration, a feeling of braking and accelerating at the same time. This friction, exasperating in youth, forges exceptional tenacity: you learn to move forward with resistance. The greatest endurance is born here. Be patient with your patience.",
    },
    'Mars-Uranus': {
        conjunction: "Your energy is a flash of lightning: instant decisions, exceptional reflexes, a need for free, unsupervised action. This conjunction gives courage for the unprecedented: you dare what no one has tried. Its flip side: recklessness and impulsive moves. Your boldness is a rare gift: save it for the leaps worth taking.",
        soft: "Your boldness is well wired: you dare quickly but rarely wrongly, improvise with composure, and refresh collective action with unexpected initiatives. This blend of nerve and intuition is precious in emergencies and in innovation. It wears out in routine: give it something new regularly.",
        hard: "Your energy hates constraints: impulsiveness, impatience, abrupt gestures, revolt when a framework is imposed on you. Mishaps come from there: acting before sensing. Yet this electricity is a real force for innovation. The work: putting half a second between the impulse and the act. That tiny gap changes everything.",
    },
    'Mars-Neptune': {
        conjunction: "Your action follows an invisible compass: you act out of inspiration, for an ideal, rarely just to win. This conjunction gives a subtle energy: charm in action, intuitive strategy, devotion. Its risk: scattering and fuzzy battles. When the cause is clear and embodied, your strength becomes surprisingly effective.",
        soft: "Your energy and your intuition dance together: you sense when to act, how to approach, where the effort will pay off. This gives a gentle efficiency, without forcing, and a real talent for actions that have meaning: helping, creating, passing things on. It is the strength of water: it doesn't attack, it finds the way through.",
        hard: "Your energy blurs at times: fuzzy motivations, unexplained slumps, actions sabotaged by doubt or an impossible ideal. You can fight for mirages and stay passive before what matters. The key: concrete, short, verifiable goals. Inspiration comes back faster through action than through waiting.",
    },
    'Mars-Pluto': {
        conjunction: "An uncommon underlying strength: total will, endurance in extremes, the ability to rise from your ashes. This conjunction does nothing halfway: when you commit, it is completely. Its shadow: crushing, yourself or others, when the power overflows. Taming this force without extinguishing it: that is your inner martial art.",
        soft: "Your power is integrated: you act with deep determination but without violence, hold firm in ordeals that floor others, and know where to direct your effort. This quiet strength impresses without threatening. It gives its best in big challenges: rebuilding, transforming, cleaning things up.",
        hard: "Your will can become a steamroller: power struggles, cold anger, obstinacy beyond reason. When you want something, the world has to bend: and of course, it resists. This colossal energy needs an opponent its size: a body of work, a cause, an immense challenge. Against people, it destroys; against problems, it accomplishes.",
    },

    // ── Jupiter ──────────────────────────────────────────────────────────────

    'Jupiter-Saturn': {
        conjunction: "Drive and structure together: you want to grow, but on solid ground. This conjunction, which is rare (once every twenty years), gives a sense of long-term projects: vision plus method. Its challenge: alternating faith and doubt. When the two cooperate, you build what lasts: it is the signature of great builders.",
        soft: "Optimism and realism balance each other in you: you think big without losing the ground, you doubt without getting discouraged. This sound judgment makes you a pillar in projects: the one who knows when to speed up and when to consolidate. It is a practical wisdom: it turns ambitions into achievements.",
        hard: "Your confidence and your caution contradict each other: impulses cut short by doubt, caution you regret, a feeling of two voices debating every decision. This back-and-forth is tiring, but it refines a rare judgment: neither naive nor timid. Learn to let them speak in order: enthusiasm proposes, rigor disposes. Together, they make great trajectories.",
    },
    'Jupiter-Uranus': {
        conjunction: "Faith in the new: a need to explore, invent, break ceilings. This conjunction gives flashes of opportunity: sudden chances that you are one of the few to dare to seize. Its flip side: unstable projects. Your freedom is fruitful when it builds: revolutionize, but leave foundations.",
        soft: "Luck comes to you through the unexpected: chance encounters, happy turns, intuitions that open doors. You welcome change as an ally, and it repays you well. This flair for unprecedented opportunities is capital: the great advances of your life will rarely be labeled 'planned'.",
        hard: "Your need for expansion grows impatient: a wish to change everything at once, risky bets, rebellion against even useful limits. Enthusiasms sometimes come down hard. This visionary energy needs a guiding thread: a stable direction in which your successive revolutions add up instead of canceling each other out.",
    },
    'Jupiter-Neptune': {
        conjunction: "Faith in its purest form: a need for an ideal, for transcendence, for a horizon bigger than ordinary life. This conjunction gives inspiration, generosity, sometimes a real spiritual or artistic dimension. Its risk: mirages: promises too good to be true, easy paradises. Keep your immense faith: just check the addresses.",
        soft: "Ideal and confidence join forces: you believe things have meaning, and this discreet faith carries you, especially through difficult passages. It also gives generosity: a wish to uplift, to help, to share beauty. It is an inner wealth that radiates: people leave your company with more hope.",
        hard: "Your thirst for the ideal overflows reality: immense expectations, disillusionment in proportion, the temptation to escape into dreams, belief or excess. The world always seems to fall short of what it should be. The maturity of this aspect: embodying your ideal through modest, regular acts. Paradise is planted like a garden, not set up like a stage set.",
    },
    'Jupiter-Pluto': {
        conjunction: "Ambition in depth: a need to succeed big and true, to transform rather than accumulate. This conjunction gives an impressive power of conviction and an ability to regenerate everything you touch. Its shadow: excess and an appetite for power. Your power is real: put it in the service of what helps others grow.",
        soft: "Your confidence has deep roots: you know how to mobilize resources, yours as well as other people's, and help what deserves it grow. This discreet talent for fruitful transformation naturally attracts responsibilities. Used ethically, it makes solid successes that benefit people beyond you.",
        hard: "Your ambition can become all-consuming: all or nothing, victories that call for the next one, convictions imposed more than shared. This hunger is really a search for meaning that is eating the wrong food. The real question is not 'more', but 'what for'. Find the cause bigger than you: your power will finally find its peace there.",
    },

    // ── Saturn ───────────────────────────────────────────────────────────────

    'Saturn-Uranus': {
        conjunction: "Order and rupture live together in you: respect for what is solid, a need for what is new. This conjunction gives a rare talent: reforming without destroying, modernizing what deserves to last. Its challenge: the pull between security and freedom. You are a bridge between two worlds: it is uncomfortable, and precious.",
        soft: "You know how to change without breaking: innovating methodically, freeing gradually, giving structure to new ideas. This blend of rigor and boldness is highly sought after: it is the mark of effective reformers. Your freedom has foundations: so it can go far.",
        hard: "Stability and change fight inside you: periods of rigid discipline, then a brutal need to break everything; the tension between duty and freedom. Its resolution: frameworks you choose, that can be revised, that are yours. Neither prison nor clean slate: living structures that you can evolve without overturning them.",
    },
    'Saturn-Neptune': {
        conjunction: "Dream and rigor married: you can give ideals a body and the subtle a form. This conjunction makes disciplined artists, pragmatic idealists, organized caregivers. Its challenge: swinging between disenchantment and escape. Your work: building meaning, patiently, in the real world.",
        soft: "Ideal and realism cooperate: you know what matters and how to make it exist. It is a discreet gift: making the invisible concrete: a project with a soul, help that gets organized, a work that holds. Neither cynicism nor naivety: the world badly needs this blend.",
        hard: "Your dreams and your fears pass the ball back and forth: ideals discouraged by realism, duties sabotaged by escape, doubts about the meaning of your efforts. This fog raises a deep question: what is the point of building? The answer comes by building small and true: every aligned act clears a little of the mist. Meaning is made.",
    },
    'Saturn-Pluto': {
        conjunction: "Endurance in its purest form: the ability to go through the worst and come out rebuilt. This conjunction gives a gravity, a depth and a resilience that nothing artificial can provide. Its shadow: hardness and an underlying pessimism. You are carved from rock: don't forget that rock can also give shelter.",
        soft: "Your solidity goes down to the bone: you know how to last, clean things up and rebuild on sound foundations. Crises don't find you unarmed: you know their grammar. This deep mastery makes you a pillar in collective storms. It is an austere and precious strength: the one that remains when everything else has given way.",
        hard: "Life has seemed to demand a lot of you: structuring ordeals, a feeling of having to hold on alone, distrust of anything easy. This aspect forges hard: it gives an exceptional power to rebuild, at the risk of closing off. The challenge is not holding on (you know how to), but staying open while holding on. True strength doesn't need armor.",
    },

    // ── Uranus, Neptune, Pluto (generational aspects) ────────────────────────

    'Uranus-Neptune': {
        conjunction: "A generational aspect: the intuition of change and the dream of another world, carried by an entire age group. Personally, it gives a sensitivity to invisible shifts: you sense turning points in an era before they become visible. Its house in your chart shows where this antenna picks up the signal best.",
        soft: "Your originality and your intuition are in tune: you innovate with meaning and dream with boldness. This generational aspect becomes personal through its house: there, you know how to reinvent without betraying what matters. It is a discreet scout's talent: following what makes you different rarely takes you to the wrong place.",
        hard: "Restlessness and vagueness can take turns: a need for change without a clear direction, ideals that follow one another without settling. This generational aspect becomes personal through its house: there, learn to tell real intuition apart from mere dizziness. A chosen, revisable course is worth more than a hundred successive revelations.",
    },
    'Uranus-Pluto': {
        conjunction: "A generational aspect: the need to radically transform what has become rigid. Personally, its house shows where you carry this energy of change: there, you can't settle for touch-ups. Your radicalism is legitimate there: give it a body of work rather than a war.",
        soft: "Change and depth cooperate: you know how to transform without brutality, modernize what is stuck, accompany transformations. This generational aspect becomes a personal talent in its house: there, crises find you surprisingly competent. You make something new out of rubble: that is real power.",
        hard: "A tension between rupture and power runs through your generation: break everything, or control everything. Personally, its house shows where this intensity shakes you up: imposed changes, needs for freedom that run into bigger forces. Your margin: choosing your revolutions instead of enduring them.",
    },
    'Neptune-Pluto': {
        conjunction: "An aspect of an era more than of a person: the dissolution and rebirth of the great collective narratives. Its house in your chart shows where you feel these deep currents most: there, your personal life crosses shared history.",
        soft: "This aspect, shared by several generations, links the collective dream and deep transformation. Personally, it works in the background: a discreet ability to sense the underground shifts of your time. Its house shows where this perception can become a concrete asset.",
        hard: "A rare, generational aspect: the tension between collective ideals and the forces of transformation. Its house in your chart shows where you feel this pull of the era most: there, keep your own course amid opposing currents.",
    },
};
