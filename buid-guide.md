I would build AIQ as a small, polished internet game rather than a conventional SaaS product.
The entire experience should feel like opening a game: no landing-page marketing essay, no registration, no onboarding wizard, no dashboard, and no unnecessary settings.
Someone visits the website, sees a challenge, starts playing, discovers their AIQ, and wants to share it.
The scorecard is the product's most important distribution feature. We should design the entire experience around making people want to share their results and challenge others.
Below is the technical product and implementation specification I'd give to a coding agent.
AIQ — Full Product & Technical Build Specification
Project: AIQ
Tagline: Can you tell what's real?
Product category: Gamified web experience / social experiment
Primary objective: Build a highly engaging, anonymous, gamified challenge that tests people's ability to distinguish human-created content from AI-generated content.
1. PRODUCT VISION
AIQ is an interactive internet game that challenges people to distinguish between human-created and AI-generated content.
Users visit the website and immediately encounter a challenge.
They don't need:
An account.
An email address.
A username.
A profile.
An onboarding process.
A subscription.
They simply play.
After completing a challenge, they receive an AIQ score, a personality-style rank, performance statistics, and a beautifully designed shareable result card.
The experience should make people want to:
Complete the challenge.
Discover their AIQ.
Compare their results with other people.
Challenge friends.
Return to improve their score.
Core product philosophy
Simple interface. Interesting interactions. Satisfying results. Organic distribution.
Do not turn this into a complicated AI detection SaaS.
AIQ is a game, not a professional AI detection service.
The score represents performance in the game. It must never be presented as a scientifically validated measure of intelligence or a person's ability to detect all AI-generated content.
2. TARGET EXPERIENCE
The ideal user journey:
VISIT AIQ | v SEE THE GAME INTERFACE | v SELECT A CHALLENGE | v ANSWER 10 QUESTIONS | v SEE ANSWER REVEALS | v CALCULATE AIQ | v DISCOVER PERSONAL RANK | v GENERATE SHAREABLE CARD | v SHARE ON X | v FRIENDS VISIT AIQ
There should be as few interruptions as possible.
A first-time visitor should be able to start playing within seconds of opening the website.
3. TECHNOLOGY STACK
Use a modern TypeScript-first architecture.
Layer
Technology
Framework
Next.js (App Router)
Language
TypeScript
Styling
Tailwind CSS
UI primitives
shadcn/ui, selectively
Animations
Framer Motion / Motion
Database
Supabase PostgreSQL
Database queries
Drizzle ORM
Validation
Zod
State management
Zustand or lightweight React state
Image storage
Cloudflare R2 or Supabase Storage
Share card generation
Satori + @vercel/og
Hosting
Vercel
Analytics
PostHog or privacy-conscious event analytics
Testing
Vitest + Playwright
Architectural requirements
Next.js handles both frontend and backend.
No separate Python service.
No microservices for the initial release.
No paid AI API dependency for normal gameplay.
All game content should be curated and stored in the database.
Use server-side validation for all scoring operations.
Use modular services so that new game modes can be introduced without rewriting the application.
Do not introduce Redis, queues, or complicated infrastructure until actual traffic justifies them.
4. BRAND IDENTITY & DESIGN SYSTEM
This is important.
AIQ should not look like a generic AI SaaS dashboard.
Avoid the typical purple-gradient AI aesthetic, excessive glassmorphism, huge rounded cards, floating dashboard widgets, and unnecessary decorative elements.
We want something that feels like a modern internet game mixed with a competitive testing platform.
Think:
Editorial typography.
Strong contrast.
Bold numbers.
Clean layouts.
Small playful interactions.
Confident typography.
Subtle animations.
Carefully selected accent colours.
4.1 Colour psychology and visual direction
The audience is likely to include:
Gen Z.
Developers.
Students.
Designers.
AI enthusiasts.
Social media users.
People interested in internet culture.
We need a visual identity that communicates intelligence, curiosity, competition, and trust.
There isn't a scientifically universal colour preference for this audience, so the palette should be chosen for its visual associations, usability, and brand distinction rather than claiming that a particular colour guarantees engagement.
Recommended theme: Midnight Intelligence
Use a deep navy/near-black foundation, electric blue as the primary accent, and acid lime as a secondary highlight.
Colour
Hex
Purpose
Midnight
#090D18
Main background
Surface
#111827
Elevated surfaces
Surface Light
#1A2436
Interactive elements
Electric Blue
#6285FF
Primary accent
Acid Lime
#C5F36B
Scores, achievements, highlights
White
#F5F7FF
Primary text
Muted
#8993A7
Secondary text
Success
#54D69A
Correct answers
Error
#FF657A
Incorrect answers
Why this combination?
Dark navy
Creates a focused, immersive environment and gives the interface a distinctive game-like appearance.
Electric blue
Associated with technology, clarity, and digital interfaces. It provides a strong visual anchor.
Acid lime
Creates contrast and makes important information stand out. Reserve it for scores, achievements, and important moments.
White
Maintains readability and prevents the interface from feeling visually heavy.
Colour usage rules
Backgrounds should remain predominantly dark.
Do not use gradients everywhere.
Use lime sparingly.
Avoid using green to represent every clickable element.
Correct answers can use a subtle green treatment.
Incorrect answers can use muted red.
Do not use colour alone to communicate correctness.
Maintain WCAG AA contrast where possible.
The overall visual impression should be premium, playful, confident, and slightly competitive.
4.2 Typography
Use:
Primary: Inter or Geist Sans.
Display: Geist Sans or a similarly strong geometric sans-serif.
Numbers: Tabular numerals.
Scores must be visually prominent.
For example:
YOUR AIQ 147 TOP 8% OF PLAYERS
Avoid using too many font families.
4.3 Design principles
No unnecessary card containers.
No excessive border radiuses.
Prefer typography and whitespace over decorative components.
Keep animations short and purposeful.
Make the experience responsive from the beginning.
Mobile-first design.
Every screen must have one obvious primary action.
Do not make the UI resemble an admin dashboard.
5. APPLICATION STRUCTURE
The application should have the following main routes.
Route
Purpose
/
Main game interface
/play/[mode]
Active challenge
/results/[id]
Completed challenge results
/challenge/[code]
Shared challenge
/leaderboard
Global rankings
/about
About AIQ
The homepage should immediately expose the game.
Do not create a separate marketing homepage that forces users to click through several screens before playing.
5.1 Homepage
The homepage should contain:
Header
AIQ wordmark.
How to play.
Leaderboard.
Small sound toggle, if sound is implemented.
No account button.
No sign-up button.
Hero
Main headline:
Can you tell what's real?
Supporting text:
Test your ability to distinguish human-created content from AI-generated content.
Primary action:
Start playing →
Secondary information:
10 questions.
Takes approximately 2 minutes.
No sign-up required.
Challenge selection
Present two visually distinct options:
Visual Challenge
Can you distinguish AI-generated images from real photography and human-created artwork?
Text Challenge
Can you distinguish human writing from AI-generated writing?
Each challenge should have:
A short description.
An estimated duration.
A start button.
Allow users to begin immediately.
Social proof
Once there is sufficient real data, introduce:
Total challenges completed.
Average accuracy.
Current players.
Highest AIQ.
Never invent these statistics before the platform has collected them.
6. GAME MODES
The initial release should support two modes.
6.1 Visual Challenge
Users receive one image at a time.
They must determine whether it is:
Human-created.
AI-generated.
Content categories:
Portrait photography.
Nature.
Architecture.
Food photography.
Product photography.
Digital art.
Illustrations.
Everyday scenes.
Important dataset requirements
Every image must have verified provenance.
Do not assume an image is AI-generated because it looks unusual.
Store:
Image URL.
Original creator/source.
Generation source where applicable.
Creation method.
Correct answer.
Category.
Difficulty.
License/usage information.
Explanation.
For AI-generated examples, document the model or generation process where available.
For human-created examples, retain evidence of human authorship or a trusted source.
Never use copyrighted images without the necessary permissions.
6.2 Text Challenge
Users receive a piece of writing.
They must determine whether it was:
Human-written.
AI-generated.
Content categories:
Emails.
Social media posts.
Essays.
Short stories.
Product descriptions.
Conversations.
Reviews.
General writing.
The content must be authentic and have known provenance.
Avoid generating every AI sample using the same model. This would make the challenge predictable.
Vary:
Writing styles.
Sentence structures.
Length.
Tone.
Models.
Prompting techniques.
Include human writing from appropriately licensed sources or original contributions with permission.
Text presentation
Display text in a readable editorial format.
Do not make AI samples visually different from human samples.
The user should only be judging the content.
7. GAMEPLAY EXPERIENCE
The game should be designed around short, satisfying interactions.
7.1 Starting a challenge
When someone selects a mode:
Generate a unique challenge session.
Select 10 appropriate questions.
Store the session server-side.
Return the questions without revealing their answers.
Start the game.
Do not expose the answer key through frontend props, HTML attributes, or publicly accessible API responses.
7.2 Question interface
Example:
AIQ 03 / 10 VISUAL CHALLENGE [IMAGE] HUMAN OR AI? [ HUMAN ] [ AI ] SKIP
For text mode:
AIQ 03 / 10 TEXT CHALLENGE "Sometimes I think the hardest part of growing up is realizing that nobody really knows what they're doing..." HUMAN OR AI? [ HUMAN ] [ AI ] SKIP
Interaction requirements
Large answer buttons.
Clear selected state.
Smooth question transitions.
Progress indicator.
No unnecessary menus.
Keyboard support.
Mobile-friendly tap targets.
7.3 Answer reveal
After submitting an answer:
Lock the answer.
Reveal the correct answer.
Show whether the user was correct.
Display a short explanation.
Show the next question button.
Example:
CORRECT! THIS WAS HUMAN This photograph was originally published by a human photographer. +12 XP [ NEXT QUESTION ]
Use a subtle success animation.
For incorrect answers, explain the actual provenance without mocking the user.
Avoid revealing the answer before the user has committed to a guess.
7.4 Skip functionality
Users can skip questions.
Skipped questions:
Do not award points.
Count as unanswered.
Are included in the completion statistics.
Do not automatically count as incorrect unless the scoring rules explicitly define them that way.
8. THE AIQ SCORING SYSTEM
This is one of the most important technical components.
We want AIQ to feel like an identity, not just a percentage.
Someone should be able to say:
"My AIQ is 153."
However, the system must produce scores consistently and fairly.
8.1 Separate the concepts
There are three different measurements:
Round accuracy: How many questions did the person answer correctly?
AIQ rating: Their accumulated game rating.
Percentile: How their rating compares with eligible players.
Do not confuse these measurements.
8.2 Initial AIQ
Every new player starts with:
AIQ = 100
This is a starting game rating, not an intelligence score.
After completing a challenge, update their rating based on:
Their answers.
Question difficulty.
The expected difficulty of each question.
Their previous rating.
8.3 Rating algorithm
Use a modified Elo-style rating system.
For a question:
Expected = 1 / (1 + 10 ^ ((Difficulty - PlayerRating) / 400)) Actual = 1 if correct 0 if incorrect NewRating = PlayerRating + K * (Actual - Expected)
However, a single Elo rating formula needs careful calibration because question difficulty and player rating must be expressed on a compatible scale.
Implement a calibrated question difficulty model and validate the resulting ratings against simulated players before release.
Use a configurable K-factor.
Recommended initial configuration:
const AIQ_CONFIG = { startingRating: 100, minimumRating: 50, maximumRating: 200, questionsPerRound: 10, kFactor: 12, };
These are provisional game-design parameters, not scientifically validated thresholds.
Ensure:
Correct answers increase the rating.
Incorrect answers decrease it.
More difficult questions can provide greater rating gains.
Easier questions provide smaller gains.
Skipped questions do not change the rating.
For the first release, consider a simpler calibrated accuracy-based rating if the Elo implementation cannot be validated.
8.4 Avoid unreliable rankings
Do not award someone a Top 1% label simply because they got 10/10 once.
Percentiles should be calculated against eligible players with sufficient completed attempts.
For example:
Top 1% Top 5% Top 10% Top 25% Above Average Still Learning
If the sample size is insufficient, display:
"Early player — rankings are still developing."
Store the ranking cohort and calculation date so that results are reproducible.
8.5 AIQ titles and personality-style ranks
This is where we can introduce internet culture.
Possible ranks:
AIQ
Title
180–200
The Oracle
165–179
AI Whisperer
150–164
Synthetic Slayer
135–149
Pattern Hunter
120–134
Sharp Eye
105–119
Getting Warmer
90–104
The Optimist
50–89
Certified NPC
These are provisional game titles. The actual thresholds must be calibrated against the scoring distribution before launch.
Additional achievements:
The Human Whisperer: Excellent performance identifying human-created content.
Machine Hunter: Excellent performance identifying AI-generated content.
Perfect Ten: 10/10 in a round.
No Hesitation: Completed a round without skipping.
Comeback Kid: Improved significantly over previous attempts.
The Chad: Earned an exceptionally high verified rating.
Avoid turning every score into an insulting or negative label. Make the lower ranks humorous rather than hostile.
9. THE SHAREABLE RESULT CARD
This is arguably the most important growth feature.
The result card must look like something people actually want to post on X.
Do not create a generic white card containing a number and the website logo.
The card should feel like a personal achievement badge.
9.1 Result screen
After the final question, show a short reveal animation.
First:
"Calculating your AIQ..."
Then reveal the result.
Example:
AIQ 147 SYNTHETIC SLAYER TOP 8% OF PLAYERS Visual accuracy 90% Text accuracy 80% Challenges completed 10 You can tell what's real. Most people can't. aiq.[domain]
The actual percentile and accuracy must come from real calculated data.
9.2 Share card visual direction
Design a premium 1200 × 675 social image.
The design should contain:
AIQ logo.
Large AIQ number.
Rank title.
Percentile badge.
A fun achievement label.
A short personalised statement.
Website URL.
Subtle decorative visual elements.
Possible statements:
"Apparently, I can tell what's real."
"AI isn't fooling me."
"The machines haven't won yet."
"Certified AI detector."
"Human intuition still has a chance."
"I might be the problem. I scored 63."
The statements should be selected based on actual performance.
Fun labels
Use a secondary achievement system:
Top Chad.
Human Whisperer.
Machine Hunter.
The Oracle.
Unreasonably Observant.
Certified Pattern Hunter.
Built Different.
The user can receive a playful label in addition to their actual rating title.
Do not call someone "Top 1%" unless their percentile genuinely supports it.
9.3 Share card implementation
Use Satori and Next.js Open Graph image generation.
Create a dedicated share-card component.
The component should receive validated result data and render a static image.
Example structure:
interface AIQShareCardProps { aiq: number; rank: string; percentile?: number; visualAccuracy: number; textAccuracy: number; achievement: string; shareCode: string; }
Support:
PNG download.
Native share on supported devices.
Copy image where supported.
Copy challenge URL.
Share directly to X.
For X, generate an appropriate share URL with prefilled text.
Example:
"I just scored 147 AIQ and ranked in the top 8%.
Think you can beat me?
[challenge-link]"
Use the browser's Web Share API where available, with sensible fallbacks.
9.4 Challenge-specific sharing
Every completed result should have a unique public share URL.
Example:
aiq.com/challenge/8F3KD2
The recipient should see:
"[Friend's] AIQ is 147.
Think you can beat it?"
Then immediately start a challenge.
Do not force the recipient to create an account or log in.
The challenge link should preserve the sender's result while generating a fresh game session for the recipient.
10. ANONYMOUS USER IDENTITY
No account system is required.
However, we need to remember a player's progress across visits.
Implement anonymous identity.
On the first visit:
Generate a cryptographically random player identifier.
Store the identifier in a secure, persistent first-party cookie.
Associate future game sessions with that identifier.
Store the player's rating and statistics server-side.
Do not use fingerprinting techniques to identify users.
Do not require email addresses.
Do not expose the internal player identifier publicly.
If the user clears their cookies or changes browsers, they may lose their anonymous identity. Explain this briefly in the interface.
Provide a privacy notice explaining what gameplay data is stored and how long it is retained.
The anonymous player should be able to:
Resume their rating.
View their recent performance.
Access achievements.
See their personal best.
Compare performance across game modes.
No dashboard is necessary.
A small personal stats popover or results history is sufficient.
11. DATABASE DESIGN
Use PostgreSQL through Supabase.
Use Drizzle ORM for typed database access and migrations.
Suggested schema:
players
{ id: string; rating: number; visualRating: number; textRating: number; totalRounds: number; totalQuestions: number; totalCorrect: number; createdAt: Date; updatedAt: Date; }
questions
{ id: string; mode: "visual" | "text"; content: string; mediaUrl?: string; correctAnswer: "human" | "ai"; category: string; difficulty: number; explanation: string; source: string; provenance: string; license: string; isPublished: boolean; createdAt: Date; }
Never return correctAnswer in public question responses.
game_sessions
{ id: string; playerId: string; mode: "visual" | "text"; status: "active" | "completed" | "expired"; startedAt: Date; completedAt?: Date; initialRating: number; finalRating?: number; shareCode?: string; }
game_session_questions
{ id: string; sessionId: string; questionId: string; position: number; selectedAnswer?: "human" | "ai"; isCorrect?: boolean; responseTimeMs?: number; skipped: boolean; answeredAt?: Date; }
achievements
{ id: string; code: string; name: string; description: string; icon: string; criteria: Json; }
player_achievements
{ id: string; playerId: string; achievementId: string; earnedAt: Date; }
share_results
{ id: string; shareCode: string; playerId: string; rating: number; rank: string; percentile?: number; createdAt: Date; }
Add appropriate:
Foreign keys.
Unique constraints.
Indexes.
Database transactions.
Cascade rules where appropriate.
Store timestamps in UTC.
12. BACKEND API DESIGN
Use Next.js route handlers.
All API inputs and outputs must be validated with Zod.
POST /api/game/start
Starts a new challenge.
Input:
{ "mode": "visual" }
Response:
{ "sessionId": "session-id", "mode": "visual", "totalQuestions": 10, "questions": [ { "id": "question-id", "position": 1, "content": "Image URL", "mediaUrl": "https://...", "category": "photography" } ] }
Never return answers or provenance explanations before submission.
POST /api/game/answer
Submits an answer.
Input:
{ "sessionId": "session-id", "questionId": "question-id", "answer": "ai" }
Response:
{ "correct": true, "correctAnswer": "ai", "explanation": "This image was generated using...", "pointsEarned": 12 }
Validate:
The session belongs to the anonymous player.
The session is active.
The question belongs to that session.
The question has not already been answered.
The answer is valid.
POST /api/game/complete
Completes a challenge and calculates the rating.
Input:
{ "sessionId": "session-id" }
Response:
{ "rating": 147, "previousRating": 138, "accuracy": 80, "visualAccuracy": 90, "textAccuracy": 70, "rank": "Synthetic Slayer", "percentile": 92, "achievement": "Top Chad", "shareCode": "8F3KD2" }
The percentile in this example is illustrative. Calculate it from real eligible player data.
Completion must be idempotent. A repeated request must not award rating changes twice.
GET /api/results/[shareCode]
Returns public result information.
GET /api/player/stats
Returns anonymous player's current statistics.
GET /api/leaderboard
Returns public leaderboard entries.
Support pagination.
Never expose private player IDs or unnecessary identifying information.
13. GAME CONTENT MANAGEMENT
The game is only as good as its questions.
Create a maintainable content-management approach.
For the initial release, questions can be seeded directly into the database through migrations or seed scripts.
Create an internal admin-only content management interface later.
Content requirements:
Minimum 100 verified questions for initial testing.
Aim for at least 50 per mode before a public launch.
Balanced distribution between human and AI examples.
Multiple categories.
Different difficulty levels.
Clear explanations.
Verified provenance.
Appropriate usage rights.
Do not rely on randomly generated questions at runtime.
Do not use an LLM to determine whether content is human or AI. Ground truth must be established before content enters the game.
Quality checks
Every question should be reviewed for:
Provenance accuracy.
Copyright and licensing.
Content quality.
Difficulty.
Potential ambiguity.
Accessibility.
Appropriate subject matter.
Avoid images or writing containing personal information.
14. LEADERBOARD
Introduce a global leaderboard after there is enough legitimate participation.
Show:
Highest AIQ.
Top players.
Most improved players.
Best visual performance.
Best text performance.
Allow users to participate anonymously.
Use a generated display alias rather than exposing their internal identifier.
Prevent leaderboard manipulation through:
Server-side scoring.
Session validation.
Duplicate answer prevention.
Rate limiting.
Minimum completed-round requirements.
Suspicious activity detection.
Do not rank users purely by number of attempts.
15. GAMIFICATION
Gamification should make the experience satisfying without making it feel childish.
Implement:
Progress
A visible 10-question progress bar.
XP
Award experience points for completing challenges and answering correctly.
XP is separate from AIQ.
Achievements
Examples:
First Blood: First completed challenge.
Perfect Ten: 10/10.
The Oracle: Exceptional rating.
Human Whisperer: Strong human-identification performance.
Machine Hunter: Strong AI-identification performance.
Comeback Kid: Improved rating.
Daily Grinder: Multiple completed rounds on different days.
Streaks
Introduce optional daily streaks later.
Do not force notifications or create artificial urgency.
Personal best
Show the user's previous best AIQ and whether the current round improved it.
Difficulty progression
Introduce increasingly challenging content based on the player's skill.
Keep difficulty fair and ensure that the score calculation accounts for difficulty.
16. SHAREABILITY & VIRAL DISTRIBUTION
This needs to be considered from the beginning.
The website should naturally encourage sharing without forcing users to do it.
Core sharing mechanisms
Shareable result card.
Unique challenge URL.
Copyable AIQ result.
X sharing integration.
Friend-versus-friend challenges.
Global leaderboard.
Shareable achievements.
Suggested X sharing templates
For high scores:
"I just scored 174 AIQ.
Apparently, AI isn't fooling me.
What's yours?
[link]"
For average scores:
"My AIQ is 103.
I thought I was better at spotting AI.
Prove me wrong:
[link]"
For low scores:
"AI is getting too good.
I scored 71 AIQ.
Can you do better?
[link]"
Generate messages dynamically based on the actual result.
Do not force users to post.
Open Graph metadata
Every result URL should have its own Open Graph image.
When a user posts a challenge link on X, the preview should display:
Their AIQ.
Their title.
Their achievement.
AIQ branding.
An invitation to beat their score.
This is essential for organic distribution.
17. ANALYTICS
We need to understand how people actually use AIQ.
Track events such as:
homepage_viewed game_started question_viewed answer_submitted answer_skipped question_completed game_completed result_viewed share_card_generated share_clicked challenge_link_opened challenge_completed leaderboard_viewed
Important metrics:
Metric
Why it matters
Visitor-to-game-start rate
Measures initial appeal
Game completion rate
Measures engagement
Average questions completed
Measures gameplay quality
Result share rate
Measures viral potential
Challenge-link conversion
Measures referral effectiveness
Repeat player rate
Measures retention
Average AIQ
Helps monitor rating distribution
Prioritise these three initially:
Percentage of visitors who start a game.
Percentage who finish a game.
Percentage who share their results.
Do not optimise for page views alone.
Use privacy-conscious analytics. Avoid collecting sensitive personal information.
18. SECURITY & ANTI-ABUSE
Even though this is a small game, do not trust the client.
Requirements:
Server-side answer validation.
Server-side score calculations.
Secure anonymous identity cookies.
Rate limiting.
Session ownership verification.
Duplicate submission protection.
Input validation.
Protection against session replay.
Database row-level security where appropriate.
No service-role database keys in frontend bundles.
No publicly accessible answer keys.
Use transactions when completing games and updating player ratings.
Avoid collecting unnecessary data such as precise geolocation, webcam access, microphone recordings or contact information.
The product does not need these capabilities.
19. PERFORMANCE & SCALABILITY
The project should be lightweight.
Frontend
Use Next.js server components where appropriate.
Keep client components limited to interactive game functionality.
Optimise image delivery.
Lazy-load images where appropriate.
Preload the next question when useful.
Avoid large unnecessary dependencies.
Use responsive image dimensions.
Backend
Use indexed database queries.
Paginate leaderboard responses.
Cache public aggregate statistics.
Keep question retrieval efficient.
Use database transactions for rating updates.
Scaling
Start with:
Next.js | v Vercel | v Supabase PostgreSQL | v Supabase Storage / Cloudflare R2
This is sufficient for an initial public launch.
If traffic increases significantly, introduce caching and background jobs based on measured bottlenecks.
Do not prematurely introduce distributed infrastructure.
20. TESTING REQUIREMENTS
Use Vitest for unit tests and Playwright for end-to-end tests.
Scoring tests
Test:
Starting rating.
Correct answers.
Incorrect answers.
Difficulty adjustments.
Skipped questions.
Rating boundaries.
Percentile calculation.
Achievement assignment.
Repeated completion requests.
Game tests
Test:
Starting a game.
Loading questions.
Submitting answers.
Preventing duplicate answers.
Completing a round.
Generating results.
Sharing results.
Anonymous identity tests
Test:
First-time visitor.
Returning visitor.
Missing cookie.
Invalid cookie.
Cookie expiration.
Identity persistence.
Responsive tests
Test:
Mobile portrait.
Mobile landscape.
Tablet.
Desktop.
Sharing tests
Test:
PNG generation.
Image dimensions.
Open Graph previews.
Share URL validity.
Native share fallback.
X share URL.
21. PROJECT STRUCTURE
Keep the codebase modular.
Suggested structure:
src/ ├── app/ │ ├── page.tsx │ ├── play/ │ │ └── [mode]/ │ ├── results/ │ │ └── [id]/ │ ├── challenge/ │ │ └── [code]/ │ ├── leaderboard/ │ └── api/ │ ├── game/ │ ├── player/ │ ├── results/ │ └── leaderboard/ │ ├── components/ │ ├── layout/ │ ├── game/ │ ├── results/ │ ├── sharing/ │ ├── leaderboard/ │ └── ui/ │ ├── features/ │ ├── game/ │ │ ├── components/ │ │ ├── hooks/ │ │ ├── services/ │ │ ├── schemas/ │ │ └── types/ │ │ │ ├── aiq/ │ │ ├── scoring.ts │ │ ├── percentile.ts │ │ ├── ranking.ts │ │ └── achievements.ts │ │ │ ├── player/ │ ├── sharing/ │ └── leaderboard/ │ ├── lib/ │ ├── db/ │ ├── auth/ │ ├── validation/ │ ├── rate-limit/ │ └── analytics/ │ └── styles/ └── globals.css drizzle/ ├── schema.ts └── migrations/ scripts/ ├── seed-questions.ts └── validate-content.ts tests/ ├── unit/ └── e2e/
Keep business logic out of React components.
Scoring, ranking, session management, and achievements must be independent modules.
Use shared TypeScript types and Zod schemas.
22. IMPLEMENTATION PHASES
Build incrementally. Do not attempt to implement every feature simultaneously.
Phase 1 — Foundation
Set up Next.js.
Configure TypeScript.
Configure Tailwind.
Set up Supabase.
Configure Drizzle.
Create database schema.
Implement anonymous player identity.
Establish design tokens.
Deliverable: Working application foundation.
Phase 2 — Core gameplay
Build homepage.
Build challenge selection.
Build visual challenge.
Build text challenge.
Implement question navigation.
Implement answer submissions.
Implement answer reveals.
Implement game completion.
Deliverable: Fully playable game.
Phase 3 — AIQ scoring
Implement rating engine.
Implement difficulty calibration.
Implement performance statistics.
Implement rank assignment.
Implement percentile calculations.
Implement achievements.
Deliverable: Working AIQ rating system.
Phase 4 — Results and sharing
Design results page.
Create share-card component.
Implement PNG generation.
Implement X sharing.
Implement native sharing.
Implement unique challenge URLs.
Generate dynamic Open Graph images.
Deliverable: Complete shareable experience.
Phase 5 — Leaderboard and analytics
Implement anonymous leaderboard.
Implement ranking aggregation.
Implement analytics events.
Add challenge referral tracking.
Add personal performance history.
Deliverable: Measurable growth infrastructure.
Phase 6 — Quality assurance and launch
Validate all questions.
Test all scoring scenarios.
Test mobile responsiveness.
Test sharing.
Run security checks.
Optimise performance.
Deploy to production.
Deliverable: Public-ready AIQ.
23. FEATURES TO EXCLUDE FROM THE FIRST RELEASE
Do not build these yet:
User registration.
Email authentication.
Passwords.
User profiles.
Direct messaging.
Social feeds.
Friend lists.
Multiplayer rooms.
Subscriptions.
Paid credits.
AI-powered question generation.
Webcam-based detection.
Complicated dashboards.
User-uploaded public challenges.
These features distract from the primary experience.
The first release should do one thing exceptionally well: let someone test their ability to distinguish human-created content from AI-generated content.
24. ACCEPTANCE CRITERIA
The project is not complete until all of these conditions are satisfied.
Product experience
A visitor can start playing without registering.
The homepage immediately communicates the challenge.
Both visual and text modes work.
Each challenge contains 10 questions.
Answer reveals work correctly.
Game progress is visible.
The experience works on mobile and desktop.
AIQ
Every player starts with the configured initial rating.
Ratings update correctly.
Difficulty influences rating changes.
Skipped questions are handled consistently.
Rankings are based on actual eligible player data.
No fabricated percentile is displayed.
Achievements are assigned correctly.
Sharing
Every completed round produces a result.
Results have a unique share URL.
Share cards are generated successfully.
Share cards look good on X.
Users can download their cards.
Users can challenge friends.
Shared challenges lead directly into gameplay.
Engineering
No answer keys are exposed to clients.
Rating calculations happen server-side.
Duplicate submissions are prevented.
Database constraints are implemented.
API inputs are validated.
Anonymous identities persist correctly.
No unnecessary personal information is collected.
Automated tests pass.
25. FINAL BUILD INSTRUCTIONS FOR THE CODING AGENT
You are responsible for implementing AIQ as a complete, production-quality web application.
Follow the specification carefully.
Design expectations
The interface must feel intentionally designed, not AI-generated.
Prioritise:
Strong visual hierarchy.
Excellent typography.
Beautiful question presentation.
Smooth but restrained transitions.
Clear interactions.
Responsive layouts.
A distinctive visual identity.
A premium, game-like experience.
Do not use generic dashboard templates.
Do not introduce components simply because they are available in a UI library.
Do not overuse rounded cards, gradients, shadows or glass effects.
The result screen and shareable card deserve particular design attention. They are central to the product's identity and distribution.
Engineering expectations
Use strict TypeScript.
Avoid any.
Keep components small and maintainable.
Separate business logic from presentation.
Use reusable services.
Validate inputs.
Handle errors properly.
Add loading, empty and error states.
Write tests for critical functionality.
Keep database access secure.
Avoid unnecessary dependencies.
Document complex scoring logic.
Never hardcode fake statistics into production.
Execution expectations
Inspect the existing project before making changes.
Establish the architecture and database schema.
Build the actual working product, not static UI mockups.
Implement features in the specified phases.
Verify each phase before proceeding.
Run tests and fix errors.
Test the entire experience from a first-time visitor's perspective.
Do not mark a feature complete until it actually works.
Do not stop after creating the homepage.
Do not replace functional requirements with visual placeholders.
The finished application must support the complete journey from first visit to playing, scoring, receiving an AIQ identity, generating a shareable result and challenging another person.
The ultimate product test:
Someone should be able to discover AIQ on X, open the website, understand the game within five seconds, complete a challenge in approximately two minutes, receive a result they want to share, and send that challenge to a friend.
That is the experience we are building.
What is this?
A few product decisions I want to emphasise
There are three things I'd be particularly careful about before implementation.
1. Don't fake the Top 1% statistic
This is important. The first person who plays cannot genuinely be in the top 1% of a meaningful player population.
Initially, use titles like:
The Oracle
Synthetic Slayer
Certified Chad
Machine Hunter
Once you have enough completed rounds, introduce actual percentile rankings.
2. Make the result card genuinely beautiful
I'd create three different card styles depending on the player's result:
[DRAFT5 - Melhores no Ano 2024](https://images.openai.com/static-rsc-4/oJpvaDkbb5U57dh9z4v_0zU6zH9Ca-GzHtmVuteZx4YIIQ7AzlTOFKVqx48x6bdD_6U12DNW1VdnhUDQZk30t8caAcOFf-EvUUZiU4jNy5cM0mMPGaDULQaBw_hrusXPhInE-K5fdjgvRF0cI8dE5PUiGOuWO2QHfz3VoIaniNI?purpose=inline)
High AIQ
The Oracle. Top percentile. Bold achievement treatment.
[Thorek (@Thorek_) on X](https://images.openai.com/static-rsc-4/8X-nBkIsmFTbORouHV9PqaOpqbIXLbnI14dYw4ZoIQbghhgLsKCDGHz95_G53IoRplOHP3xP0mJYzwP68q3qXngJ-oVgTSuLlkfGETMIsdYzclmKGFhmazy2NefuXZ66IVs6j9F4cf0cvUGyxy4K9VwFhP10oXuDxlWpZ8SpgWs?purpose=inline)
Low AIQ
Certified NPC. Humorous, shareable, not humiliating.
The card should be something people are proud or amused to post, regardless of their score.
3. The question dataset matters more than the AI
We don't need an AI API to run this game. We need a carefully curated dataset with trustworthy answers.
A bad dataset will destroy the credibility of the game, even if the website looks amazing.
My recommendation: Get the first 100 questions right before worrying about generating thousands.
The first launch should be deliberately small: two game modes, ten questions per round, AIQ rating, achievements and excellent sharing. Everything else can grow from actual usage.