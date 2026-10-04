import { Project, Opportunity } from '../types';

export const DEMO_OPPORTUNITY: Opportunity = {
  id: 'opp-broke-college-meal-prep',
  productName: '7-Day Broke College Meal Prep Blueprint',
  shortDescription: 'Turn gym and nutrition hacks into a high-utility $9 digital guide for college students on a $45/week budget.',
  productType: 'ebook_guide',
  bestFor: 'Young fitness enthusiasts & students with practical meal prep routines',
  whoWouldBuyIt: 'Budget-conscious college students and 18–24s wanting high-protein meals without cooking for hours.',
  problemItSolves: 'Dining hall food is junk, groceries are confusing, and they have no microwave or budget to waste.',
  whyTheyWouldPay: 'Saves them $80+/week on takeout while hitting their 140g+ protein target effortlessly.',
  suggestedPrice: '$9–$14',
  difficulty: 'Easy',
  estimatedBuildTime: '30–45 mins',
  estimatedWorkCredits: 35,
  firstValidationGoal: 'Get 10 pre-orders from your campus Discord or TikTok followers.',
};

export const DEMO_PROJECT: Project = {
  id: 'demo-project-meal-prep',
  userId: 'user-demo',
  goal: 'I want to make my first $100 online teaching what I know about fitness and cheap meal prep.',
  skills: ['Fitness', 'Content', 'AI'],
  assets: ['Social audience', 'Knowledge'],
  timeframe: 'Tonight',
  primaryGoal: 'Make money',
  selectedOpportunity: DEMO_OPPORTUNITY,
  productType: 'ebook_guide',
  status: 'ready',
  progress: 100,
  creditsUsed: 42,
  createdAt: new Date(Date.now() - 3600 * 1000 * 4).toISOString(),
  updatedAt: new Date().toISOString(),
  blueprint: {
    customer: 'College students & budget-conscious young adults (18–24)',
    problem: 'They want to build muscle and stay lean, but have under $50/week, limited kitchen gear, and zero time.',
    offer: 'A battle-tested 7-day grocery list, shopping hacks, and 20-minute batch recipes for under $6/day.',
    positioning: 'The no-BS dorm-room nutrition operating manual by someone who actually lived it.',
    pricing: '$9 one-time download with instant PDF & notion template access',
    targetPainPoints: [
      'Expensive groceries that rot before cooking',
      'Complex recipe blogs requiring 25 rare spices',
      'Struggling to hit daily protein without expensive supplements'
    ],
    transformationPromise: 'Eat 140g+ clean protein every single day on a $45 weekly grocery bill in under 2 hours of prep time.'
  },
  missionSteps: [
    {
      id: 'step-1',
      order: 1,
      title: 'Define the target customer',
      description: 'Isolate the exact demographic, daily pain points, and why generic recipes fail them.',
      role: 'Researcher',
      creditsRequired: 4,
      status: 'complete',
      mode: 'for_me',
      outputSummary: 'Profiled 18-24 dorm & shared-apartment residents who skip meals or rely on high-sodium fast food.',
      coachMoment: {
        skillTitle: 'Laser Demographic Positioning',
        whyItMatters: 'Broad products get zero traction. Specifying "college students on $45/week" instantly makes it a no-brainer.',
        goodOperatorsRule: [
          'Specify age, budget, and physical environment constraints',
          'Identify what alternatives they are currently wasting money on',
          'Target an immediate emotional trigger (saving money + looking good)'
        ],
        promptSnippet: 'Act as a consumer researcher. Analyze 18-24 college fitness audiences looking to meal prep on a budget.',
        promptExplanation: 'By anchoring constraints (budget, dorm gear), the AI generates hyper-specific pain points instead of generic wellness cliches.'
      }
    },
    {
      id: 'step-2',
      order: 2,
      title: 'Define the core problem & trigger',
      description: 'Pinpoint the single moment of failure: Wednesday night dining hall crash.',
      role: 'Strategist',
      creditsRequired: 4,
      status: 'complete',
      mode: 'for_me',
      outputSummary: 'Identified that students fall off track on mid-week days due to tedious prep steps and bland chicken.',
      coachMoment: {
        skillTitle: 'Problem Framing Architecture',
        whyItMatters: 'People do not buy meal prep; they buy freedom from dining hall regret and wasting $15 on DoorDash.',
        goodOperatorsRule: [
          'Focus on the breaking point, not just the abstract routine',
          'Quantify the cost of inaction ($15 DoorDash vs $4 meal)',
          'Make the barrier to entry absurdly low'
        ],
        promptSnippet: 'Identify the top 3 breakdown moments where young beginners abandon nutrition plans and create anti-friction solutions.',
        promptExplanation: 'Prompting for the breakdown moment forces the AI to construct solutions that prevent failure.'
      }
    },
    {
      id: 'step-3',
      order: 3,
      title: 'Formulate the high-converting offer',
      description: 'Structure pricing, bonuses, and the irresistible $9 impulse-buy value proposition.',
      role: 'Strategist',
      creditsRequired: 4,
      status: 'complete',
      mode: 'with_me',
      outputSummary: 'Crafted the "$9 Blueprint" with an instant Trader Joe / Aldi shopping cheat sheet included.',
      coachMoment: {
        skillTitle: 'Impulse Pricing Strategy',
        whyItMatters: 'Sub-$15 products require almost zero decision fatigue if the promise saves more than the cost on day 1.',
        goodOperatorsRule: [
          'Deliver 10x perceived value over the retail price tag',
          'Include a plug-and-play shopping checklist',
          'Guarantee instant execution within 60 minutes of download'
        ],
        promptSnippet: 'Design a $9 micro-offer with 3 distinct value multipliers that pays for itself on the first grocery run.',
        promptExplanation: 'We tasked the Strategist with establishing economic ROI for the buyer, turning a nice-to-have into an obvious win.'
      }
    },
    {
      id: 'step-4',
      order: 4,
      title: 'Create the product outline & framework',
      description: 'Design the 4 core sections and actionable frameworks without fluff.',
      role: 'Builder',
      creditsRequired: 5,
      status: 'complete',
      mode: 'for_me',
      outputSummary: 'Established 4 modules: The $45 Aldi Cart, The 45-Min Sunday Blitz, 5 High-Protein Recipes, and Dorm Room Hacks.',
      coachMoment: {
        skillTitle: 'High-Utility Information Architecture',
        whyItMatters: 'Nobody wants a 200-page textbook. Busy people want an interactive battle-plan they can scan in 7 minutes.',
        goodOperatorsRule: [
          'Lead with grocery items and numbers first',
          'Use bulleted cooking actions under 3 sentences each',
          'Provide macro breakdown tables for rapid glancing'
        ],
        promptSnippet: 'Create a 4-part actionable guide outline with zero fluff, focusing on concrete cooking steps and exact grocery quantities.',
        promptExplanation: 'Directing the AI to strip filler creates concise, high-trust digital assets customers actually use.'
      }
    },
    {
      id: 'step-5',
      order: 5,
      title: 'Build the full digital product',
      description: 'Generate the complete written guide with step-by-step instructions and recipes.',
      role: 'Builder',
      creditsRequired: 15,
      status: 'complete',
      mode: 'for_me',
      outputSummary: 'Assembled the comprehensive 7-Day Blueprint complete with grocery calculations, macros, and prep methods.',
      coachMoment: {
        skillTitle: 'Execution Delegation',
        whyItMatters: 'You turned a vague idea into a 3,000-word structured guide ready for Gumroad or Stan Store in minutes.',
        goodOperatorsRule: [
          'Review the draft for your authentic voice',
          'Verify local ingredient availability and pricing',
          'Export directly as Markdown or print-ready PDF'
        ],
        promptSnippet: 'Synthesize the customer profile, problem, and outline into a complete, ready-to-sell digital guide.',
        promptExplanation: 'You provided the AI with context, outline, and goals before generation, giving a high-caliber coherent document.'
      }
    },
    {
      id: 'step-6',
      order: 6,
      title: 'Create high-conversion sales copy',
      description: 'Draft the landing page hero copy, headline, and objection-busting bullet points.',
      role: 'Marketer',
      creditsRequired: 4,
      status: 'complete',
      mode: 'for_me',
      outputSummary: 'Generated punchy hero headline: "Stop Spending $20 on Chipotle. Hit 140g Protein for $6/Day."',
      coachMoment: {
        skillTitle: 'Benefit-Driven Copywriting',
        whyItMatters: 'Features describe what it is; benefits describe who the buyer becomes and what they save.',
        goodOperatorsRule: [
          'Lead with pain avoidance (no more food poisoning or broke bank accounts)',
          'Provide clear contrast: $9 one-time vs $20 daily takeout',
          'Remove risk with straightforward clarity'
        ],
        promptSnippet: 'Write high-converting landing page copy aimed at young fitness beginners who hate cooking.',
        promptExplanation: 'Delegating to the Marketer role produces customer-centric persuasion without sounding like spam.'
      }
    },
    {
      id: 'step-7',
      order: 7,
      title: 'Create launch content & viral hooks',
      description: 'Generate 3 short-form video scripts, TikTok captions, and a direct DM outreach script.',
      role: 'Marketer',
      creditsRequired: 4,
      status: 'complete',
      mode: 'for_me',
      outputSummary: 'Formulated 3 viral video hooks focused on showing grocery receipts and dorm meal prep footage.',
      coachMoment: {
        skillTitle: 'Pattern-Interrupt Hook Design',
        whyItMatters: 'The first 2 seconds on TikTok or Reels dictate 95% of your reach. Show the price tag first.',
        goodOperatorsRule: [
          'Show receipt + finished food side-by-side',
          'Speak directly to the target ("If you are in college and trying to gain muscle...")',
          'Drive viewers to the link in bio for the free preview / cheat sheet'
        ],
        promptSnippet: 'Create 3 short-form video hooks with visual scene descriptions for TikTok & Instagram Reels.',
        promptExplanation: 'Specifying the visual scene alongside audio words makes the content instantly filmable.'
      }
    },
    {
      id: 'step-8',
      order: 8,
      title: 'Prepare the launch & distribution',
      description: 'Finalize pricing, distribution checklist, and platform selection (Gumroad, Stan Store, or Beacons).',
      role: 'Operator',
      creditsRequired: 2,
      status: 'complete',
      mode: 'for_me',
      outputSummary: 'Prepared launch kit checklist, distribution channels, and step-by-step link-in-bio setup.',
      coachMoment: {
        skillTitle: 'Go-to-Market Operational Cadence',
        whyItMatters: 'A digital product makes $0 sitting in a folder. Launching to 10 people today teaches you more than 10 weeks of tinkering.',
        goodOperatorsRule: [
          'Set up on a free checkout platform in 10 minutes',
          'Post the first video with the receipt breakdown hook',
          'DM the first 5 people who comment with the direct link'
        ],
        promptSnippet: 'Build a zero-cost 24-hour launch checklist for a first-time digital product seller.',
        promptExplanation: 'The Operator role keeps the builder focused on action instead of getting trapped in perfectionism.'
      }
    }
  ],
  productContent: {
    productType: 'ebook_guide',
    title: '7-Day Broke College Meal Prep Blueprint',
    subtitle: 'How to Hit 140g+ Protein for Under $45 a Week with Zero Cooking Skills',
    introduction: `Most fitness advice for college students is completely disconnected from reality. 
They tell you to buy organic grass-fed beef, spend 4 hours roasting vegetables, and own 12 different cast iron skillets. 
Meanwhile, you live in a dorm or apartment with two roommates, one working burner, and $50 left in your checking account after textbooks.

This guide was engineered for one purpose: to give you a plug-and-play nutritional system that fuels your workouts, prevents dining-hall food comas, and protects your bank account.

Here are the 3 ground rules of this blueprint:
1. Every ingredient is purchasable at Aldi, Walmart, or Trader Joe's.
2. Every meal costs less than $2.50 per serving.
3. Total cooking time for the entire week is under 75 minutes.`,
    sections: [
      {
        title: 'Module 1: The $45 Master Grocery Cart',
        content: `Before you step into the grocery store, understand the golden rule: buy the foundational proteins and carbohydrates in bulk, and flavor them through low-cost seasonings rather than pre-made sauces.

Here is your exact shopping cart:
• 3 lbs Boneless Skinless Chicken Breast ($8.97)
• 2 dozen Large Eggs ($4.80)
• 1 tub Low-Fat Plain Greek Yogurt (32 oz - $3.49)
• 1 bag Jasmine Rice (5 lbs - $4.99)
• 2 cans Black Beans ($1.78)
• 1 jar Salsa Verde or Roasted Tomato Salsa ($2.19)
• 2 bags Frozen Broccoli Florets ($2.50)
• 1 jar Natural Peanut Butter ($2.19)
• 1 loaf Whole Wheat Bread ($1.99)
• 2 cans Chunk Light Tuna in Water ($1.98)
• 1 bunch Bananas ($1.20)
• Seasoning Staple: Garlic Powder, Smoked Paprika, Salt, Black Pepper ($4.00)

Total: $40.08 (Leaves $4.92 for your favorite hot sauce).`,
        actionSteps: [
          'Screenshot the grocery list on your phone right now.',
          'Check your pantry first to cross off seasonings you already have.',
          'Shop on a full stomach so you do not impulse-buy snacks.'
        ]
      },
      {
        title: 'Module 2: The 45-Minute Sunday Power Blitz',
        content: `Never cook every single night. Cooking daily creates dirty pans every day, which leads to ordering takeout when you are tired from classes. Instead, we cook twice a week in 45-minute batches.

The Workflow:
1. Minute 0-5: Preheat oven to 400°F (200°C). Dice 3 lbs chicken into bite-sized cubes. Toss with olive oil spray, smoked paprika, garlic powder, and a dash of salt.
2. Minute 6-10: Rinse 3 cups of jasmine rice. Place in pot or rice cooker with 4.5 cups water and a pinch of salt. Press start or set to high heat.
3. Minute 11-30: Spread seasoned chicken on baking sheet with parchment paper. Bake for 18-20 minutes.
4. Minute 31-40: Microwave frozen broccoli in bag (5 minutes). Open cans of black beans, rinse, and set aside.
5. Minute 41-45: Portion into 6 glass or BPA-free meal prep containers: 1 cup cooked rice, 6 oz chicken, 1/2 cup black beans, 1 cup steamed broccoli, and 2 tbsp salsa on top.`,
        actionSteps: [
          'Buy 6 matching meal prep containers (plastic or glass).',
          'Put on an upbeat podcast or playlist while executing the 45-minute blitz.',
          'Let containers cool for 15 minutes before closing lids to prevent sogginess.'
        ]
      },
      {
        title: 'Module 3: The 3 Emergency 5-Minute Meals',
        content: `Life happens. An exam runs late, a workout goes longer than expected, or you ate your last meal prep box. When you are starving at 10 PM, use one of these three emergency high-protein options instead of ordering UberEats.

Option A: The 40g Protein Power Scramble (Total time: 4 minutes)
• 3 whole eggs + 3 egg whites scrambled with black pepper
• 1 slice whole wheat toast with 1 tbsp peanut butter
• Macro: 38g Protein, 28g Carbs, 18g Fat ($1.45 total)

Option B: The College Greek Yogurt Bowl (Total time: 2 minutes)
• 1.5 cups Greek Yogurt + 1 sliced banana + 1 tbsp peanut butter + cinnamon
• Macro: 34g Protein, 42g Carbs, 8g Fat ($1.85 total)

Option C: Savory Tuna Rice Bowl (Total time: 3 minutes)
• 1 can drained tuna + 1 cup instant microwave rice + 1 tbsp soy sauce + sriracha
• Macro: 32g Protein, 45g Carbs, 3g Fat ($1.70 total)`,
        actionSteps: [
          'Keep at least 2 cans of tuna and 1 tub of greek yogurt stocked at all times.',
          'Memorize the Greek Yogurt Bowl as your default sweet craving crusher.'
        ]
      },
      {
        title: 'Module 4: Staying Consistent On Weekends & Campus',
        content: `Consistency is won on the weekends. If you eat clean Monday through Friday and then spend $80 on alcohol and midnight pizza on Saturday, your budget and physique both suffer.

The 80/20 Campus Defense:
1. Eat a high-protein meal BEFORE going to any campus party or social event.
2. If eating dining hall food, start with the salad bar and grilled proteins first before looking at the fryers.
3. Track your weekly average weight and grocery spend in your phone notes every Sunday morning.`,
        actionSteps: [
          'Set a recurring Sunday morning phone alarm titled: "Weigh-in & Prep Cart".',
          'Share your weekly meal photo with an accountability partner or friend.'
        ]
      }
    ],
    practicalActionSteps: [
      'Take the shopping cart to Aldi or Walmart this weekend.',
      'Spend 45 minutes executing the Sunday Power Blitz.',
      'Put the $80 you saved on takeout straight into your savings account or gym membership.'
    ],
    closing: `You now have the exact blueprint that elite student athletes use to stay fueled and lean on a shoestring budget. No excuses, no complicated culinary gymnastics. Now go execute!`,
    cta: 'Ready for more? Follow @AIONCreator for weekly budget meal breakdowns.'
  },
  launchKit: {
    productTitle: '7-Day Broke College Meal Prep Blueprint',
    oneSentenceOffer: 'Hit 140g+ protein daily on a $45 weekly grocery budget in under 45 minutes of Sunday cooking.',
    suggestedPrice: '$9',
    landingPageHero: {
      headline: 'Stop Spending $20 on Chipotle. Hit 140g Protein for $6/Day.',
      subheadline: 'The no-BS digital guide with exact Aldi shopping lists, 20-minute batch recipes, and zero cooking skills needed.',
      callToAction: 'Get The $9 Blueprint — Instant Access'
    },
    productDescription: 'A complete step-by-step nutritional battle plan for college students and 18–25s who want to gain muscle and eat clean without blowing their bank account. Includes exact item-by-item grocery carts, 45-minute cooking blitz workflows, macro breakdowns, and emergency late-night dorm room meals.',
    socialCaption: `I was tired of spending $15 on greasy takeout just to hit my protein goals in college. 💸

So I engineered a 7-day system where you hit 140g+ protein every single day on a strict $45 weekly grocery bill.

Everything is batch cooked in 45 minutes on Sunday. No fancy kitchen gear. No 20 different spices. Just real food that works.

Drop "PREP" in the comments or grab the link in my bio to get the full 7-Day Blueprint for $9. ⚡️`,
    shortFormHooks: [
      'Show your $40 grocery receipt to the camera: "Here is how I eat 150g of protein every day in college for less than the cost of one Chipotle bowl..."',
      'Point at dining hall food vs your glass prep container: "If you have less than $50 a week for food, stop making this massive nutrition mistake..."',
      'B-roll of 6 packed containers: "The 45-minute Sunday routine that saved me $320 a month in college while getting leaner..."'
    ],
    dmMessage: 'Hey! Saw your comment. Here is the link to the 7-Day Broke College Meal Prep Blueprint: [YOUR_GUMROAD_LINK]. Use it this Sunday and let me know how the prep goes! ⚡️',
    cta: 'Get Instant Access for $9'
  }
};
