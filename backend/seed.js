// Fills the local database with demo users, blogs and comments.
// Run with: npm run seed
// Only adds data, and skips users and blogs that already exist.
import dotenv from "dotenv";
import mongoose from "mongoose";
import User from "./models/User.js";
import Blog from "./models/Blog.js";
import Comment from "./models/Comment.js";

dotenv.config();

const PASSWORD = "password123";

const users = [
  ["Maya Torres", "maya", "Support main. Yes, I saw you flanking. No, I can't heal through walls."],
  ["Leo Park", "leo", "Hero shooter addict, currently pretending I don't care about my rank."],
  ["Amina Idrissi", "amina", "Home cook from Casablanca. Everything is better with preserved lemon."],
  ["Jonas Weber", "jonas", "Developer, Linux tinkerer, owner of too many keyboards."],
  ["Priya Nair", "priya", "Slow travel, street food and overpacked backpacks."],
  ["Sam Carter", "sam", "Indie games, cozy games, games I will definitely finish one day."],
  ["Nora Lind", "nora", "Runner, reader, recovering night owl."],
  ["Youssef Amrani", "youssef", "Student. Writing about films, music and surviving exams."],
].map(([name, key, bio]) => ({ name, key, bio, email: `${key}@example.com` }));

const p = (...paragraphs) => paragraphs.map((t) => `<p>${t}</p>`).join("");
const h = (text) => `<h2>${text}</h2>`;
const ul = (...items) => `<ul>${items.map((t) => `<li>${t}</li>`).join("")}</ul>`;
const ol = (...items) => `<ol>${items.map((t) => `<li>${t}</li>`).join("")}</ol>`;

// [author, title, summary, tags, content, published]
const blogs = [
  ["maya", "Five Habits That Made Me a Better Overwatch Support", "Healing more isn't the same as helping more. These small habits changed how my games feel.", ["overwatch", "gaming", "support"],
    p("For a long time I judged my games by the healing number on the scoreboard. Then I watched my own replays and saw how often I was healing people who were never in danger.") + h("What actually helped") + ul("Standing near cover before the fight starts, not after", "Dealing damage whenever nobody needs me", "Saving my escape ability for the dive I know is coming", "Tracking one enemy ultimate instead of trying to track all of them", "Dying less, which beats every other tip here") + p("None of this needs great aim. It mostly needs you to stop staring at health bars.")],
  ["maya", "Why I Keep Coming Back to Ana", "She has no mobility, she punishes every mistake, and I still pick her every single time.", ["overwatch", "ana", "gaming"],
    p("Ana is the hero I have lost the most games on and the one I have had the most fun with. A good sleep dart feels better than any play of the game.", "She asks for aim, positioning and patience all at once. Throw the biotic grenade too early and you have nothing left when the fight really starts.") + h("My advice for new Ana players") + p("Practise hitting your own teammates first. It sounds silly, but a moving Genji is harder to heal than most enemies are to shoot.")],
  ["leo", "Climbing Ranked Solo Without Losing Your Mind", "Solo queue is chaos. Here is how I stay calm, play fewer heroes and actually improve.", ["overwatch", "ranked", "gaming"],
    p("You can't control your teammates, so stop spending energy on them. That one sentence did more for my rank than any aim trainer.") + ol("Pick two or three heroes and stick with them", "Stop after two losses in a row", "Review one lost game a week", "Mute chat the moment it stops being useful") + p("Ranked is a long average. One terrible game means nothing, and neither does one amazing one.")],
  ["leo", "Marvel Rivals: First Impressions From an Overwatch Player", "I expected a clone. What I found was louder, messier and a lot more fun than I was ready for.", ["marvel rivals", "overwatch", "gaming"],
    p("My first hour in Marvel Rivals was pure confusion. Everything was exploding, someone was swinging past my head, and a shark had just swallowed half my team.", "The third-person camera changes more than I expected. You can peek corners safely, so fights feel less about reflexes and more about who commits first.") + h("What I love") + ul("Team-up abilities that reward unusual line-ups", "Destructible cover that keeps fights moving", "Heroes that feel just like their comic versions") + p("It isn't replacing Overwatch for me, but it has definitely earned its space on my drive.")],
  ["leo", "Overwatch vs Marvel Rivals: Which One Should You Play?", "They look similar from a distance. After plenty of hours in both, here is how I would choose.", ["overwatch", "marvel rivals", "gaming"],
    h("Pick Overwatch if") + ul("You prefer first-person shooting", "You like clean, readable fights", "You enjoy clearly defined roles") + h("Pick Marvel Rivals if") + ul("You love the characters", "You want big, chaotic team fights", "You prefer a third-person camera") + p("Honestly, try both. They are free to start, and the one your friends play will always be the better game.")],
  ["sam", "Jeff the Land Shark Is the Best Thing in Marvel Rivals", "A serious and completely unbiased case for the greatest hero ever added to a video game.", ["marvel rivals", "jeff", "gaming"],
    p("There are gods, super soldiers and billionaires in this game. I choose the small shark.", "He swims around under the floor, he heals people by spitting water at them, and his ultimate eats the enemy team. There is no better feeling than swallowing a group and taking them for a walk off the edge of the map.") + p("If you are on the other side of that ultimate, I am sorry. Actually, no, I'm not.")],
  ["sam", "A Beginner's Guide to Roles in Marvel Rivals", "Vanguard, Duelist or Strategist? A quick explanation of what each role is meant to do.", ["marvel rivals", "guide", "gaming"],
    h("Vanguard") + p("You take up space. Your job is to stand where the enemy wants to be and make that a problem for them.") + h("Duelist") + p("You finish fights. Look for targets that are alone or low instead of shooting the closest tank forever.") + h("Strategist") + p("You keep the team alive and turn fights around. Stay behind someone large.") + p("Try each role for a few matches before you settle. Knowing what the others need makes you better at your own.")],
  ["sam", "Cozy Games for When You're Tired of Losing Ranked", "No timers, no toxic chat, no rank to lose. Four games I open when I need to breathe.", ["gaming", "cozy games", "indie"],
    p("Sometimes the healthiest thing you can do after a losing streak is water some pixel crops.") + ul("<strong>Stardew Valley</strong>: one more day, every time", "<strong>A Short Hike</strong>: an afternoon-sized hug", "<strong>Unpacking</strong>: weirdly emotional for a game about boxes", "<strong>Dorfromantik</strong>: peaceful tiles, dangerous for your bedtime") + p("What do you play to relax? I always need more for the backlog I'm not finishing.")],
  ["sam", "My Backlog Has Won, and That's Okay", "I own more games than I will ever finish. Here is how I stopped feeling guilty about it.", ["gaming", "opinion"],
    p("At some point a backlog stops being a to-do list and becomes a library. Nobody walks into a library and feels bad about not having read everything.", "Now I keep three games installed. If I don't feel like opening one for a month, it goes. No guilt, no completion percentage.")],
  ["amina", "Chicken Tagine With Preserved Lemon and Olives", "My grandmother's version, with measurements, which she would find very funny.", ["cooking", "moroccan", "recipe"],
    p("This is the dish I make when people visit, because the house smells incredible before they even sit down.") + h("Ingredients") + ul("8 chicken thighs", "2 large onions, sliced", "3 garlic cloves", "1 teaspoon each of ginger, turmeric and black pepper", "A pinch of saffron", "1 preserved lemon", "A handful of green olives", "Fresh coriander and parsley") + h("Method") + ol("Coat the chicken in the spices, garlic and olive oil. Rest it for an hour.", "Soften the onions, then add the chicken and a glass of water.", "Cover and cook gently for about 50 minutes, until tender and cooked through.", "Add the lemon and olives for the last 10 minutes.") + p("Serve with bread, never with a fork.")],
  ["amina", "The 15-Minute Tomato Pasta I Make Every Week", "Cheap, fast and better than it has any right to be. The trick is in the pasta water.", ["cooking", "recipe", "quick meals"],
    ol("Put the pasta on to boil in salted water.", "Gently fry four sliced garlic cloves in plenty of olive oil.", "Add a tin of good tomatoes and a pinch of chilli, and simmer.", "Move the pasta into the sauce a minute early, with a ladle of its water.", "Toss hard until glossy and finish with basil.") + p("That starchy water is what makes the sauce cling. Don't pour it all down the sink like I did for ten years.")],
  ["amina", "Moroccan Mint Tea, Done Properly", "It's more than a drink, it's how we say hello. Here is how to make it at home.", ["cooking", "moroccan", "tea"],
    p("If you visit a Moroccan home, tea will appear. Saying no is technically possible, but I have never seen it work.") + ol("Rinse a spoonful of gunpowder green tea with boiling water and discard the water.", "Add a big handful of fresh mint and sugar to taste.", "Fill the pot with boiling water and let it steep for a few minutes.", "Pour a glass, return it to the pot, and repeat to mix.", "Pour from high up to get the foam.") + p("The high pour takes practice. Start over the sink.")],
  ["amina", "Beginner Bread: One Bowl, No Kneading", "Four ingredients and a long nap. If you can stir, you can make this loaf.", ["cooking", "baking", "recipe"],
    p("Mix 400g of bread flour, 300ml of water, 8g of salt and a quarter teaspoon of instant yeast. Cover it and go to bed.", "The next day, shape it into a ball and let it rest while a lidded pot heats in the oven at 230°C. Bake for 30 minutes covered and about 15 uncovered.") + p("Let it cool before cutting. I know. I can't do it either.")],
  ["jonas", "Docker Finally Clicked for Me When I Stopped Overthinking It", "Images, containers and volumes, explained the way I wish someone had explained them to me.", ["programming", "docker", "web"],
    p("I avoided Docker for years because every explanation started with a diagram of a ship.") + ul("An <strong>image</strong> is a recipe", "A <strong>container</strong> is the meal you made from it", "A <strong>volume</strong> is the fridge, where things survive after the meal is gone") + p("Start with one database in one container. Once you have deleted and recreated it without losing your data, the rest makes sense.")],
  ["jonas", "What I Learned Building My First MERN App", "MongoDB, Express, React and Node: what went well, what hurt, and what I'd do differently.", ["programming", "mern", "javascript"],
    p("The best thing about the MERN stack is writing one language everywhere. The worst thing is also writing one language everywhere.") + h("Lessons") + ul("Validate on the server, even if the form already does", "Never commit your .env file", "Handle loading and error states from day one", "Test with more than three rows of data") + p("It wasn't pretty, but it worked, and shipping something imperfect taught me more than another tutorial would have.")],
  ["jonas", "The Keyboard Rabbit Hole: A Cautionary Tale", "It began with one mechanical keyboard. Please learn from my mistakes, and my bank statement.", ["tech", "keyboards", "hobbies"],
    p("You buy one because the switches feel nice. Then you read that there are other switches. Then you own a tool for removing switches.", "My honest advice: buy one decent hot-swappable board, try a few switch samples, and close every forum tab immediately.")],
  ["jonas", "Small Git Habits That Save Me Every Week", "Nothing clever, just a few boring routines that have rescued me more times than I can count.", ["programming", "git", "productivity"],
    ul("Commit small, with messages future you can understand", "Read your own diff before pushing", "Use a branch even for tiny changes", "Remember that git reflog exists before you panic") + p("Boring is good. Boring means I get to stop working on time.")],
  ["priya", "Three Days in Marrakech on a Student Budget", "Riads, rooftop sunsets and more orange juice than is sensible, without emptying your account.", ["travel", "morocco", "budget"],
    h("Day one") + p("Get lost in the medina on purpose. You will get lost anyway, so you might as well enjoy it.") + h("Day two") + p("Visit the gardens early, before the crowds and the heat. Spend the afternoon on a rooftop with mint tea.") + h("Day three") + p("Take a day trip towards the Atlas Mountains. The change in air alone is worth it.") + p("Eat where the queue is local, and agree on taxi prices before you get in.")],
  ["priya", "Pack Less: What I Actually Use on a Two-Week Trip", "After years of carrying things I never touched, this is the list that finally stuck.", ["travel", "packing", "tips"],
    ul("Four tops, two bottoms, one layer for the cold", "One pair of shoes you can walk all day in", "A small towel, a power bank and a universal adapter", "A tote bag that folds into nothing") + p("If you are packing something just in case, ask whether you could buy it there. You almost always can.")],
  ["priya", "In Defence of Travelling Alone", "It's awkward for about a day. After that it might be the best trip you ever take.", ["travel", "solo travel", "opinion"],
    p("The first dinner alone is the hardest. You sit down, pretend to read the menu for ten minutes, and then realise nobody is looking at you.", "After that it is freedom. You eat when you're hungry, leave when you're bored, and talk to people you would never have noticed with a friend next to you.") + p("Share your plans with someone at home, trust your instincts, and go.")],
  ["nora", "Couch to 5K: An Honest Diary", "I hated running. Nine weeks later I still complain, but now I do it while running.", ["fitness", "running", "health"],
    p("<strong>Week 1:</strong> Sixty seconds of running felt like a personal attack.", "<strong>Week 4:</strong> I went out in the rain and nobody made me.", "<strong>Week 9:</strong> Thirty minutes without stopping. I was slow, and I was thrilled.") + p("My only tip is to run slower than you think you should. If you can't talk, ease off.")],
  ["nora", "How I Started Reading Again", "My attention span was in pieces. These small changes got me back to finishing books.", ["books", "habits", "lifestyle"],
    ul("Ten pages a day, no more pressure than that", "Phone in another room", "Quitting books I don't like, without guilt", "Always having the next one ready") + p("Short books count. Audiobooks count. Comics count. It all counts.")],
  ["nora", "A Morning Routine for People Who Hate Mornings", "No ice baths and no 5 a.m. alarm. Just three things that make the day start less badly.", ["lifestyle", "habits", "health"],
    ol("Open the curtains straight away", "Drink a glass of water before the coffee", "Don't look at your phone for the first fifteen minutes") + p("That's it. I tried the two-hour routines. I lasted two days.")],
  ["youssef", "Surviving Exam Season Without Living on Energy Drinks", "What worked for me after two semesters of doing it very wrong.", ["student life", "study", "tips"],
    p("Rereading notes feels productive, but testing yourself is what works for me. Close the book and write down what you remember.") + ul("Study in short blocks with real breaks", "Do past papers early, not the night before", "Sleep, because the all-nighter never pays off") + p("And tell your friends you're all equally lost. It helps.")],
  ["youssef", "Films That Are Better the Second Time", "Some films only show you what they are once you know how they end.", ["movies", "opinion"],
    ul("<strong>The Prestige</strong>: it tells you everything in the first minute", "<strong>Parasite</strong>: every staircase matters", "<strong>Arrival</strong>: a completely different film on rewatch", "<strong>Knives Out</strong>: watch everyone's faces in the background") + p("Tell me yours in the comments, with no spoilers please.")],
  ["youssef", "The Perfect Study Playlist Doesn't Exist, but This Is Close", "Lo-fi, film scores and game soundtracks, ranked by how little they distract me.", ["music", "study", "student life"],
    ol("Game soundtracks, which are made to keep you focused", "Film scores, as long as you skip the battle scenes", "Lo-fi beats, the reliable classic", "Anything with lyrics I know, which means I'm now singing and not studying")],
  ["leo", "Draft: My Marvel Rivals Duelist Tier List", "Unfinished, and probably going to make people angry.", ["marvel rivals", "draft"], p("Still testing a few heroes before I publish this one."), false],
  ["amina", "Draft: Harira for a Crowd", "Working out the quantities for twenty people.", ["cooking", "moroccan", "draft"], p("Need to test the lentil to chickpea ratio again."), false],
];

const commentsByTopic = {
  overwatch: ["The part about dying less is painfully true.", "Sending this to my whole stack.", "As a tank main, thank you for saying this.", "Two losses and stop. I needed to hear that."],
  "marvel rivals": ["Jeff players are a menace and I respect it.", "The destruction is my favourite part too.", "Strategist mains deserve a medal.", "I came for the characters and stayed for the chaos."],
  gaming: ["Adding this to my list right now.", "Couldn't agree more.", "What platform do you play on?"],
  cooking: ["Made this last night and there were no leftovers.", "Can I swap the fresh herbs for dried?", "My kitchen smells amazing, thank you!", "Finally a recipe that gets to the point."],
  programming: ["The fridge analogy finally made it click.", "Learned the .env lesson the hard way.", "Great write-up, very clear."],
  travel: ["Going next spring, so this is perfect timing.", "The packing advice is spot on.", "Loved reading this one!"],
  other: ["Really enjoyed this, thanks for sharing.", "This is exactly what I needed today.", "Saving this for later.", "More posts like this please!"],
};

// Repeatable "random" numbers, so every run gives the same data
let state = 42;
const random = (max) => {
  state = (state * 1103515245 + 12345) % 2147483648;
  return Math.floor((state / 2147483648) * max);
};

const seed = async () => {
  const uri = process.env.MONGODB_URI || "";
  // These accounts share a known password, so never add them to a remote database
  if (!/^mongodb:\/\/(127\.0\.0\.1|localhost)[:/]/.test(uri)) {
    throw new Error("Refusing to seed: MONGODB_URI is not a local database");
  }
  await mongoose.connect(uri);

  const HOUR = 60 * 60 * 1000;
  const now = Date.now();
  const ids = {};
  const added = { users: 0, blogs: 0, comments: 0 };

  for (const { key, ...data } of users) {
    let user = await User.findOne({ email: data.email });
    if (!user) {
      user = await User.create({
        ...data,
        password: PASSWORD,
        createdAt: new Date(now - (90 + random(200)) * 24 * HOUR),
      });
      added.users++;
    }
    ids[key] = user._id;
  }

  for (const [author, title, summary, tags, content, published = true] of blogs) {
    const createdAt = new Date(now - (24 + random(80 * 24)) * HOUR);
    const views = published ? 20 + random(900) : 0;
    const likes = Math.floor((views * (5 + random(20))) / 100);

    const topic = Object.keys(commentsByTopic).find((t) => tags.includes(t)) || "other";
    const texts = [...commentsByTopic[topic]];
    const readers = users.map((u) => u.key).filter((key) => key !== author);
    const comments = [];
    for (let i = published ? random(4) : 0; i > 0 && texts.length; i--) {
      const date = new Date(createdAt.getTime() + (1 + random(22)) * HOUR);
      comments.push({
        _id: new mongoose.Types.ObjectId(),
        content: texts.splice(random(texts.length), 1)[0],
        user: ids[readers.splice(random(readers.length), 1)[0]],
        createdAt: date,
        updatedAt: date,
      });
    }
    comments.sort((a, b) => a.createdAt - b.createdAt);

    if (await Blog.exists({ title, author: ids[author] })) continue;

    const blog = new Blog({
      title, summary, tags, content, published, views, likes,
      author: ids[author],
      comments: comments.map((c) => c._id),
      createdAt,
      updatedAt: createdAt,
    });
    await blog.save({ timestamps: false });
    await Comment.insertMany(
      comments.map((c) => ({ ...c, blog: blog._id })),
      { timestamps: false }
    );
    added.blogs++;
    added.comments += comments.length;
  }

  console.log(`Added ${added.users} users, ${added.blogs} blogs, ${added.comments} comments`);
  console.log(`Password for every demo user: ${PASSWORD}`);
  users.forEach((u) => console.log(`  ${u.email}`));
};

seed()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
