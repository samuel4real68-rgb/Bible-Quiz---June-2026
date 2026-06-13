const QUESTIONS = [
  // MOSES
  { cat:"Moses", q:"How old was Moses when he appeared before Pharaoh to demand the release of Israel?", correct:"80 years old", wrong:["40 years old","60 years old","100 years old"], ref:"Exodus 7:7" },
  { cat:"Moses", q:"What did God reveal to Moses from the burning bush on Mount Horeb?", correct:'His holy name: "I AM WHO I AM"', wrong:["The Ten Commandments","The promised land","The ark of the covenant"], ref:"Exodus 3:14" },
  { cat:"Moses", q:"What did Moses lift up so that any Israelite bitten by a snake would live?", correct:"A bronze serpent on a pole", wrong:["His shepherd's staff","The ark of the covenant","A golden calf"], ref:"Numbers 21:8–9" },
  { cat:"Moses", q:"Why was Moses forbidden from entering the Promised Land?", correct:"He struck the rock instead of speaking to it as God commanded", wrong:["He worshipped the golden calf","He married a Cushite woman","He disobeyed Jethro's counsel"], ref:"Numbers 20:7–12" },
  { cat:"Moses", q:"On which mountain did Moses receive the Ten Commandments?", correct:"Mount Sinai", wrong:["Mount Nebo","Mount Carmel","Mount Zion"], ref:"Exodus 19–20" },
  { cat:"Moses", q:"Who held up Moses' arms during the battle against Amalek so Israel would prevail?", correct:"Aaron and Hur", wrong:["Joshua and Caleb","Eleazar and Phinehas","Aaron and Joshua"], ref:"Exodus 17:12" },

  // JOSHUA
  { cat:"Joshua", q:"What happened to the Jordan River when the priests carrying the ark stepped into it?", correct:"The water stopped flowing and stood in a heap", wrong:["It parted instantly from a distance","A bridge of dry ground appeared","The river turned to blood"], ref:"Joshua 3:15–16" },
  { cat:"Joshua", q:"What accompanied Israel as they marched around Jericho for seven days?", correct:"The ark of the LORD, preceded by seven priests with trumpets", wrong:["Chariots of war","The tabernacle","Three hundred soldiers"], ref:"Joshua 6:4" },
  { cat:"Joshua", q:"Which woman in Jericho hid the two spies and was saved when the city fell?", correct:"Rahab", wrong:["Deborah","Miriam","Tamar"], ref:"Joshua 2; 6:25" },
  { cat:"Joshua", q:"What great miracle occurred at Joshua's command during the battle at Gibeon?", correct:"The sun and moon stood still for about a whole day", wrong:["Fire fell from heaven on the enemy","A great earthquake swallowed the Amorites","An angel struck the army overnight"], ref:"Joshua 10:12–14" },
  { cat:"Joshua", q:"What sin caused Israel's defeat at Ai after their victory at Jericho?", correct:"Achan secretly took silver, gold, and a garment from Jericho", wrong:["The leaders failed to pray before battle","They did not circumcise their soldiers","They forgot to carry the ark into battle"], ref:"Joshua 7:1, 20–21" },

  // DAVID
  { cat:"David", q:"With what weapon did the young David defeat the giant Goliath?", correct:"A sling and a smooth stone", wrong:["A sword taken from a fallen Philistine","A spear given by King Saul","His bare hands"], ref:"1 Samuel 17:49–50" },
  { cat:"David", q:"Who was David's closest friend and Saul's son, who made a covenant with him?", correct:"Jonathan", wrong:["Abner","Joab","Ahimelech"], ref:"1 Samuel 18:1–3" },
  { cat:"David", q:"What great sin did David commit that caused Nathan the prophet to rebuke him?", correct:"He committed adultery with Bathsheba and arranged the death of her husband Uriah", wrong:["He built a high place for foreign gods","He numbered Israel without a proper offering","He refused to build the temple"], ref:"2 Samuel 11–12" },
  { cat:"David", q:"Which Psalm did David write after Nathan confronted him about his sin?", correct:"Psalm 51", wrong:["Psalm 23","Psalm 22","Psalm 32"], ref:"Psalm 51" },
  { cat:"David", q:"Why did God tell David he would not be the one to build the temple?", correct:"David was a man of war who had shed much blood", wrong:["David was too old","David had not been circumcised","The ark was still in a tent"], ref:"1 Chronicles 22:8" },

  // ESTHER
  { cat:"Esther", q:"What was the consequence for anyone who approached the king unsummoned?", correct:"Death, unless the king extended his golden sceptre", wrong:["Thirty days imprisonment","Exile from the kingdom","A heavy fine"], ref:"Esther 4:11" },
  { cat:"Esther", q:"What famous words did Esther speak before going unsummoned to the king?", correct:'"If I perish, I perish"', wrong:['"The Lord is my strength and shield"','"I will go in the strength of the Lord"','"Let justice roll like a river"'], ref:"Esther 4:16" },
  { cat:"Esther", q:"Who was Esther's cousin and guardian who raised her?", correct:"Mordecai", wrong:["Haman","Hegai","Ahasuerus"], ref:"Esther 2:7" },
  { cat:"Esther", q:"What had Haman built in preparation for Mordecai's execution?", correct:"A gallows fifty cubits high", wrong:["A pit outside the city wall","A lion's den","A prison in the palace dungeon"], ref:"Esther 5:14; 7:9" },
  { cat:"Esther", q:"What annual feast did Esther and Mordecai establish to commemorate Israel's deliverance?", correct:"The Feast of Purim", wrong:["The Feast of Tabernacles","The Feast of Firstfruits","The Day of Atonement"], ref:"Esther 9:26–28" },

  // WILDERNESS
  { cat:"Wilderness", q:"What food did God provide miraculously for Israel during forty years in the desert?", correct:"Manna — bread-like flakes that appeared each morning", wrong:["Quail alone for the entire journey","Fruit from miraculous trees","Grain from Egypt that never ran out"], ref:"Exodus 16:14–15" },
  { cat:"Wilderness", q:"How long did Israel wander in the wilderness before entering Canaan?", correct:"Forty years", wrong:["Twenty years","Seven years","Eighty years"], ref:"Numbers 14:33–34" },
  { cat:"Wilderness", q:"What happened to Korah and his companions when they rebelled against Moses and Aaron?", correct:"The earth opened and swallowed them alive", wrong:["They were struck by a plague","They were consumed by fire","They were driven out of the camp"], ref:"Numbers 16:31–33" },
  { cat:"Wilderness", q:"Which two spies gave a faithful report and were the only adults allowed to enter Canaan?", correct:"Caleb and Joshua", wrong:["Phinehas and Eleazar","Gad and Reuben","Shammua and Shaphat"], ref:"Numbers 14:6–8, 30" },
  { cat:"Wilderness", q:"What guided Israel through the wilderness by day and by night?", correct:"A pillar of cloud by day and a pillar of fire by night", wrong:["A shining star above the tabernacle","An angel with a drawn sword","The ark of the covenant carried in front"], ref:"Exodus 13:21–22" },
];

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildQuestion(q) {
  const options = shuffle([q.correct, ...q.wrong]);
  return {
    cat: q.cat,
    q: q.q,
    ref: q.ref,
    options,
    correctIndex: options.indexOf(q.correct)
  };
}

function getShuffledQuestions() {
  return shuffle(QUESTIONS).map(buildQuestion);
}

module.exports = { getShuffledQuestions };
