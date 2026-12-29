# Chinese Learning App — Product & Gamification Brainstorm

**Status:** Product brainstorming  
**Version:** 2.0  
**Platform:** Progressive Web App (PWA)  
**Learning system:** FSRS  
**Primary language:** Taiwan Mandarin, Traditional Chinese  
**Initial content source:** 當代中文課程 (A Course in Contemporary Chinese)  
**Target:** Personal-first, public-ready

---

# 1. Product Vision

## 1.1. Core vision

Build a Chinese learning app where **learning Chinese itself feels like playing a game**, rather than an ordinary learning app with game mechanics added on top.

The primary objective is to help users genuinely improve their Chinese proficiency, not merely increase screen time, app engagement, or the number of completed activities.

The app should make learning Chinese:

- Effective and measurable.
- Enjoyable and sustainable.
- Structured but flexible.
- Personalized and adaptive.
- Rewarding through genuine progress.
- Easy to continue over the long term.

## 1.2. Product philosophy

The fundamental principles are:

1. **Learning over gamification:** Every game mechanic must support actual language acquisition.
2. **Mastery over activity:** Reward demonstrated knowledge rather than time spent or activities completed.
3. **Personal progress over competition:** Prioritize individual achievements and personal improvement.
4. **Adaptive workload:** Learning activities should reflect users' available time and learning capacity.
5. **Meaningful exploration:** Give learners a sense of adventure and progression.
6. **Useful discovery:** Reward learners with useful Chinese expressions, idioms, and cultural knowledge.
7. **Low cognitive overhead:** Gamification should never become another task users need to manage.
8. **Long-term retention:** Remembering and using Chinese matters more than temporarily recognizing it.

## 1.3. What to avoid

- Meaningless XP accumulation.
- Excessive badges and achievements.
- Global leaderboards as the primary motivation.
- Punishing streak mechanics.
- Random rewards that encourage compulsive engagement.
- Excessive animations and game elements.
- Rewarding activity volume instead of actual learning outcomes.
- Overwhelming users with review backlogs.
- Making users manually manage complicated learning plans.

---

# 2. Target Learning Experience

## 2.1. Learning philosophy

The app should combine structured learning with flexible exploration.

Users should be able to:

- Follow a guided learning path based on textbook progression.
- Learn individual vocabulary items.
- Study individual sentences.
- Select an entire predefined collection.
- Combine vocabulary and sentences from different collections.
- Review previously learned material.
- Explore additional topics based on their interests.

The app should provide a clear recommended path without forcing everyone to follow the same curriculum.

## 2.2. Content strategy

### Vocabulary

The initial vocabulary dataset should follow **當代中文課程 (A Course in Contemporary Chinese)**.

This provides a consistent learning progression and makes it easier to source matching textbook audio and learning references.

Potential vocabulary information:

- Traditional Chinese characters.
- Simplified Chinese characters, where applicable.
- Pinyin.
- English meaning.
- Vietnamese meaning.
- Sino-Vietnamese reading, where useful.
- Part of speech.
- Definitions and explanations.
- Character breakdown.
- Example sentences.
- Audio pronunciation.
- Textbook and lesson references.
- Topics and difficulty levels.

### Sentences

Sentences should initially be generated with AI and associated with predefined vocabulary, grammar patterns, levels, and topics.

Potential sentence information:

- Traditional Chinese sentence.
- Pinyin.
- English translation.
- Vietnamese translation.
- Target vocabulary.
- Additional vocabulary.
- Grammar patterns.
- Difficulty level.
- Topic.
- Audio pronunciation.
- Generation source.
- Content quality status.

AI-generated material should go through quality review before being treated as authoritative learning content.

### Initial content management approach

At launch:

- Predefined vocabulary datasets.
- Predefined sentence datasets.
- Predefined learning collections.
- No user-created collections initially.
- Vocabulary CRUD and Sentence Mining CRUD can be introduced later.

The initial experience should focus on providing ready-to-use learning materials rather than asking users to manually create content.

---

# 3. Core Learning Game Loop

The gamification system should revolve around four interconnected stages.

## 3.1. LEARN

Discover new vocabulary and sentences.

Examples:
- Learn new words.
- Understand meanings and pronunciation.
- Explore sentence examples.
- Discover grammar patterns.

## 3.2. PRACTICE

Actively use and recall previously learned material.

Examples:
- Vocabulary recognition.
- Active recall.
- Fill-in-the-blank exercises.
- Sentence reconstruction.
- Listening exercises.
- Translation exercises.

## 3.3. MASTER

Demonstrate genuine retention and contextual understanding.

Examples:
- Recall vocabulary without hints.
- Understand vocabulary in different sentences.
- Recognize sentence structures.
- Correctly use vocabulary in context.
- Retain knowledge over time.

## 3.4. DISCOVER

Unlock new learning opportunities.

Examples:
- New vocabulary collections.
- Chinese idioms.
- Interesting expressions.
- Stories and reading materials.
- Micro-challenges.
- New Chinese Explorer stages.

The loop repeats with increasingly challenging material.

**Core principle:**

> Learn → Practice → Master → Discover

---

# 4. Learning Modes

Provide several learning modes so users can choose what they want to do without navigating through too many separate features.

## 4.1. Study Mode

Purpose: Learn new vocabulary and sentences.

Potential activities:
- Discover new vocabulary.
- Understand definitions and examples.
- Listen to pronunciation.
- Learn sentence structures.
- Explore related words.

## 4.2. Review Mode

Purpose: Strengthen existing knowledge through spaced repetition.

Potential activities:
- Review due vocabulary.
- Review due sentences.
- Practice active recall.
- Review difficult items.
- Reinforce previously forgotten material.

FSRS should manage review scheduling.

## 4.3. Challenge Mode

Purpose: Test knowledge through short, focused activities.

Potential activities:
- Vocabulary Sprint.
- Sentence Detective.
- Grammar Challenge.
- Memory Challenge.
- Reading Challenge.
- Listening Challenge.

## 4.4. Explore Mode

Purpose: Discover new content and expand knowledge.

Potential activities:
- Explore predefined collections.
- Explore Chinese idioms.
- Discover cultural facts.
- Read short stories.
- Explore vocabulary by topic.
- Progress through Chinese Explorer.

---

# 5. Mastery System

**Inspired by Garmin and Peloton**

## 5.1. Core concept

Reward users for demonstrating genuine knowledge.

Instead of simply tracking how many times a word has been reviewed, track how well users understand and remember it.

The app should distinguish between:

- Words encountered.
- Words recognized.
- Words successfully recalled.
- Words understood in context.
- Words reliably mastered.

## 5.2. Four dimensions of vocabulary mastery

### 1. Recognition

Can the user recognize the Chinese word and understand its meaning?

Example:
- Show a Chinese word.
- Ask the user to select its correct meaning.

### 2. Recall

Can the user retrieve the Chinese word when given its meaning?

Example:
- Show the Vietnamese or English meaning.
- Ask the user to recall the Chinese word.

### 3. Context

Can the user understand the word when it appears in different sentences and situations?

Example:
- Show a sentence containing the word.
- Ask the user to interpret its meaning in context.

### 4. Production

Can the user correctly use the word in their own sentences?

Example:
- Ask the user to construct a sentence.
- Evaluate whether the word is used correctly.

## 5.3. Mastery categories

The system may track mastery across different learning dimensions:

- Vocabulary mastery.
- Sentence mastery.
- Grammar pattern mastery.
- Reading comprehension.
- Listening comprehension.

These dimensions should not be collapsed into one simple activity score.

## 5.4. Mastery and FSRS

FSRS and mastery should have separate responsibilities.

**FSRS answers:**
- When should the user review this item?
- How likely is the user to remember it?
- How should the next review be scheduled?

**Mastery answers:**
- What can the user actually do with this knowledge?
- Can the user recognize, recall, understand, and use it?
- How reliable is the user's knowledge over time?

A word may have a favorable review state but still have weak production ability.

Mastery confidence should be adjusted when users later fail to recall previously mastered material.

**Important:** Mastery should represent demonstrated learning ability, not simply the number of successful reviews.

---

# 6. Adaptive Learning Goals

## 6.1. Core concept

Do not simply ask users how much time they want to spend learning Chinese.

Convert their available time into a realistic, actionable learning schedule.

The app should automatically recommend what users should learn, practice, and review each day.

## 6.2. User onboarding

Ask:

**How much time can you realistically dedicate to Chinese learning each day?**

Potential choices:

- 5 minutes.
- 10 minutes.
- 15 minutes.
- 20 minutes.
- 30 minutes.
- 45 minutes.
- 60 minutes.

Allow users to change their commitment at any time.

## 6.3. Learning preferences

Potential learning preferences:

- Balanced learning.
- Vocabulary-focused.
- Reading and sentence-focused.
- Listening-focused.

These preferences should influence the learning plan without completely ignoring overdue reviews.

## 6.4. Dynamic daily workload

Example for a 15-minute balanced session:

| Activity | Suggested time |
|---|---:|
| New vocabulary | 4–5 minutes |
| Spaced repetition | 6 minutes |
| Sentence practice | 4–5 minutes |

These allocations should be dynamic rather than fixed.

## 6.5. Adaptive workload requirements

The system should consider:

- Available daily time.
- Number of overdue reviews.
- Upcoming reviews.
- Vocabulary difficulty.
- Previous recall accuracy.
- Learning speed.
- Current proficiency.
- User learning preferences.
- Recent learning consistency.

## 6.6. Review prioritization

When users have limited time, prioritize:

1. Overdue vocabulary reviews.
2. Important upcoming reviews.
3. New vocabulary.
4. Optional sentence activities.

Avoid overwhelming users with an ever-growing review backlog.

If users change their available time, the system should recalculate their learning workload.

**Important:** The time commitment should represent an actual learning plan, not merely a motivational question during onboarding.

---

# 7. Learning Rings

**Inspired by Apple Fitness Activity Rings**

## 7.1. Core concept

Introduce three visual progress rings on the home screen.

| Ring | Purpose | Example |
|---|---|---|
| Learn | New vocabulary and sentences | Learn 10 new items |
| Practice | Practice existing knowledge | Complete 15 reviews |
| Remember | Demonstrate successful recall and retention | Maintain a target recall accuracy |

The rings visualize meaningful daily learning progress.

## 7.2. Potential interactions

- Progress animations.
- Celebrations when completing a ring.
- Encouragement when approaching completion.
- Daily progress history.
- Weekly progress summaries.

## 7.3. Educational integrity

The rings should reflect actual educational outcomes rather than arbitrary activity.

For example:

- Completing a review does not automatically mean the user remembered the word.
- The Remember ring should use meaningful recall observations.
- A single correct answer should not be enough to establish long-term mastery.

The goal is to make progress visible without encouraging meaningless repetition.

---

# 8. Flexible Streaks

**Inspired by Duolingo, with a healthier approach**

## 8.1. Core concept

Streaks should encourage consistency without creating anxiety.

Potential features:

- User-defined daily goals.
- Rest days.
- Streak protection.
- Flexible recovery after missed days.
- Weekly consistency tracking.
- Adjustable learning commitments.

Example learning commitments:

- Casual: 5 minutes/day.
- Regular: 15 minutes/day.
- Intensive: 30 minutes/day.

These are starting suggestions, not rigid categories.

## 8.2. Design principles

- Users should not feel punished for taking breaks.
- Rest days should be supported.
- Missing one day should not invalidate long-term progress.
- Weekly consistency should be more important than an uninterrupted streak.
- Users should be able to adjust their goals.

---

# 9. Micro-Challenges

**Inspired by Strava**

## 9.1. Core concept

Replace large, intimidating challenges with small, achievable learning activities.

Challenges should generally take around 2–5 minutes.

## 9.2. Potential challenges

| Challenge | Description |
|---|---|
| Vocabulary Sprint | Review 15 words within a short time. |
| Sentence Detective | Discover new vocabulary in a Chinese paragraph. |
| Grammar Challenge | Reconstruct scrambled Chinese sentences. |
| Memory Challenge | Recall previously learned words without hints. |
| Reading Challenge | Understand a short Chinese passage. |
| Listening Challenge | Recognize vocabulary in native-speaker audio. |

Challenges should be designed around actual learning objectives.

## 9.3. Challenge types

Potential categories:

- Daily challenges.
- Weekly challenges.
- Learning milestone challenges.
- Topic-based challenges.
- Personal improvement challenges.

## 9.4. Social competition

Social competition is optional and should be postponed until the personal learning experience is mature.

Potential future features:

- Vocabulary recall competitions between friends.
- Weekly accuracy challenges.
- Collaborative learning goals.
- Small, private learning groups.

No global leaderboard is required.

---

# 10. Chinese Explorer — Progressive Learning Journey

## 10.1. Core concept

Create a multi-stage exploration system that makes learning Chinese feel like progressing through a game world.

The experience should be visually engaging without distracting users from learning.

Users unlock new stages by demonstrating actual proficiency.

## 10.2. Proposed stages

### Stage 1: Beginner Village

Focus:
- Essential vocabulary.
- Basic expressions.
- Simple sentence structures.
- Everyday introductions.

### Stage 2: Market District

Focus:
- Food and restaurants.
- Shopping.
- Directions.
- Everyday conversations.
- Practical vocabulary.

### Stage 3: Story Forest

Focus:
- Short Chinese stories.
- Contextual vocabulary.
- Sentence mining.
- Common Chinese idioms.
- Reading comprehension.

### Stage 4: Culture City

Focus:
- Modern Chinese culture.
- Media and entertainment.
- Social expressions.
- Chinese internet culture.
- Longer reading materials.

### Stage 5: Literature Mountain

Focus:
- Advanced vocabulary.
- Complex sentence structures.
- More challenging texts.
- Advanced reading comprehension.
- Sophisticated expressions.

## 10.3. Unlocking mechanisms

Progression should depend on multiple dimensions:

- Vocabulary mastery.
- Recall accuracy.
- Sentence comprehension.
- Reading comprehension.
- Grammar understanding.
- Retention over time.

Avoid unlocking stages solely based on XP or the number of words encountered.

## 10.4. Relationship with learning collections

Chinese Explorer should initially act as a **presentation and navigation layer over existing learning content**.

It should not become a separate curriculum that duplicates vocabulary and sentence collections.

For example:

- Market District can connect to predefined food, shopping, and transportation collections.
- Story Forest can connect to sentence collections and reading materials.
- Culture City can connect to expressions and modern Chinese culture collections.

This keeps the learning structure consistent while making exploration more engaging.

## 10.5. Potential future extensions

Additional exploration areas:

- Food and restaurants.
- Travel.
- Business.
- Relationships.
- News and current affairs.
- Chinese entertainment.
- History and culture.

Users could eventually choose which topics they want to explore.

---

# 11. Learning Intelligence

## 11.1. Core concept

The app should gradually understand how each user learns and adapt accordingly.

This can become a major long-term product advantage.

The objective is to provide personalized learning without making users manually manage every aspect of their study plan.

## 11.2. Information to track

- Vocabulary categories the user learns easily.
- Words the user repeatedly forgets.
- Recognition versus recall performance.
- Difficult grammar structures.
- Sentence patterns that cause frequent mistakes.
- Reading comprehension performance.
- Listening comprehension performance.
- Time spent on different activities.
- Learning consistency.
- Long-term retention.

## 11.3. Adaptive learning loop

**Observe → Understand → Adapt → Improve**

Examples:

- If users repeatedly forget certain words, schedule additional reviews.
- If users struggle with sentence structures, provide more contextual examples.
- If users consistently perform well, gradually introduce more challenging material.
- If users have limited available time, reduce optional activities and prioritize important reviews.
- If users demonstrate strong vocabulary recognition but weak production, introduce more active recall and sentence construction exercises.

## 11.4. Learning recommendations

Potential recommendations:

- "You often forget vocabulary related to transportation. Let's review a few more."
- "You recognize these words easily, but recalling them is still difficult."
- "You are doing well with everyday vocabulary. Try a more challenging reading exercise."
- "You have several reviews due today. Let's prioritize those before learning new words."

Recommendations should be useful, understandable, and actionable.

---

# 12. Upcoming Reviews

## 12.1. Core concept

Help users understand which words and sentences need attention soon.

This replaces fear-based messaging with a more supportive approach to spaced repetition.

Potential information:

- Items due today.
- Items overdue for review.
- Items approaching their next review.
- Items that have recently been difficult to recall.

Example:

- 12 words are due today.
- 8 words may benefit from another review.
- 5 sentences are scheduled for review.

## 12.2. Design principles

- Present reviews as learning opportunities rather than warnings.
- Help users prioritize their learning sessions.
- Avoid creating anxiety around forgetting.
- Connect review recommendations with the daily learning plan.

---

# 13. Boss Battles

## 13.1. Core concept

At the end of each learning unit, introduce a comprehensive challenge.

The challenge should test actual competence across multiple skills.

## 13.2. Example: Ordering food in Chinese

A boss battle might include:

1. Recognizing food vocabulary.
2. Understanding a restaurant conversation.
3. Filling in missing words.
4. Reordering Chinese sentences.
5. Responding to questions in Chinese.

## 13.3. Potential characteristics

- Combine vocabulary, grammar, reading, and listening.
- Test understanding in realistic situations.
- Provide meaningful feedback.
- Identify weak learning dimensions.
- Recommend further practice after completion.

Boss Battles should be introduced after the core learning and review experience is mature.

---

# 14. Discovery Rewards

**Inspired by collectible card games**

## 14.1. Core concept

Introduce small discoveries that provide educational value.

Users unlock discoveries after meaningful learning milestones.

Potential discoveries:

- Common Chinese idioms.
- Interesting expressions.
- Cultural facts.
- Native-speaker audio clips.
- Interesting sentence examples.
- Common internet slang.
- Vocabulary collections.

The reward should be useful knowledge, not simply a virtual object.

## 14.2. Chinese idiom discovery

Focus on commonly used, contemporary Chinese idioms (常用成语).

Prioritize:

- Idioms used in everyday conversations.
- Idioms frequently encountered in modern writing.
- Expressions commonly used in media.
- Idioms useful for understanding native Chinese content.

Avoid:

- Obscure idioms.
- Archaic expressions.
- Rare or obsolete idioms.
- Idioms with little practical value for modern learners.

Each idiom should include:

- Chinese characters.
- Pinyin.
- English meaning.
- Vietnamese meaning.
- Explanation of usage.
- Example sentences.
- Context and frequency information where available.

## 14.3. Reward design principles

- Discovery should follow meaningful learning milestones.
- Avoid random reward boxes and gambling-like mechanics.
- Do not make users repeatedly perform meaningless activities to unlock rewards.
- Prioritize useful and relevant content.
- Discovery rewards should support learning and curiosity.

---

# 15. Personal Dictionary

## 15.1. Core concept

Every sentence users mine can contribute to their own growing Chinese knowledge library.

The Personal Dictionary becomes a valuable learning asset over time.

## 15.2. Potential vocabulary entry information

- Chinese characters.
- Pinyin.
- English translation.
- Vietnamese translation.
- Original sentence.
- Audio pronunciation.
- Other example sentences.
- Grammar patterns.
- Personal notes.
- Mastery level.
- Review history.

## 15.3. Future possibilities

- Search personal vocabulary.
- Filter by topic and mastery.
- Review mined vocabulary.
- Connect words to original sentences.
- Discover related words and expressions.

The Personal Dictionary can become more powerful when Sentence Mining CRUD is introduced.

---

# 16. Before vs. After — Visible Learning Progress

## 16.1. Core concept

Show users tangible evidence of their improvement.

The app should demonstrate what users can understand and remember today compared with the past.

Potential comparisons:

- Vocabulary known 30 days ago versus today.
- Reading comprehension improvement.
- Recall accuracy over time.
- Number of words reliably mastered.
- Ability to understand increasingly complex sentences.
- Learning consistency.

Example:

120 reliably known words → 350 reliably known words.

## 16.2. Important distinction

The system should distinguish between:

- Words encountered.
- Words recognized.
- Words successfully recalled.
- Words reliably mastered.

The goal is to communicate real improvement rather than inflate progress numbers.

---

# 17. Learning Collections

## 17.1. Core concept

Provide predefined collections to organize vocabulary and sentences.

Users should be able to select learning materials based on textbook progression or personal interests.

## 17.2. Initial collection categories

### Textbook-based collections

- 當代中文課程 lessons.
- Vocabulary by textbook chapter.
- Sentences associated with each lesson.
- Grammar patterns by lesson.

### Practical topic collections

- Daily life.
- Shopping.
- Food and restaurants.
- Healthcare.
- Transportation.
- Workplace.
- Social interactions.

### Level-based collections

- Beginner.
- Elementary.
- Intermediate.
- Advanced.

### Future collections

- TOCFL-oriented vocabulary.
- Modern expressions.
- Idioms.
- Reading collections.
- Listening collections.

## 17.3. Selection experience

Users should be able to:

- Follow a guided textbook path.
- Select an entire collection.
- Select individual vocabulary.
- Select individual sentences.
- Mix content from different collections.

Initially, collections are predefined. User-created collections can be considered later.

---

# 18. Gamification Economy and Progression

## 18.1. XP

XP represents learning activity and progression.

Potential sources:

- Completing learning sessions.
- Completing challenges.
- Demonstrating mastery.
- Completing learning milestones.

XP should not become the primary measure of Chinese proficiency.

## 18.2. Keys

Keys are a separate virtual currency from XP.

Potential uses:

- Unlocking selected discovery content.
- Accessing optional learning experiences.
- Unlocking cosmetic customization in the future.

Keys should not become a pay-to-progress mechanic or encourage repetitive low-value activity.

## 18.3. Other progression elements

Potential elements:

- Streaks.
- Contribution grid.
- Achievements.
- Daily quests.
- Weekly milestones.
- Explorer progression.
- Learning rings.

All progression mechanics should remain connected to meaningful learning.

---

# 19. Dashboard and Progress Analytics

The home dashboard should help users understand what to do next and how their learning is progressing.

Potential sections:

## Today's Learning Plan

- Recommended learning duration.
- New vocabulary.
- Due reviews.
- Sentence practice.
- Optional challenges.

## Learning Rings

- Learn.
- Practice.
- Remember.

## Learning Progress

- Words encountered.
- Words recognized.
- Words recalled.
- Words mastered.
- Sentences understood.

## Upcoming Reviews

- Due today.
- Overdue.
- Upcoming review workload.

## Personal Progress

- Current streak.
- Weekly consistency.
- Recent achievements.
- Explorer progression.

The dashboard should prioritize actionable information and avoid overwhelming users with too many statistics.

---

# 20. AI Assistance

AI should improve understanding and support learning, rather than replace structured learning content.

Potential capabilities:

## Vocabulary Explainer

- Explain Chinese words.
- Explain character components.
- Clarify usage differences.
- Provide examples.

## Sentence Analyzer

- Break down sentence structures.
- Explain grammar.
- Explain vocabulary in context.
- Provide translations.

## Example Generator

- Generate additional sentences using selected vocabulary.
- Adjust sentence difficulty.
- Generate examples based on selected topics.

## Quiz Generator

- Generate practice questions.
- Create sentence cloze exercises.
- Create vocabulary recall exercises.
- Create contextual challenges.

## Future Personal Learning Assistant

- Identify weak learning areas.
- Recommend additional practice.
- Explain recurring mistakes.
- Suggest suitable collections.

AI-generated learning content should be reviewed for accuracy and quality before becoming part of the trusted predefined dataset.

---

# 21. Notifications

Notifications should encourage useful learning behavior without creating pressure.

Potential notifications:

- Daily learning reminder.
- Reviews due today.
- Weekly progress summary.
- Learning milestone achieved.
- New discovery unlocked.
- Streak reminder, if enabled by the user.

Users should be able to customize notification preferences.

Avoid excessive notifications and fear-based reminders.

---

# 22. Navigation and Information Architecture

Potential primary navigation:

| Section | Purpose |
|---|---|
| Home | Daily learning plan and progress |
| Discover | Explore collections, topics, and new content |
| My Learning | Selected vocabulary, sentences, and learning materials |
| Practice | Review and challenge activities |
| Progress | Mastery, analytics, and learning history |
| Settings | Preferences and account settings |

Chinese Explorer can initially be integrated into Discover rather than requiring a separate navigation destination.

The final navigation should remain simple and focused on the learning loop.

---

# 23. PWA and Product Experience

The app should be designed as a Progressive Web App.

Important product requirements:

- Responsive experience across desktop and mobile.
- Installable PWA experience.
- Fast loading.
- Clear learning progress.
- Comfortable reading experience for Traditional Chinese.
- Convenient audio playback.
- Consistent interactions across devices.
- Reliable session continuity.

The experience should be optimized for short daily learning sessions while also supporting longer study sessions.

---

# 24. Future Features

These features are not necessary for the initial release but may become valuable later.

## Content and learning

- Vocabulary CRUD.
- Sentence Mining CRUD.
- Personal collections.
- Reading passages.
- OCR-based vocabulary extraction.
- Browser extension for sentence mining.
- Shadowing and pronunciation practice.
- Advanced listening exercises.

## Gamification

- More Explorer areas.
- Advanced Boss Battles.
- Additional discovery categories.
- More detailed mastery insights.
- Personalized learning quests.

## Social

- Friend challenges.
- Private leaderboards.
- Collaborative learning goals.
- Small learning communities.

Social competition remains optional and should only be considered after the individual learning experience is well established.

---

# 25. MVP Prioritization

Not every idea should be implemented at once.

The product should first establish an effective and sustainable personal learning experience.

## Phase 1 — Core Learning Foundation

| Feature | Priority |
|---|---|
| Predefined vocabulary dataset | P0 |
| Predefined sentence dataset | P0 |
| Learning collections | P0 |
| Vocabulary and sentence learning experience | P0 |
| FSRS spaced repetition | P0 |
| Recognition and recall practice | P0 |
| Multidimensional mastery foundation | P0 |
| Basic learning progress visualization | P0 |

## Phase 2 — Adaptive Personal Learning

| Feature | Priority |
|---|---|
| Adaptive daily learning goals | P1 |
| Review prioritization | P1 |
| Learning rings | P1 |
| Flexible streaks | P1 |
| Personal learning statistics | P1 |
| Learning Intelligence foundation | P1 |
| Learning modes | P1 |

## Phase 3 — Personal Gamification

| Feature | Priority |
|---|---|
| Daily micro-challenges | P2 |
| Weekly challenges | P2 |
| Chinese Explorer progression | P2 |
| Discovery rewards | P2 |
| Chinese idiom collection | P2 |
| Upcoming Reviews visualization | P2 |
| Before vs. After progress | P2 |

## Phase 4 — Advanced Learning Experience

| Feature | Priority |
|---|---|
| Boss Battles | P3 |
| Advanced Learning Intelligence | P3 |
| Personal Dictionary enhancements | P3 |
| Advanced reading and listening | P3 |
| More Explorer areas | P3 |

## Phase 5 — Social Features

| Feature | Priority |
|---|---|
| Friend challenges | P4 |
| Private leaderboards | P4 |
| Collaborative learning goals | P4 |
| Small learning communities | P4 |

Social features should not delay the core personal learning experience.

---

# 26. Success Metrics

Gamification should be evaluated through learning outcomes, not just engagement.

## Learning effectiveness

- Vocabulary recall accuracy.
- Long-term retention rate.
- Sentence comprehension accuracy.
- Reading comprehension improvement.
- Grammar mastery.
- Listening comprehension.

## Learning consistency

- Weekly active learning days.
- Completion of realistic daily learning plans.
- Review adherence.
- Return rate after missed days.
- Sustainable learning frequency.

## Learning progression

- Words reliably mastered.
- Sentences understood.
- Mastery across recognition, recall, context, and production.
- Exploration stages unlocked.
- Improvement in proficiency over time.

## Product engagement

- Daily and weekly active users.
- Learning session completion.
- Feature adoption.
- User retention.

Product engagement metrics should always be interpreted alongside learning effectiveness.

More time spent in the app does not automatically mean better learning.

---

# 27. Open Questions for Future Brainstorming

These decisions still need further exploration.

## Mastery

1. How exactly should vocabulary mastery be calculated?
2. Should recognition, recall, context, and production have separate scores?
3. How should mastery confidence change over time?
4. How should vocabulary mastery interact with FSRS?
5. How should sentence and grammar mastery be measured?

## Adaptive learning

6. How should daily learning plans adapt when users repeatedly finish early?
7. How should the system handle users who consistently exceed their planned time?
8. How should the app balance overdue reviews and new vocabulary?
9. How should different learning preferences influence recommendations?

## Chinese Explorer

10. What should the exact unlock requirements for each stage be?
11. Should users be able to revisit previously completed stages?
12. Should Explorer be a dedicated section or integrated into the home dashboard?
13. How should sentence mining contribute to Explorer progression?

## Discovery

14. How should idioms be selected and categorized by usefulness and frequency?
15. How should discovery rewards be connected to actual learning milestones?
16. How should cultural discoveries be organized?

## Product experience

17. How much gamification is enough without distracting from learning?
18. Which statistics are genuinely useful to learners?
19. How should the app handle users with different proficiency levels?
20. How should learning progress be communicated without overwhelming users?

---

# 28. Product Inspiration

The app can learn from several existing products while developing its own identity.

| Product | Inspiration |
|---|---|
| Apple Fitness | Visual learning progress and rings |
| Garmin | Genuine mastery and measurable improvement |
| Strava | Small, achievable personal challenges |
| Duolingo | Accessible and enjoyable learning experiences |
| Anki | Effective spaced repetition |
| Exploration games | Progressive stages and a sense of discovery |

The goal is not to copy these products but to combine useful ideas into a coherent Chinese learning experience.

---

# 29. Key Product Differentiators

The app should focus on three major differentiators.

## 1. Mastery Beyond Flashcards

Do not simply count how many words users have reviewed.

Understand whether they can recognize, recall, understand in context, and use Chinese.

## 2. Adaptive Learning Plan

Do not force users to decide everything themselves.

Turn their available time, learning preferences, review workload, and learning performance into a realistic daily plan.

## 3. Chinese Explorer

Make learning Chinese feel like a meaningful journey.

Users should discover new topics, content, and challenges as their actual proficiency improves.

These three differentiators should guide future product decisions.

---

# 30. Final Guiding Principle

Every gamification feature must answer one question:

> Does this help users learn Chinese better, or does it merely make them spend more time in the app?

The ultimate goal is not to make users spend 30 minutes playing a Chinese learning game.

It is to help them spend 15 minutes learning and understand, remember, and use more Chinese than they could yesterday.

**The product should reward meaningful learning, make progress visible, adapt to the learner, and create a journey worth continuing.**