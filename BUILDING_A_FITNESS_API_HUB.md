# Building an Agentic AI Fitness Hub: MCP, Context Engineering, and the Future of Personal Health Tech

I'm somewhat of a fitness enthusiast and AI advocate. I've been in and out of the habit of tracking my workouts, logging my nutrition, and am genuinely excited about how AI will transform health and performance optimization.

But I'm not interested in chatbots that *tell* me about nutrition. I want AI agents that *take action* on my behalf.

This week, for the sake of New Year's resolutions, I built something different: an agentic AI system using MCP that lets me say, "Log my lunch to Fitbit: chicken breast 150g, brown rice 100g," and have Claude automatically:
1. Query USDA's database for accurate nutrition facts
2. Calculate macros for my exact portions
3. Push the data to my Fitbit account via API
4. Add a row to my Google Sheet for long-term tracking

No copy-paste. No manual entry. Just natural language to automated action.

This is the paradigm shift happening right now in AI—and most people haven't noticed yet.

## What Is MCP?

The **Model Context Protocol** is an open standard developed by Anthropic that allows AI models to connect to external tools, APIs, and data sources.

Think of it like this:
- **Without MCP:** Claude is isolated. It can only work with what's in its training data or what you paste into the chat.
- **With MCP:** Claude can access live data, call APIs, execute actions, and integrate with external systems—all automatically.

An MCP server exposes "tools" that Claude can invoke. Each tool is a function that:
1. Accepts parameters from Claude
2. Performs an action (query an API, write to a database, send an email)
3. Returns results to Claude

For my fitness hub, I built an MCP server with 24 tools that let Claude:
- Search USDA's nutrition database
- Calculate macros for specific portions
- Log workouts to Fitbit
- Create rows in Google Sheets
- Post activities to Strava

**All from natural language.** No code. No manual API calls. Just: "Log my lunch to Fitbit: chicken breast 150g."

This is the future of AI interaction. And it's available today.

## The New Paradigm: From Chatbots to Agents

For the last two years, we've been stuck in the "chatbot" era of AI. You ask ChatGPT a question, it gives you an answer, and then you manually execute whatever it suggested.

But **MCP changes everything.**

This protocol allows AI models like Claude to:
- **Access real-time data** through external tools and APIs
- **Take actions** on your behalf, not just provide information
- **Maintain context** across stateless interactions and disparate systems
- **Chain operations** automatically (query → calculate → execute)

This isn't a chatbot. It's an **agent**.

Instead of asking, "What are the macros for 100g of chicken?" and then manually logging it to MyFitnessPal, I can now say:

> "Log lunch to Fitbit and Google Sheets: grilled salmon 200g, quinoa 150g, broccoli 100g"

And Claude:
1. Searches USDA's database for each food
2. Retrieves precise nutrition data
3. Calculates totals for my portions
4. Logs to Fitbit's API with meal categorization
5. Appends to my Google Sheet for long-term tracking

**All from a single natural language request.**

This is agentic AI. And fitness tracking is just the beginning.

## Context Engineering: The Secret Sauce

The power of this system isn't just the MCP protocol—it's **context engineering**.

Traditional fitness apps force you into their ecosystem:
- MyFitnessPal has proprietary food data
- Fitbit has its own exercise database  
- Strava has activity-specific metrics

But what if instead of relying on closed databases, we could pull from **authoritative open sources** and push to **any platform**?

That's the architecture I built:

### The Three-Layer Stack:

**Layer 1: Verified Data Sources (Context)**
- **USDA FoodData Central** - 300,000+ foods with government-verified nutrition
- **ExerciseDB** - 1,300+ exercises with proper form and muscle targeting

**Layer 2: Agentic Processing (Claude + MCP)**
- Natural language understanding
- Tool orchestration
- Automatic calculations
- Error handling and fallbacks

**Layer 3: Action Execution (Write APIs)**
- Fitbit (comprehensive tracking)
- Nutritionix (nutrition focus)
- Google Sheets (data ownership)
- Strava (social sharing)
- TrainingPeaks (athletic training)

The key insight: **you don't need proprietary data if you have context engineering.**

By connecting Claude to USDA and ExerciseDB, I get more accurate nutrition data than most commercial apps. Then I push that data to platforms I already use, maintaining full ownership.

It's stateless. It's composable. It's exactly how AI systems should work.

## When APIs Get It Wrong

Here's what I discovered after attempting to integrate with eight major fitness platforms:

### MyFitnessPal: The Largest Database, Completely Inaccessible

MyFitnessPal has the world's largest food database and 200+ million users. It's the go-to app for nutrition tracking.

But their API? **Completely restricted.**

Unless you're a major corporate partner, you cannot write data to MyFitnessPal programmatically. The API documentation exists, but access requires business partnerships that individual developers will never get.

I spent 30 minutes searching for a developer portal before realizing the truth: the door is closed.

For free users like me—people who have tracked nutrition data for years—there's no way to integrate with our own accounts using modern developer tools.

### Lose It!: The Alternative That Requires Approval (That Never Comes)

"Fine," I thought. "I'll use Lose It! instead."

Lose It! *technically* has a public API. But accessing it requires:
1. Filling out a developer application
2. Waiting 1-2 weeks for approval
3. Hoping they say yes

The problem? Lose It! is extremely selective. They're primarily interested in business partnerships, not individual developers building personal tools.

The API exists in theory, but for practical purposes, it's unavailable.

### TrainingPeaks: Manual Approval, But at Least They Respond

TrainingPeaks is different. They require manual API approval, but they actually respond to individual developers.

I sent an email requesting access. Within the documentation, they're upfront: you need to email `api@trainingpeaks.com` and explain your use case.

I appreciate the transparency. Will they approve me? I don't know yet

## Building for Agents: What Actually Works

Here's the critical insight: **agentic AI systems need APIs that allow programmatic writes, not just reads.**

Most fitness platforms think about their APIs as ways for apps to *display* data to users. But agents need to *write* data—automatically, reliably, and without constant human approval.

The platforms that enable agentic workflows? They're the ones with straightforward, write-enabled APIs.

### Fitbit: The Gold Standard for Agentic Fitness

Fitbit's API is perfect for MCP integration:
- OAuth 2.0 (standard, predictable)
- Full write access to workouts, nutrition, weight, and activities
- No manual approval process
- Clear documentation

Within 10 minutes, I had Claude logging:
> "Log my workout to Fitbit: bench press 3 sets of 10 at 135 lbs"

And it just worked. No human intervention. No approval delays. This is what agent-friendly APIs look like.

### Nutritionix: Simple API Keys for Stateless Operations

After being blocked by MyFitnessPal, I discovered Nutritionix—and it's ideal for agentic systems:
- **API key authentication** (no OAuth complexity for stateless operations)
- **800,000+ foods**
- **5,000 free requests per day**
- Instant access

For an MCP server, this is perfect. Every request is stateless. No token management. No refresh flows. Just: query → log → done.

### Google Sheets: The Ultimate Agent Backup

The most reliable integration? Google Sheets.

Why? Because it's **infinitely flexible** for agentic workflows:
- Write any structured data
- No schema restrictions  
- Complete ownership
- Visual feedback (see your data immediately)

When Claude logs a workout to Google Sheets, I get:
- A permanent record
- Easy analysis with formulas and charts
- Export capability
- A backup independent of any fitness platform's API changes

It's not sexy, but for agents that need reliable write endpoints, it's perfect.

## A Completely Avoidable Problem

Here's the frustrating part: **none of this needed to be this hard.**

The data exists. The platforms exist. The user demand exists.

But instead of open ecosystems that let developers build useful tools, we have:
- APIs that exist in documentation but are inaccessible in practice
- Approval processes with no clear criteria or timelines
- Platforms that restrict API access to protect their business models

A few years ago, the tech industry championed open APIs and developer ecosystems. But as companies have grown, many have closed their doors—prioritizing control over innovation.

## Lessons for Building Agentic Systems with MCP

After building an MCP server with 24 tools across 8 platforms, here's what I learned about designing for agentic AI:

### 1. **Stateless > Stateful for MCP Servers**

The beauty of MCP is that every interaction can be completely stateless. My fitness hub has:
- **No database**
- **No session management**
- **No stored credentials** (read from environment variables)

Every tool invocation:
1. Receives parameters from Claude
2. Queries external APIs
3. Returns results
4. Completes

This makes the system incredibly resilient. If the server crashes, nothing is lost. If I restart Claude, it just works.

**Design principle:** If you're building an MCP server, embrace statelessness. Don't try to maintain state—let the LLM handle context.

### 2. **Context Engineering > Proprietary Data**

Instead of building my own food database or exercise library, I connected to authoritative sources:
- **USDA FoodData Central** for nutrition (government-verified)
- **ExerciseDB** for exercises (community-maintained)

This gives Claude *context* without requiring me to maintain data.

**Design principle:** Find high-quality public APIs and let the LLM orchestrate them. Context engineering beats data ownership.

### 3. **Write APIs Are Essential for Agents**

The difference between a chatbot and an agent is simple: **can it take action?**

Read-only APIs are useless for agentic systems. I need APIs that let Claude:
- Log food to Fitbit
- Create rows in Google Sheets
- Post activities to Strava

**Design principle:** When evaluating platforms for MCP integration, ask: "Can an agent write data here?" If not, it's just a fancy search tool.

### 4. **Natural Language Tool Names Matter**

MCP tools are discovered by Claude based on their names and descriptions. I learned to be explicit:

❌ Bad: `log_food()` (to which platform?)  
✅ Good: `log_food_to_fitbit()`, `log_food_to_nutritionix()`

❌ Bad: `search()` (for what?)  
✅ Good: `search_exercises()`, `search_foods()`

**Design principle:** Name your tools as if you're talking to the LLM. Be specific. Be unambiguous. Be deterministic.

### 5. **Multi-Platform = Resilience**

Because my MCP server supports multiple destinations, I can say:

> "Log my workout to Fitbit and Google Sheets: squats 5x5 at 225 lbs"

And Claude logs to *both* automatically. This gives me:
- Real-time tracking in Fitbit's app
- Long-term storage in Google Sheets
- Redundancy if one platform's API changes

**Design principle:** Design MCP tools to be composable. Let the LLM decide which platforms to use based on the user's request.

### 6. **OAuth Complexity Kills Stateless Design**

OAuth 2.0 is designed for web apps with session management. But MCP servers are stateless.

My solution:
- Get OAuth tokens *once* (manually)
- Store them as environment variables
- Let MCP tools read them on each invocation

This works, but it's not elegant. API key authentication (like Nutritionix) is far better for stateless systems.

**Design principle:** If you're building an API that you want agents to use, consider offering API key authentication alongside OAuth.

## What This Means for the Agentic AI Future

We're at an inflection point. MCP and protocols like it are enabling a new class of AI systems that don't just answer questions—they **take action** on your behalf.

But here's the constraint: **agents are only as useful as the APIs they can access.**

Right now, I can say to Claude:
> "Search for chicken breast, calculate nutrition for 150g, and log it to Fitbit"

And it works perfectly. But I *cannot* say:
> "Log this to MyFitnessPal"

Because their API is closed.

### The Platform Divide

In the next 2-3 years, we'll see a clear split between platforms:

**Agent-Friendly Platforms:**
- Offer programmatic write access
- Support standard authentication (OAuth or API keys)
- Have clear, stable API contracts
- *Example: Fitbit, Nutritionix, Google Sheets*

**Agent-Hostile Platforms:**
- Restrict API access to partners
- Offer read-only APIs (useless for agents)
- Require complex approval processes
- *Example: MyFitnessPal, Lose It!, Peloton*

**The agent-friendly platforms will win.** Not because they're more generous, but because agentic AI will drive the next wave of adoption.

When users can say, "Log my workout to [platform]," and it just works, they'll gravitate toward platforms that support that workflow.

MyFitnessPal's closed API doesn't protect their moat—it makes them invisible to the next generation of AI-powered workflows.

The winning strategy isn't building proprietary data. It's **connecting authoritative sources to agent-friendly write APIs.**

## The Agent-Friendly Platform Scorecard

After building MCP integrations with eight fitness platforms, here's my ranking based on how well they support agentic workflows:

| Platform | Access Difficulty | API Quality | Would Recommend? |
|----------|-------------------|-------------|------------------|
| **Nutritionix** | ⭐ Instant | ⭐⭐⭐⭐⭐ Excellent | ✅ **Yes** |
| **Fitbit** | ⭐⭐ Easy OAuth | ⭐⭐⭐⭐⭐ Excellent | ✅ **Yes** |
| **Google Sheets** | ⭐⭐ Standard OAuth | ⭐⭐⭐⭐⭐ Perfect | ✅ **Yes** |
| **Strava** | ⭐⭐ Easy OAuth | ⭐⭐⭐⭐ Good | ✅ Yes |
| **TrainingPeaks** | ⭐⭐⭐ Manual approval | ⭐⭐⭐⭐ Good (pending) | ⏳ TBD |
| **Lose It!** | ⭐⭐⭐⭐ Hard approval | ⭐⭐⭐ Unknown | ⚠️ Unlikely |
| **Cronometer** | ⭐⭐⭐⭐ Requires paid plan | ⭐⭐⭐ Decent | ⚠️ Only if subscriber |
| **MyFitnessPal** | ⭐⭐⭐⭐⭐ Impossible | N/A | ❌ **No** |

## Designing for an Agentic Future

This experience taught me something important: **if you're building for AI agents, ownership and access matter more than features.**

Here's what I recommend:

### 1. **Prioritize platforms with write-enabled APIs**

For agentic workflows, read-only APIs are worthless. Ask:
- Can Claude log data here automatically?
- Is approval instant or manual?
- Are there rate limits that would block agent usage?

If a platform can't support agent writes, it won't be relevant in 2-3 years.

### 2. **Embrace stateless architecture**

MCP servers work best when they're stateless:
- No database to maintain
- No session state
- Just tools that receive input, query APIs, and return output

This makes them incredibly resilient and easy to develop.

### 3. **Context engineer, don't data engineer**

Instead of building proprietary databases, connect authoritative sources:
- USDA for nutrition (300k+ foods, government-verified)
- ExerciseDB for workouts (1,300+ exercises)
- Let Claude orchestrate the queries

You get better data without maintenance burden.

### 4. **Design for multi-platform from day one**

Agents should be platform-agnostic. My fitness hub can log to:
- Fitbit (comprehensive tracking)
- Nutritionix (nutrition focus)
- Google Sheets (data ownership)
- Strava (social sharing)

This gives users choice and protects against API changes.

### 5. **Support open ecosystems**

When choosing between two similar platforms, pick the one with agent-friendly APIs. Vote with your integrations and your usage.

Nutritionix exists because MyFitnessPal closed their API. That market signal matters—and it will matter more as agents proliferate.

## What I Built

Despite the challenges, I now have a fully functional fitness tracking hub that:
- ✅ Queries USDA's 300,000+ food database
- ✅ Searches ExerciseDB's exercise library
- ✅ Logs to Fitbit (workouts, nutrition, weight)
- ✅ Logs to Nutritionix (detailed nutrition)
- ✅ Logs to Google Sheets (full data ownership)
- ✅ Logs to Strava (social sharing)
- ⏳ Logs to TrainingPeaks (pending approval)
- ✅ Stays completely stateless (no database, just APIs)

**Total integrations: 8 platforms**  
**Total MCP tools: 24**  
**Total lines of code: ~3,000**

It works beautifully. But it took far longer than it should have.

## The Bottom Line: Agents Need Open APIs

We're entering the era of agentic AI. Systems that don't just answer questions, but **take action**.

MCP and protocols like it are making this possible. But agents are only as capable as the APIs they can access.

**Platforms have a choice:**

1. **Embrace agent-friendly APIs** (OAuth or API keys, write access, clear docs)
2. **Get bypassed** by developers who build integrations with platforms that do

Fitbit and Nutritionix prove it's possible to offer open APIs while maintaining successful businesses. MyFitnessPal shows what happens when you close the door—developers build alternatives.

### The Next Wave

In 2-3 years, users will expect to say:
> "Log my dinner: salmon, quinoa, broccoli"

And have their AI agent:
1. Query authoritative nutrition data
2. Calculate precise macros
3. Log to their preferred platform
4. Update their tracking sheet
5. Adjust their meal plan accordingly

**This isn't science fiction. I built this this week.**

The platforms that support these workflows will win. The ones that don't will become irrelevant as agents route around them.

### For Developers Building with MCP

If you're exploring MCP and agentic AI:
- **Start with stateless architecture** (no database needed)
- **Focus on context engineering** (connect great APIs, don't build proprietary data)
- **Design tools for composability** (let Claude orchestrate multiple platforms)
- **Name tools clearly** (be explicit about what each tool does)

The fitness domain is just one use case. The same principles apply to:
- Task management (connect Todoist, Asana, Linear)
- Calendar scheduling (connect Google Calendar, Cal.com)
- Note-taking (connect Notion, Obsidian, Apple Notes)
- Finance (connect banks, investment platforms, spreadsheets)

Any domain where you want AI to **do things** instead of just **suggest things** is ripe for MCP.

### For Platform Builders

If you're building a platform and want agents to integrate with you:
- **Offer write-enabled APIs**, not just read
- **Make approval instant**, not manual
- **Support API keys** for stateless operations (in addition to OAuth)
- **Document clearly** what agents can and cannot do

The platforms that get this right will capture the next wave of AI-powered adoption.

---

**The agentic AI future is here. The question is: which platforms will enable it, and which will be left behind?**

*The complete source code for this MCP-powered fitness hub is available at: [github.com/derickwowens/fitness-hub](https://github.com/derickwowens/fitness-hub)*

**Building with MCP? I'd love to hear about your use cases. Reach out—I learned these lessons the hard way so you don't have to.**
