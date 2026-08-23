# AWS SA Agent: Single Client Call → Draw.io Architecture

This note is the **engagement-shaped** view of the agent.

The companion file `aws-sa-genai-agent-playbook.md` is the platform plan (Bedrock, RAG, phases). This file answers: *what does a senior SA actually do on one call against a semi-complex AWS estate, and how does the agent copy that — especially draw.io output?*

---

## 1. Understanding of the problem (restated)

You are not asking for a general AWS chatbot.

You are asking for an agent that can sit in the seat of a **senior Solutions Architect on a short engagement**:

- You get **one discovery call** with the client (sometimes plus a few artifacts they already have).
- The landscape is **semi-to-complex**, and it is **already on AWS** or already in an AWS-shaped conversation (accounts, partners, Marketplace, some services live).
- The hard deliverable is **architecture you can open and edit in draw.io** — not a wall of prose, not a slide-only picture.
- You also need to know: **what to seek**, **what the agent actually does**, and **exactly how it hands work back**.

That changes the product:

| Naive reading | This reading |
|---|---|
| “Teach a model AWS.” | Encode a **one-call SA method**. |
| Greenfield “use Lambda + API Gateway.” | **As-is first**, then to-be, because the estate already exists. |
| Markdown recommendation. | **Draw.io as a first-class artifact**, plus a short narrative pack. |
| Many workshops. | **Maximum signal from one conversation** + honest open questions. |

A senior SA does **not** invent a clean target-state and pretend the current system is a blank page. They reconstruct the current ecosystem well enough to be useful, name what one call cannot know, and produce diagrams the client can argue with.

---

## 2. How a senior SA would actually run this

If I had to do this myself — one call, messy AWS already there — I would not start in draw.io. I would run a **fixed sequence**. The agent should run the same sequence.

### 2.1 Before the call (non-negotiable prep)

I would seek whatever exists **without** needing the client to be a great storyteller:

1. **Any diagram they already have** (even a whiteboard photo).
2. **Account / org clues** — one account vs Organizations, Regions, who pays the bill.
3. **What is live** — public URLs, apps, integration partners, “we use RDS and EKS.”
4. **Why this call exists** — cost spike, outage, new product, compliance, migration, GenAI, “our AWS partner asked for an architecture.”
5. **Constraints they will not bend** — data residency, downtime window, team skill (no K8s / only K8s), budget class.
6. If there is already an AWS engagement: **TAM / SA notes, Well-Architected, CAF, MAP, Marketplace, Control Tower, or a partner SOW**.

If none of that arrives, I still take the call, but I treat every box on the first diagram as **hypothesis**.

### 2.2 On the call (structured discovery, not a tour)

I would drive ~45–60 minutes like this. The agent’s “intake” is this script, not free chat.

| Block | I am trying to leave with |
|---|---|
| Business outcome | What “done” means in 90 days of *their* language |
| Users and channels | Who hits what (web, batch, partners, plants, mobile) |
| As-is topology | Accounts, VPCs, ingress, core compute, core data, identity |
| Critical flows | 2–3 paths: login, checkout, ingest, report — **follow the data** |
| Integrations | SaaS, on-prem, other clouds, vendor VPNs |
| Non-functionals | RPO/RTO, peak vs normal, latency, audit, residency |
| Pain and risk | Last outage, cost surprise, ticket pile, compliance gap |
| Operating model | Who owns IAM, network, app, data; IaC or click-ops |
| Decision already made | “We will not leave EKS.” “Must stay in eu-central-1.” |

I would **draw while they talk** (boxes and arrows only). I would **repeat the as-is back** in the last five minutes: “You have two accounts, traffic lands on an ALB, app on EKS, Postgres on RDS, identity is Cognito plus AD — is that wrong?”

That playback is the highest-value action in the whole engagement. The agent must do an equivalent **read-back**.

### 2.3 After the call (same day)

A senior SA produces a **pack**, not a novel:

1. **Assumption log** — what was said vs what I inferred.
2. **As-is draw.io** — current ecosystem, ugly and honest.
3. **To-be draw.io** — usually **one recommended** and **one fallback**, not five.
4. **Delta view** — what changes (new boxes, retired boxes, new trust boundaries).
5. **Wave plan** — because they already run in production: strangler / parallel / cutover, not “rebuild everything.”
6. **Open questions** — the second call they said they would not have. Always exist after one call.
7. **Risks** — especially blast radius of the recommended change.

I would not generate production Terraform from one call. I might sketch **interfaces** (what new VPC, what new IAM boundary) so engineering can start.

### 2.4 What I refuse to do after one call

- Precise monthly cost as a quote.
- “This is definitely how your prod account is wired” without evidence.
- A single pretty diagram that mixes as-is, to-be, and DR as if they were one system.
- A landing-zone redesign and an application redesign on the same slide with no sequence.

The agent must inherit these refusals.

---

## 3. What we need to seek (inputs)

Split inputs into **must have for a useful diagram** vs **nice if the AWS engagement already exists**.

### 3.1 Must-have from the single call (or pre-read)

| Input | Why draw.io fails without it |
|---|---|
| Purpose of the engagement | Otherwise the to-be is generic AWS |
| Primary user journeys (2–3) | Otherwise boxes have no arrows that matter |
| Where traffic enters AWS | ALB / API GW / CloudFront / Direct Connect / VPN / PrivateLink |
| Primary compute and data stores | The core of any as-is picture |
| Identity source | IAM Identity Center, AD, Cognito, “app users in a table” |
| Data sensitivity / residency | Trust boundaries and Region |
| What must not change | You cannot propose “move off Oracle” if that is political suicide |
| Environments | Prod vs non-prod; one VPC vs many |

### 3.2 Strongly seek if they already live on AWS

| Input | How we use it |
|---|---|
| Account map (org / OU / shared services) | Separate diagrams: org vs app |
| VPC / subnet / TGW / inspection | Network sheet in draw.io |
| Shared services (DNS, image registry, secrets, CI) | Avoid inventing a second platform |
| Observability stack | Operability notes, not just pretty compute |
| Backup / DR they believe they have | Challenge as-is vs real RPO |
| IaC repos or “we clicked it together” | Honesty on operability |
| Current pain (cost, IAM sprawl, NAT, noisy neighbors) | To-be must attack a real pain |

### 3.3 Seek if there is already an AWS / partner engagement

| Artifact | What it gives the agent |
|---|---|
| AWS WAFR / WAR report | Pillar findings to draw as “fix these first” |
| CAF / MAP / migration inventory | Wave boundaries |
| Control Tower / AFT / landing zone docs | Do not redesign org blindly |
| TAM / partner deck | Decisions already sold — do not contradict without cause |
| Existing draw.io / Lucid / Miro | **Import and annotate**, do not redraw from zero |
| Billing family / CUR sample | Cost-shaped to-be (drivers, not invoices) |
| Security Hub / GuardDuty posture (redacted) | Real trust-boundary gaps |

### 3.4 What we infer vs what we must mark as unknown

After one call, a senior SA **always** has unknowns. The agent should tag every box:

- `stated` — client said it
- `observed` — screenshot, URL, AWS read-tool, existing diagram
- `inferred` — SA judgment (must appear on the assumption log)
- `unknown` — draw as a dashed box or a question-mark group

**Rule:** inferred and unknown may appear on as-is, but they must look different (dashed stroke, `?` label). That is how you stay honest on a single call.

---

## 4. Understanding the agent (and the human) must have

Not “all of AWS.” Enough to **draw and challenge** a semi-complex estate.

### 4.1 Architecture literacy (mandatory)

- **C4-ish discipline** even if we use AWS icons: context → containers → AWS resources. Do not dump 80 services on one sheet.
- **Trust boundaries**: account, VPC, subnet, identity plane, data class.
- **As-is vs to-be vs migration** as **separate pages**, never one spaghetti canvas.
- **Well-Architected** as a review lens on an *existing* system (operational gaps, single-AZ RDS, no backups, IAM users as human identity).
- **Integration patterns**: async vs sync, anti-corruption layer, strangler, dual-write risks.
- **Typical AWS building blocks** for this class of estate: Organizations, IAM Identity Center, VPC, TGW or peering, ALB/NLB, CloudFront, ECS/EKS/Lambda, RDS/Aurora/DynamoDB, S3, SQS/SNS/EventBridge, PrivateLink, Secrets Manager, CloudWatch/OTel, KMS.

### 4.2 Draw.io literacy (this is a product skill)

The “someone who can build the arch on draw.io” is a **first-class capability**, not a screenshot export.

They / the agent must understand:

- Draw.io file as **editable XML** (`.drawio`), not only PNG.
- **Pages** (tabs): Context, As-is, Network, Security, To-be, Migration.
- **AWS icon set** (official diagrams.net AWS library) so the file is recognizable to client SAs.
- **Layers** (optional): users, network, data, security overlays.
- **Grouping**: account = dashed box, VPC = solid container, subnet = nested.
- **Edges**: named (HTTPS, gRPC, JDBC, private, event), not anonymous lines.
- **Legend**: stated / inferred / new / retire.
- Layout: left-to-right user → edge → app → data; or top-to-bottom account → VPC → tier.

### 4.3 Engagement literacy

- One call produces a **hypothesis architecture**, not a signed design.
- Existing AWS means **migration physics**: blast radius, dual-run, data gravity.
- Client language wins: use their system names on the diagram (`BillingAPI`), AWS names in parentheses (`ECS service`).

---

## 5. Tools required (from this angle)

### 5.1 Tools for the *human* SA (and thus for the agent)

| Tool | Role |
|---|---|
| **Intake form / call script** | Forces the 2.2 questions; agent asks missing ones |
| **Knowledge search** | Pattern lookup (e.g. “inspection VPC”, “EKS ingress”) with citations |
| **Architecture IR** | Internal graph: nodes, edges, trust boundaries, confidence — **source of truth** |
| **Draw.io emitter** | Compiles IR → `.drawio` XML (AWS shapes, pages, legend) |
| **Read-back generator** | 8–12 bullet “this is what I heard” |
| **Assumption + question list** | Always shipped with diagrams |
| **Existing-diagram ingest** | Photo / PDF / `.drawio` / Lucid → IR (best-effort) |

### 5.2 Tools only if the AWS engagement allows read access

Use after the call or in parallel, **read-only**, sandbox or client-approved:

| Tool | Fills |
|---|---|
| Account / Organizations list | As-is org page |
| VPC / subnet / TGW inventory | Network page |
| Config / Resource Explorer | “What is actually there” vs what they said |
| Cost Explorer (high level) | Which services dominate spend |
| WAFR export | Findings overlay |

If there is **no** account access — which is normal on a first call — the agent works from **stated + inferred** and must say so on the canvas.

### 5.3 What we do *not* need for this job

- Write APIs to the client account
- Full IaC generation
- Live pricing quotes
- Multi-agent theatre

The scarce skill is **IR → honest draw.io**, not more models.

---

## 6. Actual actions the agent performs

Think of the agent as a **pipeline with a senior SA loop**, not a chat.

```
inputs (call notes, decks, optional AWS read)
        │
        ▼
[1] Normalize intake     → structured brief
[2] Read-back            → “confirm or correct” (human or client)
[3] Build as-is IR       → nodes/edges + confidence tags
[4] Gap + pain mapping   → what the to-be must fix
[5] Propose to-be IR     → recommended + fallback
[6] Compile draw.io      → multi-page .drawio
[7] Compile narrative    → short markdown / PDF pack
[8] Stop or ask          → if a page would be fiction
```

### Action catalog (what it *does*)

1. **Extract** entities from the call: systems, actors, stores, networks, constraints.
2. **Classify** each entity: AWS service vs vendor vs unknown; stated vs inferred.
3. **Attach** trust boundaries (account, VPC, identity, data class).
4. **Trace** 2–3 critical flows as numbered edges (these become sequence-like arrows).
5. **Challenge** as-is against Well-Architected *lightly* (single points of failure, no private data path, IAM users, one-AZ data).
6. **Synthesize** a to-be that **reuses** what already works; change only what the engagement purpose requires.
7. **Split pages** so as-is and to-be never share one confused drawing.
8. **Emit** draw.io XML + a legend + a change list (add / keep / retire).
9. **Emit** a one-call honesty report: confidence, unknowns, recommended next evidence (e.g. “export VPC map”).
10. **Refuse** to draw a component it cannot place (no silent “and then magic”).

The human SA still **edits the .drawio**. The agent’s job is to get them to a file that is 70–80% right in structure, not pixel-perfect art.

---

## 7. How output is provided, and in what form

**Primary artifact:** one `.drawio` file with **multiple pages**.  
**Secondary artifact:** a short markdown pack.  
**Tertiary (optional):** PNG/SVG exports of each page for email.

### 7.1 The draw.io file (this is the product)

Suggested pages:

| Page | Content | Audience |
|---|---|---|
| `00-cover` | Title, date, engagement purpose, confidence banner | Everyone |
| `01-context` | Users, external systems, the “system” as one box | Business + SA |
| `02-as-is` | Current AWS-shaped ecosystem, confidence styling | Technical |
| `03-as-is-flow` | 1–2 critical sequences only | Technical |
| `04-network` | Accounts / VPC / ingress / hybrid — only if discussed or observed | Platform |
| `05-to-be` | Recommended target | Technical |
| `06-delta` | Color: keep / add / retire | Decision makers |
| `07-waves` | Phase 1 / 2 / 3 boxes, not a project plan novel | Delivery |

**Visual contract on every technical page:**

- Account = dashed grouping
- VPC = labeled container
- Data stores on the right or bottom
- New components: green accent or `NEW`
- Retire: red strike or `RETIRE`
- Inferred: dashed node + `?`
- Unknown external: cloud + `UNKNOWN`
- Footer: “Based on a single discovery call. Not account-verified unless noted.”

**File handoff:**

- `client-shortname-as-is-to-be.drawio` — editable source
- Optional: same pages exported `01-context.png`, …

The client (or your SA) opens draw.io / diagrams.net and **moves boxes**. That is the point.

### 7.2 The narrative pack (so the diagram is not mute)

Same folder / same message, short:

```text
01-readback.md          # what we heard; ask for corrections
02-assumptions.md       # inferred vs stated
03-decision-log.md      # recommended option + why + rejected option
04-open-questions.md    # what one call could not close
05-wafr-light.md        # 8–12 findings max, tied to as-is boxes
06-next-evidence.md     # “if we get X, page 04 becomes factual”
```

No 30-page HLD from one call.

### 7.3 How the agent “provides” it in the product UI

| Channel | What the user gets |
|---|---|
| Chat | Read-back first. Then links/downloads. Not a 4k-character ASCII diagram as the main deliverable. |
| Download | `.drawio` + zip of markdown. |
| Human SA review | Agent output is **draft**; reviewer tweaks draw.io, then it is client-ready. |

If the chat cannot attach files, the agent still emits:

1. The IR (JSON) — for regeneration
2. Draw.io XML in a fenced block or object store
3. The read-back

### 7.4 Internal IR (not shown to the client unless asked)

The agent should keep a graph like:

```json
{
  "engagement": { "purpose": "reduce blast radius of billing API", "confidence": "low-medium" },
  "nodes": [
    {
      "id": "n1",
      "label": "BillingAPI",
      "aws": "ECS",
      "boundary": "acct-app / vpc-prod",
      "confidence": "stated",
      "lifecycle": "keep"
    }
  ],
  "edges": [
    {
      "from": "users",
      "to": "n1",
      "protocol": "HTTPS",
      "via": "ALB",
      "flow": "checkout",
      "confidence": "inferred"
    }
  ]
}
```

Draw.io is a **compile target**. If you edit only XML by hand in the model, you cannot regenerate pages. Seniors think in graphs; they draw in draw.io.

---

## 8. What “good” looks like after one call (bar)

The work is good if:

1. The client says “yes, that is roughly us” to the **as-is** page (or corrects it in minutes).
2. The **to-be** changes a *named* pain or outcome from the call, not a textbook AWS landing zone.
3. As-is and to-be are **different pages**.
4. Every important arrow is a **real flow**, not decoration.
5. Inferred boxes are visible as inferred.
6. Open questions are specific (“which account owns the shared TGW?”) not “please tell us more about scale.”
7. The `.drawio` opens in diagrams.net with AWS shapes aligned enough to edit.

The work is **bad** if it is a beautiful reference architecture that could apply to any company.

---

## 9. Mapping: senior SA move → agent action → output

| Senior SA | Agent action | Form |
|---|---|---|
| Prep the call | Request missing pre-reads; load prior diagrams | Checklist + ingested IR |
| Interview | Run the script; ask only missing criticals | Chat / form |
| Playback | Generate read-back | `01-readback.md` |
| Whiteboard as-is | Build as-is IR | `02-as-is` page |
| Challenge | WAFR-light + pain mapping | `05-wafr-light.md` |
| Design to-be | Build to-be IR (2 options internally, 1 recommended on canvas) | `05-to-be`, `03-decision-log.md` |
| Draw professionally | Compile XML | `.drawio` |
| Protect the client | List unknowns and next evidence | `04` + `06` |
| Hand to delivery | Waves only, no fake dates | `07-waves` |

---

## 10. Minimal tool + understanding list (if we build this agent next)

**Understanding to encode**

- One-call method (this document)
- As-is / to-be / delta / waves
- Confidence tagging
- AWS grouping language (org, account, VPC, identity, data)
- Draw.io page and icon conventions

**Tools to build first**

1. `intake_single_call` — the 2.2 schema  
2. `emit_readback`  
3. `upsert_architecture_ir`  
4. `compile_drawio` — IR → multi-page `.drawio`  
5. `search_knowledge` — patterns + org standards  
6. (Later) `ingest_existing_diagram` and read-only AWS inventory  

**Inputs we will demand on every run**

- Call notes or transcript  
- Engagement purpose  
- At least one of: existing diagram, service list, or “we already use X/Y/Z on AWS”  

Without those, the agent should **not** compile a to-be page. It should only emit read-back and questions.

---

## 11. Honest limit of one call on a semi-complex AWS estate

One call can produce a **shared picture** and a **direction**.

It cannot truthfully produce:

- A verified network design (CIDRs, route tables, inspection hops)
- A complete IAM model
- A priced BOM
- Production-ready IaC

The agent’s value is to **compress senior SA craft** into: *listen → structure → draw something the next human can correct in draw.io.*

That is the job.
