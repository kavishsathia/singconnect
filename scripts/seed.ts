/**
 * Mesh Seed Script
 *
 * Run with: npx tsx scripts/seed.ts
 *
 * Requires:
 * - NEXT_PUBLIC_SUPABASE_URL
 * - SUPABASE_SERVICE_ROLE_KEY
 * - OPENAI_API_KEY (optional, for embeddings)
 *
 * Creates 30 fake users, 10 posts, 5 census polls, 8 rallies, and some conversations.
 */

import { createClient } from "@supabase/supabase-js";
import { faker } from "@faker-js/faker";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !serviceRoleKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const interestPool = [
  "hiking", "chess", "cooking", "photography", "yoga", "reading",
  "gaming", "music", "travel", "cycling", "swimming", "painting",
  "pottery", "running", "board games", "coffee", "film", "writing",
  "gardening", "meditation", "climbing", "dancing", "volunteering",
  "baking", "tech", "design", "sustainability", "languages",
  "basketball", "tennis", "soccer", "martial arts", "surfing",
  "skateboarding", "knitting", "calligraphy", "wine tasting",
];

const locations = [
  "Downtown", "Midtown", "Brooklyn Heights", "Park Slope",
  "Upper West Side", "East Village", "Williamsburg", "SoHo",
  "Chelsea", "Harlem", "Astoria", "Long Island City",
  "Bushwick", "Greenwich Village", "Tribeca",
];

const rallyCategories = ["outdoor", "sports", "creative", "social", "food", "tech", "wellness"];

function pickRandom<T>(arr: T[], count: number): T[] {
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

async function seed() {
  console.log("🌱 Starting seed...\n");

  // ========================================
  // Create users via auth + profile
  // ========================================
  console.log("Creating users...");
  const userIds: string[] = [];

  for (let i = 0; i < 30; i++) {
    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();
    const username = `${firstName.toLowerCase()}${lastName.toLowerCase()}${faker.number.int({ min: 1, max: 99 })}`;
    const email = `${username}@mesh-demo.local`;

    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password: "meshuser123",
      email_confirm: true,
      user_metadata: { username, display_name: `${firstName} ${lastName}` },
    });

    if (authError) {
      console.error(`  Failed to create auth user ${username}:`, authError.message);
      continue;
    }

    const userId = authData.user.id;
    const interests = pickRandom(interestPool, faker.number.int({ min: 3, max: 7 }));
    const location = locations[Math.floor(Math.random() * locations.length)];
    const bio = faker.lorem.sentences({ min: 1, max: 3 });

    // Profile is auto-created by trigger; update with seed data
    const { error: profileError } = await supabase.from("users").update({
      bio,
      interests,
      location,
    }).eq("id", userId);

    if (profileError) {
      console.error(`  Failed to update profile for ${username}:`, profileError.message);
      continue;
    }

    userIds.push(userId);
    process.stdout.write(`  ${i + 1}/30 users created\r`);
  }
  console.log(`\n  ✓ ${userIds.length} users created\n`);

  if (userIds.length < 5) {
    console.error("Not enough users created. Aborting.");
    process.exit(1);
  }

  // ========================================
  // Create posts
  // ========================================
  console.log("Creating posts...");
  const postContents = [
    "Just discovered an amazing coffee shop on the east side. The pour-over is incredible. Anyone been to Blue Mountain?",
    "Looking for a running buddy for weekend mornings. I usually do 5-8km around the park. All paces welcome!",
    "Started learning pottery last month and I'm completely hooked. There's something meditative about working with clay.",
    "Book recommendation: just finished 'The Midnight Library'. Changed my perspective on a lot of things.",
    "Anyone else noticed how much better the neighborhood farmers market has gotten? The honey vendor is new and amazing.",
    "Thinking about starting a community garden on the empty lot near 5th street. Would anyone be interested in helping?",
    "Just moved to the area and I'm overwhelmed by how friendly everyone is. Thanks for the warm welcome!",
    "Pro tip: the museum is free on Thursday evenings. Great way to unwind after work.",
    "Made homemade pasta for the first time today. It's easier than you think and tastes incredible.",
    "The sunset from the rooftop today was absolutely stunning. These are the moments that make city living worth it.",
  ];

  for (let i = 0; i < 10; i++) {
    const authorId = userIds[Math.floor(Math.random() * userIds.length)];
    const { error } = await supabase.from("posts").insert({
      author_id: authorId,
      content: postContents[i],
      type: "post",
    });
    if (error) console.error(`  Failed to create post ${i}:`, error.message);
  }
  console.log("  ✓ 10 posts created\n");

  // ========================================
  // Create census polls
  // ========================================
  console.log("Creating census polls...");
  const censusData = [
    {
      content: "What should we organize for the community meetup this month?",
      options: ["Picnic in the park", "Board game night", "Cooking class", "Movie screening"],
    },
    {
      content: "Best time for the weekly yoga session?",
      options: ["Saturday morning", "Sunday morning", "Wednesday evening", "Friday evening"],
    },
    {
      content: "What type of community workshop would you attend?",
      options: ["Photography basics", "Pottery intro", "Creative writing", "Urban gardening"],
    },
    {
      content: "Should we create a shared community library/book exchange?",
      options: ["Yes, at the community center", "Yes, as a street-side book box", "Not right now"],
    },
    {
      content: "How do you prefer to meet new people in the community?",
      options: ["Small group activities", "One-on-one coffee chats", "Large community events", "Online first, then IRL"],
    },
  ];

  for (const census of censusData) {
    const authorId = userIds[Math.floor(Math.random() * userIds.length)];
    const { data: post, error: postError } = await supabase
      .from("posts")
      .insert({ author_id: authorId, content: census.content, type: "census" })
      .select()
      .single();

    if (postError || !post) {
      console.error("  Failed to create census post:", postError?.message);
      continue;
    }

    const options = census.options.map((text) => ({
      post_id: post.id,
      option_text: text,
      vote_count: faker.number.int({ min: 0, max: 12 }),
    }));

    const { error: optionsError } = await supabase.from("census_options").insert(options);
    if (optionsError) console.error("  Failed to create census options:", optionsError.message);
  }
  console.log("  ✓ 5 census polls created\n");

  // ========================================
  // Create rallies
  // ========================================
  console.log("Creating rallies...");
  const rallyData = [
    { title: "Weekend Hiking Group", description: "Exploring trails around the area. All fitness levels welcome. We'll pick a different trail each week.", category: "outdoor", min: 5, max: 15, status: "gathering_interest" },
    { title: "Board Game Nights", description: "Bi-weekly board game sessions at the community center. Bring your favorites or try something new.", category: "social", min: 4, max: 12, status: "confirmed" },
    { title: "Community Yoga in the Park", description: "Free yoga sessions every Sunday morning. Mats provided for beginners. Rain or shine (we move indoors).", category: "wellness", min: 3, max: null, status: "confirmed" },
    { title: "Photography Walk", description: "Monthly photography walks through different neighborhoods. Share tips, find new perspectives, and build a community gallery.", category: "creative", min: 4, max: 10, status: "gathering_interest" },
    { title: "Pickup Basketball", description: "Casual basketball games on Saturday afternoons. No skill level required, just show up and have fun.", category: "sports", min: 6, max: 14, status: "gathering_interest" },
    { title: "Cookbook Club", description: "Each month we pick a recipe, everyone cooks it, and we share our results over a potluck dinner.", category: "food", min: 5, max: 10, status: "gathering_interest" },
    { title: "Tech Meetup: Show & Tell", description: "Monthly meetup where members demo side projects, share discoveries, or teach a concept in 10 minutes.", category: "tech", min: 5, max: 20, status: "confirmed" },
    { title: "Sunrise Running Club", description: "Early morning runs three times a week. We start slow and build together. Coffee after, always.", category: "sports", min: 3, max: null, status: "gathering_interest" },
  ];

  for (const r of rallyData) {
    const creatorId = userIds[Math.floor(Math.random() * userIds.length)];
    const { data: rally, error: rallyError } = await supabase
      .from("rallies")
      .insert({
        creator_id: creatorId,
        title: r.title,
        description: r.description,
        category: r.category,
        location: locations[Math.floor(Math.random() * locations.length)],
        proposed_date: faker.date.future({ years: 0.1 }).toISOString(),
        min_participants: r.min,
        max_participants: r.max,
        status: r.status,
      })
      .select()
      .single();

    if (rallyError || !rally) {
      console.error(`  Failed to create rally "${r.title}":`, rallyError?.message);
      continue;
    }

    // Add random participants
    const participantCount = faker.number.int({ min: 2, max: 8 });
    const participants = pickRandom(userIds.filter((id) => id !== creatorId), participantCount);

    // Creator is always committed
    await supabase.from("rally_participants").insert({
      rally_id: rally.id,
      user_id: creatorId,
      status: "committed",
    });

    for (const pId of participants) {
      const status = Math.random() > 0.4 ? "committed" : "interested";
      await supabase.from("rally_participants").insert({
        rally_id: rally.id,
        user_id: pId,
        status,
      });
    }
  }
  console.log("  ✓ 8 rallies created with participants\n");

  // ========================================
  // Create some conversations and messages
  // ========================================
  console.log("Creating conversations...");
  const myId = "a47d8160-e127-4643-a4f0-61c06aa58926";
  const conversationPartners = pickRandom(userIds, 10);
  const conversationPairs = conversationPartners.map(
    (uid) => [myId, uid] as [string, string]
  );

  const messageTemplates = [
    "Hey! Saw we share some interests. How's it going?",
    "Thanks for connecting! What part of the neighborhood are you in?",
    "Have you tried that new place on 3rd street?",
    "Would love to grab coffee sometime!",
    "That sounds great, I'm totally in!",
    "I've been meaning to get into that. Any tips for beginners?",
    "Just saw your post about the community garden — I'd love to help!",
    "The weather this weekend looks perfect for outdoor activities.",
  ];

  for (const [userA, userB] of conversationPairs) {
    const { data: convo, error: convoError } = await supabase
      .from("conversations")
      .insert({})
      .select()
      .single();

    if (convoError || !convo) continue;

    await supabase.from("conversation_participants").insert([
      { conversation_id: convo.id, user_id: userA },
      { conversation_id: convo.id, user_id: userB },
    ]);

    // Add 2-4 messages
    const msgCount = faker.number.int({ min: 2, max: 4 });
    for (let m = 0; m < msgCount; m++) {
      const senderId = m % 2 === 0 ? userA : userB;
      const content = messageTemplates[Math.floor(Math.random() * messageTemplates.length)];

      await supabase.from("messages").insert({
        conversation_id: convo.id,
        sender_id: senderId,
        content,
      });
    }
  }
  console.log("  ✓ 10 conversations created with messages\n");

  // ========================================
  // Create follows
  // ========================================
  console.log("Creating follows...");
  for (const userId of userIds) {
    const toFollow = pickRandom(
      userIds.filter((id) => id !== userId),
      faker.number.int({ min: 2, max: 8 })
    );
    for (const followId of toFollow) {
      await supabase.from("follows").insert({
        follower_id: userId,
        following_id: followId,
      });
    }
  }
  console.log("  ✓ Follows created\n");

  // ========================================
  // Create connections log entries
  // ========================================
  console.log("Creating connections log...");
  const sources: ("agent_match" | "search" | "rally")[] = ["agent_match", "search", "rally"];
  for (let i = 0; i < 40; i++) {
    const pair = pickRandom(userIds, 2);
    await supabase.from("connections_log").insert({
      user_a_id: pair[0],
      user_b_id: pair[1],
      source: sources[Math.floor(Math.random() * sources.length)],
    });
  }
  console.log("  ✓ 40 connection log entries created\n");

  console.log("🎉 Seed complete! You can now log in with any seeded user's email and password: meshuser123");
}

seed().catch(console.error);
