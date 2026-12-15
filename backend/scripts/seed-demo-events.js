require('dotenv').config();
const { Pool } = require('pg');

const BATCH_TAG = 'evince-local-demo-events-v1';
const imageUrl = id => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1600&q=85`;

const categorySets = [
  { category: 'Music', image: 'photo-1501386761578-eac5c94b800a', events: [
    ['Kampala Sunset Sessions', 'An open-air evening of Ugandan live bands, soulful vocals and warm sunset energy. Explore a lively programme, meet local music lovers and close the night beneath the Kampala sky.', 'Kampala', 'Design Hub Kampala', 35000],
    ['Jinja Lakefront Jazz', 'A relaxed lakeside jazz gathering featuring East African instrumentalists, thoughtful collaborations and a golden-hour set beside the Nile.', 'Jinja', 'Source of the Nile Gardens', 25000],
  ] },
  { category: 'Sports', image: 'photo-1461896836934-ffe607ba8211', events: [
    ['Kampala City Run 10K', 'A community-first city run with 5K and 10K routes, water stations, music along the course and a lively finish-line village.', 'Kampala', 'Kololo Independence Grounds', 20000],
    ['Nile Warriors 3x3 Cup', 'Fast-paced three-on-three basketball, local club matchups, music and food stalls in a weekend tournament for players and fans.', 'Jinja', 'Jinja Rugby Club Courts', 15000],
  ] },
  { category: 'Arts & Culture', image: 'photo-1579783902614-a3fb3927b6a5', events: [
    ['Kampala Makers & Art Fair', 'Meet Ugandan painters, illustrators and makers at a welcoming showcase of original work, live demonstrations and conversations with the artists.', 'Kampala', 'National Theatre Courtyard', 10000],
    ['Imbalu Stories: Cultural Showcase', 'An afternoon celebrating community storytelling, dance, craft and heritage through performances led by artists from across eastern Uganda.', 'Mbale', 'Mbale Cultural Centre', 15000],
  ] },
  { category: 'Business', image: 'photo-1556761175-b413da4baf72', events: [
    ['Founders & Funders Kampala', 'A practical networking evening for founders, operators and investors, with short founder stories, useful introductions and an open Q&A.', 'Kampala', 'Four Points by Sheraton Kampala', 45000],
    ['Women in Business Forum', 'A focused day of honest conversations on building resilient businesses, customer growth and access to capital, led by Ugandan women founders.', 'Kampala', 'Protea Hotel Kampala', 60000],
  ] },
  { category: 'Food & Drink', image: 'photo-1555939594-58d7cb561ad1', events: [
    ['Taste of Kampala Street Food Fest', 'Spend an afternoon sampling street-food favourites and new creations from Kampala cooks, with live music and family-friendly seating.', 'Kampala', 'Lugogo Cricket Oval', 10000],
    ['Jinja Coffee & Cocoa Social', 'Taste locally sourced coffee and chocolate, meet the makers and learn how Ugandan growers bring each cup and bar to life.', 'Jinja', 'Nile Resort Gardens', 30000],
  ] },
  { category: 'Health & Wellness', image: 'photo-1544367567-0f2fcb009e0b', events: [
    ['Mindful Morning Kampala', 'A gentle outdoor reset with guided movement, breathwork and a quiet mindfulness session. Bring a mat and enjoy a calm start to the day.', 'Kampala', 'Lakeside Adventure Park', 25000],
    ['Kampala Wellness Weekend', 'A welcoming wellness pop-up with movement classes, nutrition conversations, wellbeing practitioners and practical take-home ideas.', 'Kampala', 'Sheraton Kampala Gardens', 40000],
  ] },
  { category: 'Technology', image: 'photo-1518770660439-4636190af475', events: [
    ['Build for Uganda Demo Day', 'See practical digital products built by Ugandan teams, hear how they tested real user needs and meet the people shaping what comes next.', 'Kampala', 'Innovation Village Ntinda', 20000],
    ['AI & Digital Skills Summit', 'A beginner-friendly day of demonstrations and discussions on applied AI, digital careers, responsible technology and local opportunities.', 'Kampala', 'Munyonyo Convention Centre', 50000],
  ] },
  { category: 'Education', image: 'photo-1523240795612-9a054b0db644', events: [
    ['Young Innovators STEM Lab', 'Hands-on science and engineering activities for young learners, guided by local educators. Families can explore projects together and meet mentors.', 'Entebbe', 'Entebbe Public Library', 15000],
    ['Kampala Learning Futures Forum', 'Educators, parents and learners share practical ideas for better classrooms, digital learning and stronger pathways from school to work.', 'Kampala', 'Makerere University Conference Centre', 25000],
  ] },
  { category: 'Community', image: 'photo-1511632765486-a01980e01a18', events: [
    ['Kampala Clean Streets Day', 'Join neighbours for a community clean-up, practical waste-sorting tips and a shared lunch celebrating local action and cleaner public spaces.', 'Kampala', 'Kisementi Community Square', 0],
    ['The Neighbours’ Table', 'Bring your curiosity and meet people from across the neighbourhood over shared food, short local stories and easy conversation.', 'Entebbe', 'Entebbe Botanical Gardens', 10000],
  ] },
  { category: 'Nightlife', image: 'photo-1492684223066-81342ee5ff30', events: [
    ['Kampala After Dark: Rooftop Sessions', 'A polished rooftop night with local DJs, a city-view dance floor and a welcoming mix of Afro-house, amapiano and feel-good classics.', 'Kampala', 'Cielo Lounge Kampala', 40000],
    ['Jinja Moonlight Dance', 'Dance by the Nile to a hand-picked DJ line-up, with a relaxed outdoor setting, food options and space to catch up between sets.', 'Jinja', 'Jinja Sailing Club', 30000],
  ] },
  { category: 'Fashion', image: 'photo-1529139574466-a303027c1d8b', events: [
    ['Kampala Style Collective', 'Discover independent Ugandan designers, limited-run collections and thoughtful styling at a runway and showroom experience.', 'Kampala', 'Design Hub Kampala', 35000],
    ['East African Fashion Futures', 'Designers and makers discuss craft, sustainability and new routes to market, followed by a showcase of regional collections.', 'Kampala', 'National Theatre', 45000],
  ] },
  { category: 'Film & Media', image: 'photo-1489599849927-2ee91cede3ba', events: [
    ['Pearl of Africa Short Film Night', 'An intimate screening of short films by East African storytellers, followed by a conversation with filmmakers and a relaxed audience Q&A.', 'Kampala', 'Century Cinemax Acacia Mall', 25000],
    ['Kampala Creators Film Lab', 'A practical creative lab for emerging filmmakers covering story development, production basics and ways to bring a short film to life.', 'Kampala', 'Maisha Film Lab', 20000],
  ] },
  { category: 'Charity', image: 'photo-1469571486292-0ba58a3f068b', events: [
    ['Run for Girls’ Education', 'A friendly charity 5K bringing runners and supporters together to champion girls’ education, with community activities at the finish.', 'Kampala', 'Lugogo By-Pass Grounds', 25000],
    ['Community Food & Care Fundraiser', 'An evening of local music, food and stories supporting community-led care work. Every ticket contributes to the event’s stated fundraising goal.', 'Kampala', 'Ndere Cultural Centre', 50000],
  ] },
  { category: 'Religion', image: 'photo-1507692049790-de58290a4334', events: [
    ['Kampala Gospel & Hope Evening', 'An uplifting evening of gospel music, choir performances and shared reflection in a welcoming setting for the whole community.', 'Kampala', 'Kampala Serena Conference Centre', 20000],
    ['Faith & Reflection Gathering', 'A peaceful gathering for prayer, music and thoughtful conversation, with time to connect and reflect alongside the local faith community.', 'Mbarara', 'Mbarara Community Hall', 0],
  ] },
  { category: 'Family', image: 'photo-1478131143081-80f7f84ca84d', events: [
    ['Family Fun Day at the Gardens', 'A relaxed family day with outdoor games, creative activities and picnic space for all ages. Children should attend with a responsible adult.', 'Entebbe', 'Entebbe Botanical Gardens', 15000],
    ['Little Explorers Nature Picnic', 'A playful nature day for young explorers with guided garden discoveries, simple crafts and a bring-your-own-picnic gathering.', 'Kampala', 'Lakeside Adventure Park', 10000],
  ] },
  { category: 'Other', image: 'photo-1500530855697-b586d89ba3ee', events: [
    ['Discover Uganda Weekend', 'A relaxed showcase of local travel ideas, crafts and experiences for anyone looking to explore more of Uganda close to home.', 'Kampala', 'Kampala Sheraton Gardens', 15000],
    ['Kampala Creative Swap & Social', 'Bring a book, plant or handmade item to trade, meet local creators and enjoy a friendly afternoon built around sharing and discovery.', 'Kampala', 'The Square at Next Kampala', 10000],
  ] },
];

function ensureAllowedDatabase() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required.');
  const isProduction = process.env.NODE_ENV === 'production';
  if (isProduction && process.env.ALLOW_PRODUCTION_DEMO_SEED !== 'true') {
    throw new Error('Production demo seeding requires ALLOW_PRODUCTION_DEMO_SEED=true.');
  }
  const host = new URL(process.env.DATABASE_URL).hostname;
  if (isProduction && host !== 'postgres') {
    throw new Error(`Refusing production seed for unexpected database host: ${host}`);
  }
  if (!['localhost', '127.0.0.1', '::1', 'postgres'].includes(host)) {
    throw new Error(`Refusing to seed non-local database host: ${host}`);
  }
}

async function main() {
  ensureAllowedDatabase();
  const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 2, connectionTimeoutMillis: 10000 });
  const client = await pool.connect();
  let inserted = 0;
  let skipped = 0;

  try {
    await client.query('BEGIN');
    const owner = await client.query("SELECT id FROM users WHERE role = 'owner' ORDER BY created_at LIMIT 1");
    if (!owner.rowCount) throw new Error('No local owner account exists. Run the local database setup first.');
    const organizerId = owner.rows[0].id;
    const today = new Date();
    let sequence = 0;

    for (const group of categorySets) {
      for (let index = 0; index < group.events.length; index++) {
        const [title, description, city, venue, price] = group.events[index];
        const existing = await client.query(
          'SELECT 1 FROM events WHERE title = $1 AND tags @> ARRAY[$2]::text[] LIMIT 1',
          [title, BATCH_TAG],
        );
        if (existing.rowCount) {
          skipped++;
          continue;
        }

        sequence++;
        const startsAt = new Date(today.getTime() + (14 + sequence * 2) * 24 * 60 * 60 * 1000);
        startsAt.setUTCHours(index === 0 ? 10 : 17, 0, 0, 0);
        const endsAt = new Date(startsAt.getTime() + 3 * 60 * 60 * 1000);
        const image = imageUrl(group.image);
        const quantity = 120;
        const ticketTypes = [{
          name: price === 0 ? 'Free Admission' : 'General Admission',
          description: 'Standard event entry',
          price,
          currency: 'UGX',
          quantity,
          sold: 0,
          available: quantity,
          isActive: true,
        }];

        await client.query(
          `INSERT INTO events (
             title, description, category, event_type, date, end_date, time, location,
             organizer_id, featured_image, images, ticket_types, status, visibility,
             is_approved, tags, total_tickets, sold_tickets, revenue, featured
           ) VALUES (
             $1, $2, $3, 'physical', $4, $5, $6, $7::jsonb, $8, $9, $10::jsonb,
             $11::jsonb, 'published', 'public', true, $12, $13, 0, 0, $14
           )`,
          [
            title,
            description,
            group.category,
            startsAt.toISOString(),
            endsAt.toISOString(),
            startsAt.toISOString().slice(11, 16),
            JSON.stringify({ venue, address: venue, city, state: city, country: 'Uganda' }),
            organizerId,
            image,
            JSON.stringify([image]),
            JSON.stringify(ticketTypes),
            [city, group.category, 'Uganda', BATCH_TAG],
            quantity,
            sequence <= 4,
          ],
        );
        inserted++;
      }
    }

    await client.query('COMMIT');
    console.log(`Demo event seed complete: ${inserted} inserted, ${skipped} already present, ${categorySets.length} categories.`);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch(error => {
  console.error(`Demo event seed failed: ${error.message || error}`);
  process.exitCode = 1;
});
