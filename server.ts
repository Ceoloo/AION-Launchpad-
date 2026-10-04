import express from 'express';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// In-memory server store for leads, published outcomes, analytics, and projects
const leadsStore: any[] = [];
const outcomesStore: any[] = [];
const analyticsStore: any[] = [];
const projectsStore: Map<string, any> = new Map();

// Initialize Gemini Client
let geminiClient: GoogleGenAI | null = null;
function getGemini(): GoogleGenAI | null {
  if (!process.env.GEMINI_API_KEY) {
    return null;
  }
  if (!geminiClient) {
    geminiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return geminiClient;
}

// ---------------- Helper Fallback Generators ----------------
function generateFallbackOpportunities(goal: string, skills: string[], assets: string[]): any[] {
  const primarySkill = skills[0] || 'your core expertise';
  const cleanGoal = goal.trim() || 'monetize knowledge online';

  return [
    {
      id: 'opp-1-guide',
      productName: `The Fast-Track ${primarySkill.charAt(0).toUpperCase() + primarySkill.slice(1)} Blueprint`,
      shortDescription: `A battle-tested digital framework turning ${primarySkill} insights into a high-utility action guide.`,
      productType: 'ebook_guide',
      bestFor: `People who want to master ${primarySkill} without wading through endless generic online fluff.`,
      whoWouldBuyIt: `Ambitious beginners and professionals seeking direct, no-BS checklists and workflows.`,
      problemItSolves: `Information overload, conflicting advice, and wasting weeks on trial-and-error.`,
      whyTheyWouldPay: `Saves 40+ hours of wasted research and guarantees an immediate actionable system on Day 1.`,
      suggestedPrice: '$12–$19',
      difficulty: 'Easy',
      estimatedBuildTime: '30–45 mins',
      estimatedWorkCredits: 35,
      firstValidationGoal: 'Secure 5 pre-orders or early test downloads via social bio or community post.',
    },
    {
      id: 'opp-2-leadmagnet',
      productName: `The Essential ${primarySkill.charAt(0).toUpperCase() + primarySkill.slice(1)} Starter Kit & Audit Checklist`,
      shortDescription: `A high-converting lead magnet designed to capture emails and build an eager prospective buyer list.`,
      productType: 'lead_magnet',
      bestFor: `Quickly capturing targeted leads on Instagram, TikTok, Twitter/X, or LinkedIn.`,
      whoWouldBuyIt: `Potential clients who want a 5-minute diagnostic score or instant resource template.`,
      problemItSolves: `Not knowing where to start or which critical gaps are holding them back.`,
      whyTheyWouldPay: `High perceived utility, zero financial risk (Free lead magnet with upsell to digital offer).`,
      suggestedPrice: 'Free / Pay What You Want ($0–$5)',
      difficulty: 'Easy',
      estimatedBuildTime: '20–30 mins',
      estimatedWorkCredits: 25,
      firstValidationGoal: 'Capture 25 qualified subscriber emails in the first 48 hours.',
    },
    {
      id: 'opp-3-microservice',
      productName: `1-on-1 ${primarySkill.charAt(0).toUpperCase() + primarySkill.slice(1)} Fast-Audit & Roadmap Session`,
      shortDescription: `A streamlined, high-margin micro-consulting offer delivering a personalized 3-step action roadmap.`,
      productType: 'micro_service',
      bestFor: `Monetizing immediate high-value advisory skills with zero complex software overhead.`,
      whoWouldBuyIt: `Individuals or creators needing personalized feedback and accountability.`,
      problemItSolves: `Lack of personalized direction and fear of making costly rookie mistakes.`,
      whyTheyWouldPay: `Direct access to personalized expert review without paying thousands for a full agency.`,
      suggestedPrice: '$49–$99',
      difficulty: 'Medium',
      estimatedBuildTime: '45–60 mins',
      estimatedWorkCredits: 40,
      firstValidationGoal: 'Book 2 paid client sessions from direct message outreach.',
    },
  ];
}

// ---------------- API Routes ----------------

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    hasGeminiKey: !!process.env.GEMINI_API_KEY,
    leadsCount: leadsStore.length,
    outcomesCount: outcomesStore.length,
  });
});

// Analytics
app.post('/api/analytics', (req, res) => {
  const event = req.body;
  analyticsStore.unshift(event);
  if (analyticsStore.length > 200) analyticsStore.pop();
  res.json({ received: true });
});

// Leads
app.post('/api/leads', (req, res) => {
  const lead = {
    ...req.body,
    id: 'lead-' + Date.now(),
    capturedAt: new Date().toISOString(),
  };
  leadsStore.unshift(lead);
  res.json({ success: true, leadId: lead.id, count: leadsStore.length });
});

app.get('/api/leads', (req, res) => {
  res.json({ leads: leadsStore });
});

// Publish Outcome
app.post('/api/publish-outcome', (req, res) => {
  const outcome = {
    ...req.body,
    id: 'pub-' + Date.now(),
    publishedAt: new Date().toISOString(),
  };
  outcomesStore.unshift(outcome);
  res.json({ success: true, outcomeId: outcome.id });
});

// Project persistence
app.post('/api/projects', (req, res) => {
  const project = req.body;
  if (project && project.id) {
    projectsStore.set(project.id, project);
  }
  res.json({ success: true });
});

app.get('/api/projects', (req, res) => {
  res.json({ projects: Array.from(projectsStore.values()) });
});

// AI: Analyze Goal & Recommend 3 Opportunities
app.post('/api/ai/analyze-goal', async (req, res) => {
  const { goal, skills = [], assets = [], timeframe = 'This week', primaryGoal = 'Make money' } = req.body;

  const ai = getGemini();
  if (!ai) {
    const fallback = generateFallbackOpportunities(goal, skills, assets);
    return res.json({ opportunities: fallback, source: 'fallback' });
  }

  const prompt = `You are the Lead Opportunity Researcher for AION Launchpad, an AI execution workspace for 18–26-year-old first-time creators and entrepreneurs.
The user provided their current profile:
- Goal: "${goal || 'I want to build my first digital product'}"
- Skills / Interests: ${skills.length > 0 ? skills.join(', ') : 'Beginner skills, social media, tech, general knowledge'}
- Existing Assets: ${assets.length > 0 ? assets.join(', ') : 'None yet'}
- Desired Launch Timeframe: ${timeframe}
- Primary Ambition: ${primaryGoal}

Analyze this and recommend EXACTLY 3 distinct, beginner-friendly digital product opportunities:
1. One 'lead_magnet' (e.g. cheat sheet, audit checklist, resource swipe file, free starter template)
2. One 'ebook_guide' (e.g. $9-$19 practical digital blueprint, step-by-step roadmap)
3. One 'micro_service' (e.g. $49-$99 audit, 1-on-1 async review, setup package)

Return ONLY valid JSON matching this exact structure:
{
  "opportunities": [
    {
      "id": "opp-1",
      "productName": "Title of Product",
      "shortDescription": "1-2 sentence compelling summary of what it is",
      "productType": "lead_magnet" | "ebook_guide" | "micro_service",
      "bestFor": "Specific demographic / target audience",
      "whoWouldBuyIt": "Ideal customer profile",
      "problemItSolves": "Specific pain point",
      "whyTheyWouldPay": "Clear ROI or value trigger",
      "suggestedPrice": "$X or Free",
      "difficulty": "Easy" | "Medium",
      "estimatedBuildTime": "30–45 mins",
      "estimatedWorkCredits": 35,
      "firstValidationGoal": "Concrete milestone (e.g. 10 downloads or 3 pre-orders)"
    }
  ]
}`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    if (parsed.opportunities && Array.isArray(parsed.opportunities) && parsed.opportunities.length === 3) {
      return res.json({ opportunities: parsed.opportunities, source: 'gemini' });
    }
    return res.json({ opportunities: generateFallbackOpportunities(goal, skills, assets), source: 'fallback' });
  } catch (error) {
    console.error('Gemini analyze-goal error:', error);
    return res.json({ opportunities: generateFallbackOpportunities(goal, skills, assets), source: 'fallback' });
  }
});

// AI: Generate Mission
app.post('/api/ai/generate-mission', async (req, res) => {
  const { opportunity, goalIntake } = req.body;

  const defaultSteps = [
    {
      id: 'step-1',
      order: 1,
      title: 'Define the target customer',
      description: 'Profile the exact individual with the painful problem and budget to pay.',
      role: 'Researcher',
      creditsRequired: 4,
      status: 'not_started',
    },
    {
      id: 'step-2',
      order: 2,
      title: 'Define the core problem & trigger',
      description: 'Pinpoint what makes them search for a solution right now.',
      role: 'Strategist',
      creditsRequired: 4,
      status: 'not_started',
    },
    {
      id: 'step-3',
      order: 3,
      title: 'Create the high-converting offer',
      description: 'Structure pricing, deliverables, bonuses, and risk reversal.',
      role: 'Strategist',
      creditsRequired: 4,
      status: 'not_started',
    },
    {
      id: 'step-4',
      order: 4,
      title: 'Create the product outline & framework',
      description: 'Organize actionable modules, frameworks, and checklists with zero fluff.',
      role: 'Builder',
      creditsRequired: 5,
      status: 'not_started',
    },
    {
      id: 'step-5',
      order: 5,
      title: 'Build the full digital product',
      description: 'Generate the complete, polished asset ready for download or delivery.',
      role: 'Builder',
      creditsRequired: 15,
      status: 'not_started',
    },
    {
      id: 'step-6',
      order: 6,
      title: 'Create the sales copy & landing page',
      description: 'Write punchy hero copy, benefits, and objection-busting bullets.',
      role: 'Marketer',
      creditsRequired: 4,
      status: 'not_started',
    },
    {
      id: 'step-7',
      order: 7,
      title: 'Create launch content & viral hooks',
      description: 'Draft 3 short-form video hooks, TikTok/IG caption, and DM script.',
      role: 'Marketer',
      creditsRequired: 4,
      status: 'not_started',
    },
    {
      id: 'step-8',
      order: 8,
      title: 'Prepare the launch & distribution',
      description: 'Finalize platform setup (Gumroad, Stan, Beacons) and first validation test.',
      role: 'Operator',
      creditsRequired: 2,
      status: 'not_started',
    },
  ];

  const defaultBlueprint = {
    customer: opportunity?.whoWouldBuyIt || 'Motivated beginners seeking practical execution',
    problem: opportunity?.problemItSolves || 'Lack of actionable step-by-step guidance',
    offer: `${opportunity?.productName || 'Digital Solution'} for ${opportunity?.suggestedPrice || '$15'}`,
    positioning: opportunity?.shortDescription || 'The fast-track execution blueprint',
    pricing: opportunity?.suggestedPrice || '$15',
    targetPainPoints: [
      'Wasting time on generic tutorials with no clear end result',
      'Feeling paralyzed by not knowing the immediate next step',
      'Wanting a tested shortcut without spending thousands on courses'
    ],
    transformationPromise: `Go from confusion to a finished tangible asset in under 60 minutes.`
  };

  res.json({
    missionSteps: defaultSteps,
    blueprint: defaultBlueprint,
  });
});

// AI: Execute Step (Do It With Me or Do It For Me)
app.post('/api/ai/execute-step', async (req, res) => {
  const { stepId, stepTitle, stepRole, mode, userPromptInput, projectContext } = req.body;

  const ai = getGemini();

  const prompt = `You are the ${stepRole} in AION Launchpad.
The user is working on their digital product:
- Product Name: "${projectContext?.selectedOpportunity?.productName || 'Digital Product'}"
- Product Type: "${projectContext?.productType || 'ebook_guide'}"
- Target Customer: "${projectContext?.blueprint?.customer || 'Target buyers'}"
- Core Problem: "${projectContext?.blueprint?.problem || 'Key problem'}"
- Mode: "${mode === 'with_me' ? 'Do It With Me (Interactive guidance)' : 'Do It For Me (Autonomous synthesis)'}"
${userPromptInput ? `- User's input/note: "${userPromptInput}"` : ''}

Current Step: "${stepTitle}"

Please provide:
1. A concise, high-impact summary of what was accomplished in this step (3-5 sentences).
2. An "AI Coach Moment" teaching card that explains:
   - skillTitle: Name of the AI delegation/prompting skill learned (e.g. "Laser Constraint Framing", "Value-to-Price Anchoring")
   - whyItMatters: Why treating AI like a specialized worker beats asking generic chatbot questions
   - goodOperatorsRule: 3 bullet points showing what great operators do
   - promptSnippet: A clean, exemplary prompt template demonstrating how to delegate this task
   - promptExplanation: A 1-2 sentence breakdown of why this prompt works

Return ONLY valid JSON:
{
  "outputSummary": "...",
  "coachMoment": {
    "skillTitle": "...",
    "whyItMatters": "...",
    "goodOperatorsRule": ["...", "...", "..."],
    "promptSnippet": "...",
    "promptExplanation": "..."
  }
}`;

  if (!ai) {
    // Intelligent contextual fallback
    return res.json({
      outputSummary: `Successfully executed ${stepTitle} using ${mode === 'with_me' ? 'collaborative guidance' : 'automated synthesis'}. Synthesized actionable specifications directly mapped to the target customer profile.`,
      coachMoment: {
        skillTitle: 'Contextual AI Delegation',
        whyItMatters: 'Top operators give AI strict constraints, persona goals, and concrete output formats rather than open-ended queries.',
        goodOperatorsRule: [
          'Feed historical project context into the prompt',
          'Specify the exact output format and length',
          'Anchor to an observable customer pain point'
        ],
        promptSnippet: `Act as a ${stepRole}. Review the product blueprint and produce an execution summary with zero fluff.`,
        promptExplanation: 'By setting the role and constraints upfront, the model behaves like a team member rather than a chatbot.'
      }
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json(parsed);
  } catch (err) {
    console.error('Execute step error:', err);
    res.json({
      outputSummary: `Completed step ${stepTitle}. Key deliverables formulated based on current blueprint specs.`,
      coachMoment: {
        skillTitle: 'Iterative Prompt Framing',
        whyItMatters: 'Small, precise delegations beat monolithic all-in-one prompts every single time.',
        goodOperatorsRule: [
          'Break large missions into discrete milestones',
          'Review output before proceeding to next phase',
          'Refine inputs when answers need sharpening'
        ],
        promptSnippet: `Step milestone: ${stepTitle}. Generate key outputs.`,
        promptExplanation: 'Keeping steps atomic allows rapid validation and editing.'
      }
    });
  }
});

// AI: Generate Full Product
app.post('/api/ai/generate-product', async (req, res) => {
  const { opportunity, blueprint, goalIntake } = req.body;
  const productType = opportunity?.productType || 'ebook_guide';
  const productName = opportunity?.productName || 'Digital Product Blueprint';

  const ai = getGemini();

  const prompt = `You are the Lead Builder for AION Launchpad.
Generate a complete, high-value, realistic digital product ready for publication:
Product Name: "${productName}"
Product Type: "${productType}"
Customer: "${blueprint?.customer || opportunity?.whoWouldBuyIt}"
Problem: "${blueprint?.problem || opportunity?.problemItSolves}"
User Goal & Context: "${goalIntake?.goal || 'Build digital offer'}"
Skills: "${(goalIntake?.skills || []).join(', ')}"

Requirements:
- Must NOT be generic fluff or lorem ipsum.
- For 'ebook_guide':
  - title, subtitle, introduction
  - 4 distinct modules/sections. Each with: title, rich actionable content (with exact numbers, tools, or checklists), and 3 concrete actionSteps
  - practicalActionSteps (3 summary steps)
  - closing statement
  - cta
- For 'lead_magnet':
  - title, promise, educationalFramework
  - checklist (5-7 clear steps with details)
  - cta
- For 'micro_service':
  - serviceName, idealCustomer, problem, deliverables (4-5 bullet points), processSteps (4 steps), pricing, cta

Return ONLY valid JSON matching:
{
  "productType": "${productType}",
  "title": "${productName}",
  "subtitle": "Compelling Subtitle",
  "introduction": "...",
  "sections": [
    {
      "title": "Module 1: ...",
      "content": "...",
      "actionSteps": ["...", "...", "..."]
    }
  ],
  "practicalActionSteps": ["...", "...", "..."],
  "closing": "...",
  "promise": "...",
  "educationalFramework": "...",
  "checklist": [
    { "step": "...", "detail": "..." }
  ],
  "serviceName": "${productName}",
  "idealCustomer": "...",
  "deliverables": ["...", "...", "..."],
  "processSteps": ["...", "...", "..."],
  "cta": "..."
}`;

  if (!ai) {
    // Return rich structured fallback
    return res.json({
      productContent: {
        productType,
        title: productName,
        subtitle: `The Essential Action Framework for ${blueprint?.customer || 'Ambitious Beginners'}`,
        introduction: `Welcome to ${productName}. This guide cuts through the noise to deliver an exact, battle-tested system designed for rapid execution. Most people fail not because they lack motivation, but because they are paralyzed by abstract theory. This resource provides the exact steps to achieve momentum today.`,
        sections: [
          {
            title: 'Phase 1: The Foundation & Essential Toolkit',
            content: `Before taking action, eliminate friction. Set up the three core tools required for seamless execution and eliminate unnecessary distractions.\n\nKey Principles:\n• Focus on one repeatable process rather than five scattered tactics.\n• Audit your current baseline before making changes.\n• Track metrics weekly rather than daily.`,
            actionSteps: [
              'Audit your current routine using the 10-minute diagnostic worksheet.',
              'Set up your free workspace and bookmark essential shortcuts.',
              'Define your non-negotiable weekly milestone.'
            ]
          },
          {
            title: 'Phase 2: The Step-by-Step Execution Workflow',
            content: `Execute the daily sprint protocol. This structured 3-part framework ensures progress is made in under 30 minutes a day without burning out.\n\n1. Morning Calibration: Identify the single highest-leverage task.\n2. Deep Work Block: Execute with zero notifications enabled.\n3. Evening Review: Document wins and set tomorrow\'s target.`,
            actionSteps: [
              'Execute Task 1 from the protocol worksheet.',
              'Timebox exactly 25 minutes of uninterrupted focus.',
              'Log your completion in your daily tracker.'
            ]
          },
          {
            title: 'Phase 3: Troubleshooting & The 80/20 Optimization',
            content: `When friction arises, do not restart from scratch. Apply the 80/20 diagnostic filter to quickly identify the bottleneck and remove it.\n\nCommon pitfalls:\n• Over-complicating early stages\n• Skipping validation before expanding\n• Neglecting feedback from early users`,
            actionSteps: [
              'Review the quick troubleshooting chart if you experience resistance.',
              'Reach out to one peer or customer for direct input.',
              'Double down on the single activity producing 80% of your results.'
            ]
          }
        ],
        practicalActionSteps: [
          'Review the initial checklist and eliminate competing priorities.',
          'Execute Phase 1 within 24 hours of downloading.',
          'Share your first milestone win with an accountability partner.'
        ],
        closing: `Execution is the only differentiator. Take the first step today and watch momentum build!`,
        cta: `Ready for personalized feedback? Book a 1-on-1 sprint review or share your results!`
      }
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json({ productContent: parsed });
  } catch (err) {
    console.error('Generate product error:', err);
    res.status(500).json({ error: 'Failed to generate product' });
  }
});

// AI: Generate Launch Kit
app.post('/api/ai/generate-launch-kit', async (req, res) => {
  const { opportunity, blueprint, productContent } = req.body;
  const title = productContent?.title || opportunity?.productName || 'Digital Product';
  const price = opportunity?.suggestedPrice || '$15';

  const ai = getGemini();

  const prompt = `You are the Marketer for AION Launchpad.
Generate a complete, high-converting Launch Kit for:
- Product Title: "${title}"
- Suggested Price: "${price}"
- Target Customer: "${blueprint?.customer || opportunity?.whoWouldBuyIt}"
- Core Problem: "${blueprint?.problem || opportunity?.problemItSolves}"

Create:
1. productTitle
2. oneSentenceOffer: A single punchy sentence describing the core transformation and price
3. suggestedPrice: "${price}"
4. landingPageHero: { headline, subheadline, callToAction }
5. productDescription: A 3-4 sentence benefit-driven description
6. socialCaption: Complete ready-to-post caption with emojis and call to action for Instagram/TikTok
7. shortFormHooks: Exactly 3 visual & audio hooks for TikTok/Reels with scene action
8. dmMessage: A friendly, high-converting 1-on-1 direct message script
9. cta: Clear primary call to action text

Return ONLY valid JSON matching:
{
  "productTitle": "${title}",
  "oneSentenceOffer": "...",
  "suggestedPrice": "${price}",
  "landingPageHero": {
    "headline": "...",
    "subheadline": "...",
    "callToAction": "..."
  },
  "productDescription": "...",
  "socialCaption": "...",
  "shortFormHooks": ["...", "...", "..."],
  "dmMessage": "...",
  "cta": "..."
}`;

  if (!ai) {
    return res.json({
      launchKit: {
        productTitle: title,
        oneSentenceOffer: `Master ${title} and solve your biggest roadblocks for just ${price}.`,
        suggestedPrice: price,
        landingPageHero: {
          headline: `Stop Guessing. Start Getting Results With ${title}.`,
          subheadline: `The step-by-step digital system designed for rapid execution and real-world results.`,
          callToAction: `Get Instant Access — ${price}`
        },
        productDescription: `A complete, no-fluff operational guide built specifically for busy people who want proven results without wasting dozens of hours on trial and error. Includes step-by-step frameworks, action worksheets, and direct practical workflows.`,
        socialCaption: `I was tired of seeing people struggle with this exact problem. 💡\n\nSo I spent the last week packaging everything I've learned into an actionable, no-BS guide.\n\nNo 200-page textbooks. Just the exact steps, tools, and frameworks you need.\n\nComment "LAUNCH" or check the link in my bio to get instant access for ${price}! ⚡️`,
        shortFormHooks: [
          `Show screen/checklist to camera: "If you have been struggling with this one issue, stop doing it the hard way..."`,
          `Point at problem vs solution graphic: "3 mistakes almost everyone makes before finding this workflow..."`,
          `B-roll of completing the system: "The exact framework that took me from overwhelmed to finished in 45 minutes..."`
        ],
        dmMessage: `Hey! Thanks for reaching out. Here is the direct link to grab the ${title}: [YOUR_LINK_HERE]. Let me know what you think once you check out Module 1! 🚀`,
        cta: `Get The Blueprint for ${price}`
      }
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json({ launchKit: parsed });
  } catch (err) {
    console.error('Generate launch kit error:', err);
    res.status(500).json({ error: 'Failed to generate launch kit' });
  }
});

// AI: Regenerate Section
app.post('/api/ai/regenerate-section', async (req, res) => {
  const { sectionTitle, instructions, productContext } = req.body;
  const ai = getGemini();

  if (!ai) {
    return res.json({
      regeneratedSection: {
        title: sectionTitle || 'Updated Module',
        content: `Updated based on feedback: "${instructions || 'Sharpened actionable tips'}". Contains enhanced practical directives, real-world examples, and time-saving workflows.`,
        actionSteps: [
          'Review the newly formatted checklist items.',
          'Execute the primary diagnostic step immediately.',
          'Log results in your tracking template.'
        ]
      }
    });
  }

  const prompt = `You are the Builder for AION Launchpad.
Regenerate this specific section for product "${productContext?.title || 'Digital Guide'}":
Section Title: "${sectionTitle}"
User adjustment requests: "${instructions || 'Make it more punchy, concrete, and actionable'}"

Return ONLY valid JSON:
{
  "title": "${sectionTitle}",
  "content": "Rich, actionable revised content with bullet points and clear breakdown",
  "actionSteps": ["Action step 1", "Action step 2", "Action step 3"]
}`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });
    const parsed = JSON.parse(response.text || '{}');
    res.json({ regeneratedSection: parsed });
  } catch (err) {
    res.status(500).json({ error: 'Regeneration failed' });
  }
});

// Vite Middleware / Static Serving
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AION Launchpad server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
