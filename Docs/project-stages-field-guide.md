# Two Ways to Stage a Project — A Field Guide

_Personal reference · Last updated 2026-11-25_

> **Reading guide.** At ~4,900 words this is a reference document, not a read-through. Start with sections 0, 4, and 9; use section 7 when you want the "why."
>
> **Deliberately skipped:** team/org theory (RACI, Gantt charts, earned value, Conway's law) — it doesn't change staging for solo work.

> **The one-line rule:** match process weight to the cost of being wrong × the number of people it binds.

---

## Contents

0. The short version
1. The two models at a glance
2. Model A — Execution stages
3. Model B — Lifecycle stages
4. Which one should you do?
5. The hybrid
6. Worked example: IP Address Tracker
7. The theory behind the rules
8. Field notes
9. One-page checklist
10. Glossary
11. Decision record for this project
12. Further reading

---

## 0. The short version

There are two useful ways to break a project into stages, and they answer different questions:

- **Model A — Execution stages:** _"What is the next smallest thing I can build and see working?"_
- **Model B — Lifecycle stages:** _"What must be decided and written down before code, and who consumes each output?"_

The question that chooses between them:

> **"What does a wrong guess cost, and who does it bind?"**

Cheap to reverse, binds only you → **A**. Expensive to reverse, or binds other people/systems → **B**. Unsure → run **B's discovery gate** (15–30 minutes), then execute with **A**.

For the IP Address Tracker: **hybrid** — a short discovery gate, then A's build order.

---

## 1. The two models at a glance

|                               | **A — Execution stages**           | **B — Lifecycle stages**             |
| ----------------------------- | ---------------------------------- | ------------------------------------ |
| **Generator question**        | What can I make work next?         | What must be true before I build?    |
| **Unit of progress**          | A working increment                | A completed stage with an output     |
| **Optimizes for**             | Feedback speed, momentum           | Decision quality, coordination       |
| **Best when**                 | Solo, fixed spec, cheap rework     | Team, unclear spec, expensive rework |
| **Main risk**                 | Building on unexamined assumptions | Ceremony, late feedback              |
| **Proof of progress**         | Working software                   | Artifacts and passed gates           |
| **Project-management family** | Iterative / incremental delivery   | Predictive / stage-gate planning     |

They are not rivals. B is a **planning altitude**; A is an **execution order**. You can use B's questions and still build in A's order.

---

## 2. Model A — Execution stages

**Generator question:** _"What is the next smallest thing I can build and see working?"_

### The ladder

| #   | Stage (generic)  | IP tracker example                             | Exit check                                  |
| --- | ---------------- | ---------------------------------------------- | ------------------------------------------- |
| 1   | Setup            | Repo, host, API key, stack                     | A blank page deploys                        |
| 2   | Structure        | Semantic HTML: form, card, map container       | Content is readable without CSS             |
| 3   | Static styling   | Tokens, layout, responsive, hover/focus        | Matches design at 375px and 1440px          |
| 4   | Core integration | Leaflet map + marker                           | Map renders and recenters on demand         |
| 5   | Main behavior    | Search by IP/domain; load own IP               | All required user actions work end-to-end   |
| 6   | Hardening        | Errors, loading, missing fields, accessibility | Failure paths verified, not just happy path |
| 7   | Ship             | Deploy, README, submit                         | Public URL + docs                           |

### Stage template

```
Goal:      one sentence
Build:     the smallest change that reaches the goal
Verify:    how I will observe it working
Done when: a binary, visible check
```

### Rules that keep A honest

- **Every stage ends in something observable.** "I set up the architecture" is not observable; "the page deploys" is.
- **Order by dependency, then risk, then polish.** Dependencies first, the scariest integration early enough to learn from, visual polish last.
- **Pull a thin end-to-end slice forward** when integration is uncertain. A hardcoded result flowing through search → API shape → card → map teaches more than a perfect card wired to nothing.
- **"Done" is binary.** If you cannot test it in one sentence, the stage is too vague.
- **Stages are risk boundaries, not calendar chunks.** Two stages can fit in one session; one stage can span a week.
- **Plan in rolling waves.** Detail the next stage or two; keep the rest as a rough ladder. Replan at each boundary.

### Failure modes

- Building the whole UI before discovering the API lacks a field you need.
- Calling it "done" because it looks right, without testing errors or mobile.
- No out-of-scope list, so polish expands forever.

---

## 3. Model B — Lifecycle stages

**Generator question:** _"What must be decided and written down before code, and who consumes each output?"_

### The ladder

| #   | Stage                       | Input                        | Output                                                            | Exit gate                                               |
| --- | --------------------------- | ---------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------- |
| 1   | Idea & Discovery            | Brief, designs, API docs     | Feature checklist, data contract, out-of-scope list, failure list | You can state what goes in and out without opening code |
| 2   | Architecture & Data Specs   | Contract, sample responses   | Data flow, state shape, component boundaries, decision log        | Every boundary has a named shape                        |
| 3   | UI Layout & Static Build    | Designs, structure           | Responsive static UI                                              | Design match with no real data                          |
| 4   | Dynamic Integration         | Static UI, contract, library | Working interactive app                                           | End-to-end paths work                                   |
| 5   | Edge Cases, Polish & Deploy | Working app                  | Error/loading/accessibility handling, deployed site               | Acceptance checklist passes                             |

### Stage template

```
Input:     what already exists
Questions: what this stage must answer
Process:   the work
Output:    the artifact or working increment
Consumer:  who reads/uses the output
Gate:      binary exit condition
```

### Rules that keep B honest

- **Every output needs a consumer.** If nobody reads the schema doc — not even future-you — it is ceremony. Fold it into the code or the next stage.
- **Gates are binary and observable.** "Architecture is sound" is not a gate. "Every API field maps to a UI field" is.
- **Timebox discovery.** B is not waterfall; the point is the questions, not the paperwork. A 30-minute gate is valid.
- **Write only what will be read.** A one-page brief beats a ten-page spec nobody opens.
- **Record irreversible decisions.** Reversible choices can be made in code; irreversible ones (data shape, public contract, auth model) deserve a written reason.

### Failure modes

- Analysis paralysis: no working software for days on a one-page app.
- Documents that rot because they live away from the code.
- Designing a schema for data the project never stores.
- Gates that are subjective, so they never actually close.

---

## 4. Which one should you do?

### 4.1 The choosing question

> **"What does a wrong guess cost, and who does it bind?"**

This is the **two-way door / one-way door** test:

- **Two-way door:** you can undo it in minutes. Decide fast, in code, with A.
- **One-way door:** undoing it costs days, data, money, or other people's work. Slow down, write it down, with B.

### 4.2 The decision table

| Factor                | Lean **A**                     | Lean **B**                           |
| --------------------- | ------------------------------ | ------------------------------------ |
| People                | Solo                           | Team, stakeholders, reviewers        |
| Requirements          | Fixed and clear                | Unclear, negotiated, changing        |
| Cost of a wrong guess | Minutes to hours               | Days, data loss, public contract     |
| Lifespan              | Demo, challenge, throwaway     | Product, library, long-lived service |
| Coupling              | Few integrations               | Many systems, teams, or consumers    |
| Goal                  | Ship, learn by building        | Learn process, coordinate, de-risk   |
| Spec source           | Already written (README, docs) | Must be elicited and agreed          |

### 4.3 The problem-type test: Cynefin and Stacey

The decision table asks about _consequences_. These two frameworks ask about _uncertainty_.

**Cynefin** (Snowden & Boone) sorts problems into domains:

| Domain          | Cause and effect              | Response                                    | Staging implication                             |
| --------------- | ----------------------------- | ------------------------------------------- | ----------------------------------------------- |
| **Clear**       | Obvious                       | Sense → categorise → respond; best practice | A is enough; plan lightly                       |
| **Complicated** | Discoverable through analysis | Sense → analyse → respond; good practice    | B-lite: discovery and a short architecture pass |
| **Complex**     | Only visible in hindsight     | Probe → sense → respond; emergent practice  | A with spikes and short feedback loops          |
| **Chaotic**     | Unstable                      | Act → sense → respond                       | Stabilise first; neither ladder applies yet     |

**Stacey matrix** plots **certainty** against **agreement**:

- High certainty + high agreement → close to "simple"; a plan works.
- Low certainty or low agreement → close to "complex"; iterate and learn.
- Low both → chaotic; reduce turbulence before planning.

Use these as a lens, not a label. Most real projects sit in more than one domain: the API contract may be _complicated_, the UI may be _clear_, and the user behaviour may be _complex_. Stage each part accordingly.

### 4.4 The constraint test: the Iron Triangle

Every project trades off **scope, time, cost, and quality**. You cannot maximise all four. Fix the ones you cannot move and flex the rest.

- A fixed brief with a fixed deadline: quality or scope flexes.
- A fixed quality bar with a fixed scope: time or cost flexes.
- A learning project: scope flexes most easily.

The point is not the diagram; it is making the tradeoff explicit before it is made for you.

### 4.5 The mixed rule

You do not have to choose one model for the whole project. **Apply B only to the dimensions that score right.**

Example: a solo developer building against a public API. The team factor says A, but the public contract is a one-way door, so B's discovery gate earns its place — while the UI can still be built in A order.

### 4.6 Promote and demote

- **Promote a task to a stage** when its output is consumed by someone else, or the decision is expensive to reverse.
- **Demote a stage to a task** when its output has no consumer and the decision is reversible.

### 4.7 The 60-second algorithm

1. Is the spec fixed, the work solo, and rework cheap? → **A**.
2. Would a wrong guess cost days or bind other people? → **B** for that boundary.
3. Is the problem complex or the requirements unclear? → **A with spikes**, plus B's discovery.
4. Still unsure? → run a **30-minute discovery gate**, then use **A**.
5. Chose wrong? → promote or demote at the next boundary. Small stages make this cheap.

### 4.8 Default answer

- Solo, fixed spec, cheap rework → **A**, with a 15-minute discovery read.
- Team, unclear spec, expensive rework → **B**, timeboxed.
- Learning the process is the goal → **B**, deliberately, even on a small project.
- In doubt → **B's discovery gate, then A's ladder.**

---

## 5. The hybrid (the practical default)

Use **B's questions as gates**, and **A's order as execution**.

### The five discovery questions

1. **Scope:** What must it do? (List the features; name what is out.)
2. **Contract:** What data crosses each boundary — in, out, field names, types?
3. **Failure:** What can fail, and what does the user see?
4. **Decisions:** Which choices are expensive to reverse?
5. **Acceptance:** What binary checks prove it is done?

### The 15-minute gate for small projects

- Read the API docs; write the request/response field mapping.
- Copy the feature checklist from the brief.
- List three failure cases.
- List three things explicitly out of scope.
- Write three acceptance checks.

If you can answer those five, discovery is closed. Do not write a separate architecture document for a one-page app.

### Mapping B onto A

| B stage                      | Satisfied by A stages                        |
| ---------------------------- | -------------------------------------------- |
| 1. Discovery                 | Setup + the 15-minute gate                   |
| 2. Architecture & data specs | Folded into the contract mapping and stage 5 |
| 3. Static build              | Stages 2–3                                   |
| 4. Integration               | Stages 4–5                                   |
| 5. Hardening & deploy        | Stages 6–7                                   |

---

## 6. Worked example: IP Address Tracker

### Why hybrid

Fixed spec (README), solo, cheap rework → A. But one external contract → a short B-style discovery gate. Result: discovery collapsed from a stage into a 15-minute read.

### Discovery output

| Question      | Answer                                                                                                                  |
| ------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Which API?    | IPify **Type 2: Country + City** — `GET /api/v2/country,city`. Type 1 lacks city and coordinates; Type 3 is deprecated. |
| Fields?       | `ip`, `location.{country, region, city, lat, lng, postalCode, timezone}`, `isp`, `as`                                   |
| Initial load? | Omit `ipAddress` and `domain`; API returns the visitor's IP                                                             |
| Search?       | Send **one** of `ipAddress` or `domain`; `domain` wins if both                                                          |
| Browser-safe? | Yes — CORS `*` confirmed                                                                                                |
| Cost?         | 2 credits/request; 1,000 free = 500 lookups                                                                             |
| Errors?       | 400, 401, 403, 422, 429, 5xx                                                                                            |
| Activation?   | Up to 2 minutes after signup                                                                                            |

### Decisions

- Route input: IPv4 regex → `ipAddress`; contains `:` → `ipAddress` (IPv6); else `domain`.
- Display location as `city, region postalCode`; the API returns the region's full name ("New York"), not the design's abbreviation.
- Timezone as `UTC -05:00`.
- Inline error message; keep the last successful result.
- Disable submit while loading; no request on empty input.
- Leaflet + OSM, world view first, `flyTo(13)` on result.
- Hardcode the free API key; accept public exposure; never reuse it.
- Vanilla HTML/CSS/JS, no build step.

### Build order

1. Setup and key
2. Semantic HTML
3. Static responsive styling
4. Leaflet map and marker
5. API wiring: load own IP, then search
6. Errors, loading, missing fields, accessibility
7. Deploy and write the README

### What was skipped, and why

- A separate schema document: the API docs **are** the schema.
- A separate architecture document: one page of mapping is enough.
- A framework and build step: nothing in the requirements needs them.
- Email search, reverse IP, VPN detection, URL state: explicitly out of scope.

---

## 7. The theory behind the rules

You do not need all of project-management theory. These are the ideas that actually change how you stage work.

### 7.1 Predictive, iterative, incremental, adaptive

These words are often used loosely. The distinctions matter:

- **Predictive (plan-driven):** scope is fixed early, the plan is detailed, change is controlled. Waterfall is the extreme form.
- **Iterative:** repeat cycles to refine understanding and output.
- **Incremental:** deliver the product in slices, each adding usable value.
- **Adaptive (agile):** short cycles with explicit response to change.

Model A is **incremental and iterative**: each stage adds a working slice, and you revisit earlier decisions when feedback arrives. Model B is **predictive/stage-gate**: decisions and artifacts are front-loaded. The hybrid is **risk-based**: predict only where the cost of being wrong is high, iterate everywhere else.

"Waterfall vs Agile" is a false binary. Both stage work; they differ in _when_ decisions are fixed and _how often_ they are revisited.

### 7.2 Stage-Gate

Robert Cooper's Stage-Gate process divides work into **stages** separated by **gates**. Each gate is a go/kill decision based on deliverables from the previous stage.

Model B borrows the shape. The important part is not the paperwork; it is the **decision point**. A gate asks: "Do we know enough to proceed, and is the risk acceptable?"

At personal-project scale, a gate can be a five-minute self-check:

- Can I state the contract?
- Can I test the exit condition?
- Is the next step clear?

If yes, proceed. If no, the stage is not done.

### 7.3 Cynefin

Dave Snowden's Cynefin framework (2007) distinguishes **clear**, **complicated**, **complex**, and **chaotic** problems. The domains imply different decision modes:

- **Clear:** sense, categorise, respond. Use best practice.
- **Complicated:** sense, analyse, respond. Use expertise and good practice.
- **Complex:** probe, sense, respond. Use safe-to-fail experiments.
- **Chaotic:** act, sense, respond. Stabilise first.

For staging: a clear problem needs little process; a complicated one benefits from discovery and architecture; a complex one needs short loops and spikes, not a detailed plan; a chaotic one needs containment before either ladder.

### 7.4 Stacey matrix

Ralph Stacey's matrix plots **certainty** (how well cause and effect are understood) against **agreement** (how much stakeholders agree on goals and methods).

- High certainty + high agreement → plan and execute.
- Low certainty or low agreement → iterate, experiment, and renegotiate.
- Low both → reduce turbulence first.

It complements Cynefin: Cynefin describes the problem's causality; Stacey describes the social agreement around it. A technically clear project with disagreeing stakeholders still behaves like a complex one.

### 7.5 The Iron Triangle

Also called the project management triangle: **scope, time, cost, quality**. Fix three and flex the fourth, or accept that something will give.

The common shorthand "good, fast, cheap — pick two" is a simplification, but the underlying constraint is real. Make the tradeoff explicit at the start, and revisit it when scope changes.

### 7.6 Cost of change curve

Barry Boehm's _Software Engineering Economics_ (1981) popularised the idea that defects and changes become more expensive the later they are found.

The precise exponential curve is debated — continuous delivery and strong automated tests flatten it — but the direction is reliable:

- Requirements and contract errors are cheapest to fix before code.
- UI errors are relatively cheap to fix anytime.
- Data-model, public-contract, and migration errors become expensive once something depends on them.

**Implication:** spend process on **irreversible** decisions, not on everything. This is the economic justification for B's discovery gate and for A's "risk first" ordering.

### 7.7 Two-way doors (Type 1 / Type 2 decisions)

Jeff Bezos's distinction:

- **Type 1:** irreversible or nearly irreversible. Consequence: slow down, gather evidence, document.
- **Type 2:** reversible. Consequence: decide quickly, with less information, and correct course if wrong.

Most decisions are Type 2. Treating them as Type 1 creates bureaucracy; treating Type 1 as Type 2 creates rework.

Examples in a small web project:

- Type 2: button copy, layout spacing, colour, zoom level, error wording.
- Type 1: API contract, data schema, public URL structure, authentication model, anything that stores data.

### 7.8 Risk management

A risk is an uncertain event with a probability and an impact. The basic loop:

1. **Identify** — what could go wrong?
2. **Assess** — probability × impact (qualitative is fine).
3. **Respond** — avoid, mitigate, transfer, or accept.
4. **Monitor** — what signal tells you it is happening?

For a solo project, keep a **risk register** of three to five items:

| Risk                            | Probability | Impact | Response                                |
| ------------------------------- | ----------- | ------ | --------------------------------------- |
| API field missing or different  | Medium      | High   | Read docs, test one real response early |
| Key exposed / credits exhausted | Medium      | Medium | Free key, no reuse, accept for demo     |
| Mobile layout breaks            | Medium      | Low    | Test 320px early, not at the end        |

**Risk-first ordering** means tackling the highest-probability × highest-impact unknown early. A **spike** — a timeboxed experiment whose only goal is to learn — is the standard tool.

### 7.9 Rolling wave planning

Rather than detailing the whole project up front, plan in **waves**:

- Near term: detailed, concrete, ready to execute.
- Far term: rough, directional, deliberately unspecified.

Replan at each wave boundary. This is how Model A stays light without being reckless: the next stage is precise, the rest is a sketch.

### 7.10 Theory of Constraints

Eliyahu Goldratt's core idea: every system has at least one **bottleneck** that limits throughput. Optimising anything else does not improve the system.

For a solo project, the bottleneck is often:

- the riskiest integration,
- an unresolved decision,
- or your own decision latency.

**Implication:** order stages so the bottleneck is attacked first. A beautiful UI built before the API contract is understood is optimisation of a non-bottleneck.

### 7.11 Planning fallacy

Kahneman and Tversky showed that people systematically underestimate task duration and cost, even when they know similar projects overran.

Countermeasures:

- **Reference class forecasting:** use the actual outcomes of similar past projects, not your inside view.
- **Buffers:** add explicit contingency rather than pretending estimates are precise.
- **Small stages:** shorter feedback loops expose error sooner.
- **Timeboxes:** fix the time, let scope flex.

### 7.12 MoSCoW

A prioritisation scheme from DSDM:

- **Must have:** without it, the project fails.
- **Should have:** important, but not fatal if missing.
- **Could have:** nice to have.
- **Won't have (this time):** explicitly excluded.

The **Won't** list is the most valuable part. It is the scope guard that prevents "while I'm here" expansion.

### 7.13 Definition of Done

A shared, binary checklist that says when work is complete. A good DoD is:

- **Observable:** you can see or test it.
- **Binary:** pass/fail, not "mostly."
- **Relevant:** it describes the user-visible outcome, not just activity.

Without a DoD, "done" becomes a feeling, and stages never close cleanly.

### 7.14 PDCA

The Plan–Do–Check–Act cycle (Shewhart, popularised by Deming) is the loop behind iterative work:

- **Plan:** decide what to change.
- **Do:** make the smallest change.
- **Check:** observe the result against the gate.
- **Act:** standardise what worked or adjust.

Each stage in Model A is a small PDCA cycle. The gate is the **Check** step; skipping it turns the loop into "do, do, do."

### 7.15 Sunk cost

Past costs — time, money, effort — are irrelevant to the next decision. The only question is: from here, what is the best use of the next hour?

**Implication:** kill a dead-end approach when the evidence says so. Polishing a doomed implementation because you already spent time on it is the sunk-cost fallacy in action.

### 7.16 Walking skeleton and spikes

- **Walking skeleton** (Alistair Cockburn): the thinnest end-to-end implementation that actually works — one path through every layer. It proves the architecture and integration, not the features.
- **Spike** (Extreme Programming): a timeboxed investigation to answer a specific technical question. Its output is knowledge, not production code.

Use a **spike** when the unknown is "can this even work?" Use a **walking skeleton** when the unknown is "do these parts fit together?" Both reduce risk earlier than a layer-by-layer build.

### 7.17 Theory-to-practice summary

| Concept                  | Core claim                                        | Staging consequence                                  |
| ------------------------ | ------------------------------------------------- | ---------------------------------------------------- |
| Predictive vs adaptive   | Fix decisions early only when change is expensive | Match planning altitude to uncertainty               |
| Stage-Gate               | Separate work from go/kill decisions              | Give each stage a binary gate                        |
| Cynefin                  | Different problem types need different responses  | Clear → plan; complicated → analyse; complex → probe |
| Stacey                   | Certainty and agreement both matter               | Disagreement makes a "simple" project complex        |
| Iron Triangle            | Scope, time, cost, quality trade off              | Make the constraint explicit                         |
| Cost of change           | Late changes cost more                            | Front-load irreversible decisions                    |
| Two-way doors            | Reversible decisions should be fast               | Do not bureaucratise Type 2 choices                  |
| Risk management          | Probability × impact                              | Attack the biggest risk first                        |
| Rolling wave             | Detail near, outline far                          | Do not over-plan the whole ladder                    |
| Theory of Constraints    | One bottleneck limits throughput                  | Stage order should attack it                         |
| Planning fallacy         | Estimates are optimistic                          | Use reference classes, buffers, timeboxes            |
| MoSCoW                   | Explicit priorities and exclusions                | Keep a Won't list                                    |
| Definition of Done       | Binary completion criteria                        | Close stages cleanly                                 |
| PDCA                     | Iterate through check                             | The gate is the Check step                           |
| Sunk cost                | Past costs are irrelevant                         | Kill dead ends                                       |
| Walking skeleton / spike | Reduce integration and knowledge risk early       | Pull the thinnest end-to-end path forward            |

---

## 8. Field notes

### Stage vs task vs gate vs artifact

- **Task:** a unit of work. "Style the card."
- **Stage:** a group of tasks with one exit condition. "Static build is done when it matches the design."
- **Gate:** the binary check that closes a stage. "Search an IP and see the marker move."
- **Artifact:** a written output someone consumes. "The request/response field mapping."

### The consumer test

For every artifact, name the consumer and the moment they will read it. If the answer is "nobody, but it feels professional," delete it. This single test prevents most ceremony.

### The cost-of-change curve

Errors in requirements and contracts are cheapest to fix before code. UI errors are cheap to fix anytime. Data-model and public-contract errors become expensive the moment something depends on them. Spend process only where the curve is steep.

### Risk-first ordering

A's default order is layer-first: UI → integration → polish. When the integration is the biggest unknown, pull a **walking skeleton** forward: the thinnest end-to-end path (one search → one response → one card update → one marker move), then style around it. For the IP tracker, the API is documented, so UI-first is fine. For an undocumented API, spike it first.

### Ceremony debt

Every artifact and gate has a maintenance cost. A stale schema doc is worse than no schema doc because it lies. Keep artifacts next to the code, update them when the code changes, and delete them when they stop being true.

### Definition of Done

A good done condition has three properties: **observable** (you can see it), **binary** (pass/fail, not "mostly"), and **user-facing** where possible ("searching a domain shows the resolved IP"). "Code is clean" is not a done condition; it is a habit.

### WIP limits and decision latency

For personal work, the constraint is often attention, not time. Limit work in progress to one stage. Unfinished stages accumulate context-switching cost, and a pending decision blocks everything downstream. Decide reversible things quickly; schedule irreversible ones deliberately.

### Common failure modes

| Symptom                       | Likely cause                    | Fix                               |
| ----------------------------- | ------------------------------- | --------------------------------- |
| Rework touches many files     | Contract discovered late        | Read the API/data shape first     |
| "80% done" for days           | UI built, integration untouched | Spike the risky integration early |
| Endless polish                | No out-of-scope list            | Name what is out before building  |
| Docs nobody reads             | Artifact has no consumer        | Delete it or fold it into code    |
| Can't start                   | Discovery not timeboxed         | Set a 30-minute gate and decide   |
| Works locally, fails deployed | No early deploy                 | Deploy the blank page in stage 1  |
| Stage never closes            | Subjective gate                 | Rewrite the gate as a binary test |

### Signals you are over-processing

- No working software after two days on a small project.
- Gates that cannot be tested.
- Artifacts written for an audience that does not exist.
- Consensus sought on reversible decisions.
- A detailed plan for work more than two stages away.

### Signals you are under-processing

- You cannot state the data contract without opening the code.
- "Done" is a feeling.
- A wrong guess would require rewriting multiple layers.
- No list of what is out of scope.
- The riskiest integration has not been touched.

### Retrofitting

When scope grows, add a gate at the **next** boundary — do not retroactively document everything. The goal is to catch the next expensive mistake, not to produce a perfect history.

---

## 9. One-page checklist

**Choose the model**

- [ ] Score the decision table.
- [ ] Check the problem type (Cynefin/Stacey).
- [ ] Name the binding constraint (Iron Triangle).
- [ ] If mostly left → A. Mostly right → B. Mixed → hybrid.
- [ ] In doubt → B's discovery gate, then A.

**If A**

- [ ] List 5–7 stages.
- [ ] Give each an observable exit check.
- [ ] Order by dependency, then risk, then polish.
- [ ] Pull a walking skeleton forward if integration is uncertain.
- [ ] Detail only the next one or two stages.

**If B**

- [ ] List stages with Input → Questions → Output → Consumer → Gate.
- [ ] Delete any output with no consumer.
- [ ] Make every gate binary.
- [ ] Timebox discovery.

**If hybrid**

- [ ] Answer the five discovery questions.
- [ ] Map the contract.
- [ ] List failure cases and out-of-scope items.
- [ ] Write three acceptance checks.
- [ ] Execute in A order.

**Close**

- [ ] Acceptance checks pass.
- [ ] Deployed.
- [ ] README reflects reality.

---

## 10. Glossary

| Term                            | Meaning                                                                         |
| ------------------------------- | ------------------------------------------------------------------------------- |
| **Adaptive lifecycle**          | A lifecycle that expects change and uses short feedback loops.                  |
| **Artifact**                    | A written output that someone consumes.                                         |
| **Cost of change**              | The increasing cost of modifying a system as it progresses.                     |
| **Cynefin**                     | A sense-making framework for clear, complicated, complex, and chaotic problems. |
| **Definition of Done**          | A binary checklist for when work is complete.                                   |
| **Gate**                        | A go/kill decision point between stages.                                        |
| **Incremental**                 | Delivering in usable slices.                                                    |
| **Iron Triangle**               | The tradeoff among scope, time, cost, and quality.                              |
| **Iterative**                   | Repeating cycles to refine understanding and output.                            |
| **MoSCoW**                      | Must/Should/Could/Won't prioritisation.                                         |
| **MVP**                         | The smallest product that delivers the core value and validates assumptions.    |
| **PDCA**                        | Plan–Do–Check–Act; the improvement loop.                                        |
| **Planning fallacy**            | The systematic tendency to underestimate time and cost.                         |
| **Predictive lifecycle**        | A plan-driven lifecycle with early fixed scope.                                 |
| **Reference class forecasting** | Estimating from the outcomes of similar past projects.                          |
| **Risk register**               | A short list of risks with probability, impact, and response.                   |
| **Rolling wave planning**       | Detailed near-term planning with outline far-term planning.                     |
| **Spike**                       | A timeboxed investigation to reduce uncertainty.                                |
| **Stage-Gate**                  | A process of stages separated by go/kill gates.                                 |
| **Stacey matrix**               | A certainty-versus-agreement map for choosing a response.                       |
| **Sunk cost**                   | Past costs that should not influence the next decision.                         |
| **Theory of Constraints**       | The idea that one bottleneck limits system throughput.                          |
| **Two-way door**                | A reversible decision; Type 1 is irreversible, Type 2 is reversible.            |
| **Walking skeleton**            | The thinnest end-to-end implementation that works.                              |
| **WBS**                         | Work Breakdown Structure; a hierarchical decomposition of work.                 |

---

## 11. Decision record for this project

- **Chosen:** hybrid — B's discovery gate, A's execution ladder.
- **Why:** fixed spec, solo builder, cheap rework; one external contract worth reading before code.
- **Revisit if:** a team joins, a backend/proxy is added, the API contract becomes unclear, or the project grows beyond a single page.

---

## 12. Further reading

- **Barry Boehm, _Software Engineering Economics_ (1981)** — the cost-of-change curve and risk-driven planning.
- **Robert G. Cooper, _Winning at New Products_** — Stage-Gate in practice.
- **Dave Snowden & Mary Boone, "A Leader's Framework for Decision Making," _Harvard Business Review_ (2007)** — Cynefin.
- **Ralph Stacey, _Strategic Management and Organisational Dynamics_** — the certainty/agreement matrix.
- **Jeff Bezos, 2015 Amazon shareholder letter** — Type 1 and Type 2 decisions.
- **Alistair Cockburn, _Crystal Clear_ (2004)** — walking skeletons and human-powered methodology.
- **Kent Beck, _Extreme Programming Explained_ (1999)** — spikes and iterative development.
- **Eliyahu Goldratt, _The Goal_ (1984)** — Theory of Constraints.
- **Daniel Kahneman, _Thinking, Fast and Slow_ (2011)** — the planning fallacy and inside/outside views.
- **Bent Flyvbjerg, "From Nobel Prize to Project Management" (2006)** — reference class forecasting.
- **PMI, _PMBOK Guide_ (7th ed.)** — predictive/adaptive lifecycles, WBS, rolling wave planning.
- **Ken Schwaber & Jeff Sutherland, _The Scrum Guide_ (2020)** — iterative/incremental delivery and Definition of Done.
- **Donald Reinertsen, _The Principles of Product Development Flow_ (2009)** — queues, WIP limits, and decision latency.

---

_End of guide._
