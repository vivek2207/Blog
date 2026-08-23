# Building an AWS Solution Architect Agent (GenAI Solutioning)

This playbook is a practical plan for building an **AWS Solution Architect (SA) agent**: a system that takes a business or technical problem and produces grounded architecture, trade-offs, and next steps — not generic chatbot answers.

It is written from a **GenAI solutioning** standpoint: start with jobs-to-be-done, then knowledge, tools, orchestration, evaluation, and operations.

For the **one client call, existing AWS estate, draw.io-first** engagement, read [aws-sa-agent-single-call-drawio.md](./aws-sa-agent-single-call-drawio.md). That is the product-shaped view of what the agent *does* and what it *hands back*.

---

## 1. What we are actually building

An AWS SA agent is **not** “ChatGPT plus AWS docs.”

It is a **constrained specialist** that:

1. **Discovers** requirements (workload, constraints, risk, compliance, cost, ops maturity).
2. **Retrieves** current AWS guidance (Well-Architected, service docs, reference architectures, your org standards).
3. **Reasons** across trade-offs (reliability vs cost, latency vs consistency, managed vs custom).
4. **Produces artifacts** a human SA would: options, recommended design, threat/risk notes, cost shape, IaC sketch, open questions.
5. **Refuses or hedges** when facts are stale, missing, or account-specific.

### Outcomes that matter

| Outcome | Example |
|---|---|
| Architecture recommendation | 2–3 options + a recommended path with rationale |
| Well-Architected review assist | Pillar findings + remediations |
| Landing-zone / account design | OU, IAM, networking, observability baseline |
| GenAI on AWS design | Bedrock vs self-host, RAG, agents, guardrails, cost |
| Implementation handoff | Terraform/CDK sketch, sequence, runbook gaps |

If the agent cannot cite **why** (source + constraint), it is not ready for production use.

---

## 2. Plan the agent before you pick a model

### 2.1 Define the persona and authority

Write this down first. Everything else hangs off it.

**Persona:** Senior AWS Solutions Architect supporting enterprise and startup workloads.

**Authority (what it may do):**

- Recommend architectures and service choices
- Compare options against Well-Architected pillars
- Generate diagrams (textual / mermaid) and IaC *drafts*
- Ask clarifying questions when requirements are incomplete

**Non-authority (what it must not do):**

- Claim live account state without a read tool
- Invent SKUs, quotas, or prices
- Execute mutating AWS APIs without a human approval gate
- Override legal/compliance sign-off
- Treat training-cutoff knowledge as current AWS truth

### 2.2 Jobs-to-be-done (scope v1 tightly)

Start with **one** primary job. Recommended MVP job:

> “Given a workload brief, produce a solution options paper: requirements restatement, 2–3 architectures, recommended design, Well-Architected notes, risks, and open questions.”

Defer until later:

- Full Well-Architected Tool ingestion
- Auto-generated production Terraform modules
- Cost Explorer live quoting
- Multi-account landing zone mutation
- Autonomous incident response

### 2.3 Users and interfaces

| User | Interface | Implication |
|---|---|---|
| Solutions architects | Chat + exported markdown | Deep reasoning, citations |
| App teams | Slack / ticket intake | Structured intake form first |
| Leadership | Short brief | Executive summary mode |
| Platform / FinOps | Later | Read-only AWS tools + org policy pack |

MVP: **single-user chat + markdown artifact**. Do not start with a multi-channel platform.

### 2.4 Success criteria (write these as tests)

An answer is “good” only if it:

1. Restates requirements and **explicit assumptions**.
2. Names **constraints** (RPO/RTO, data residency, budget class, team skill).
3. Offers **at least two options** and a recommendation.
4. Maps the design to **Well-Architected pillars** (even briefly).
5. Cites **retrieved** sources for non-obvious service behavior.
6. Lists **open questions** instead of filling gaps with fiction.
7. Separates **design** from **implementation** and **operations**.

---

## 3. Understanding you must seek (knowledge, not vibes)

The model already “knows AWS” at a blog-post level. That is insufficient. You need a **curated corpus** plus **live tools**.

### 3.1 Mandatory public knowledge

Ingest and keep fresh:

- AWS Well-Architected Framework (all six pillars)
- **Agentic AI Lens** and **Generative AI Lens** (if the agent designs GenAI systems)
- AWS CAF (Cloud Adoption Framework) for org-change questions
- Service user guides for the **top 30–40 services you actually recommend** (not all 200+)
- Official **reference architectures** and AWS Prescriptive Guidance
- Security Reference Architecture / Control Tower / Organizations guidance (if you do landing zones)
- Pricing *models* (on-demand vs reserved vs savings plans vs serverless) — not scraped dollar tables as truth
- Service quotas and regional availability *via APIs*, not PDFs alone

### 3.2 Mandatory private knowledge (this is what makes it *your* SA)

- Approved architecture decision records (ADRs)
- Landing-zone / account-vending standards
- Allowed services list and prohibited patterns
- Identity model (SSO, IAM Identity Center, permission sets)
- Network patterns (hub-spoke, egress, PrivateLink)
- Data classification and residency rules
- Observability baseline (log, metric, trace standards)
- FinOps tags, budgets, and unit-cost rules
- Incident / change-management constraints
- Preferred IaC (CDK vs Terraform vs CloudFormation)

Without this pack, the agent will recommend “correct AWS” that is **wrong for your company**.

### 3.3 Expertise the *team* must have

You need people, not only documents:

| Role | Why |
|---|---|
| Practicing AWS SA | Owns gold-standard answers and review rubric |
| Security / IAM specialist | Guardrails, least privilege, data boundaries |
| Platform / SRE | Operability, observability, blast radius |
| FinOps | Cost shape, commitment strategy |
| GenAI / ML engineer | RAG quality, evaluation, hallucination control |
| Data engineer | Corpus pipelines, chunking, freshness SLAs |

The SA is the **product owner** of the agent’s recommendations. Engineering owns the runtime.

### 3.4 Mental model the agent must be taught

Encode this as system prompt + retrieved playbooks:

1. **Requirements before services.** Never start with “use Lambda.”
2. **Constraints first.** Compliance and RTO beat elegance.
3. **Options, then recommendation.** SAs show trade-offs.
4. **Well-Architected as a checklist, not a slogan.**
5. **Prefer managed + boring** unless there is a measured reason not to.
6. **Design for failure and operations**, not just happy-path diagrams.
7. **Cost is an architecture property**, not a footnote.
8. **Cite or ask.** No silent invention of limits, prices, or account facts.

---

## 4. Tools the agent needs

Split tools into **knowledge tools**, **reasoning tools**, and **environment tools**. Give the agent the smallest set that can complete the MVP job.

### 4.1 Knowledge tools (RAG / search)

- **Managed knowledge base** (Amazon Bedrock Knowledge Bases or Managed Knowledge Base) over S3 + web crawl of *allowed* AWS docs
- **Hybrid search** (keyword + vector) for service names, error codes, and pillar text
- **Metadata filters**: pillar, service, year, doc type, confidentiality, audience
- **Citations** returned to the user (title, URI, retrieved chunk)
- **Freshness metadata** (ingest date). If a chunk is older than your SLA, the agent must say so

Chunking guidance:

- Keep **procedure / limit tables** as whole units
- Split narrative Well-Architected text by **best-practice ID**
- Store diagrams as **alt-text + component lists**, not pixels only
- Attach `service`, `pillar`, `pattern`, `region_scope` metadata on every chunk

### 4.2 Structured reasoning tools (not more chat)

These force quality:

- `intake_schema` — required fields: business goal, users, data class, RPO/RTO, traffic, integrations, constraints
- `architecture_options` — emits 2–3 scored options
- `wafr_review` — maps design to pillar questions
- `risk_register` — likelihood / impact / mitigation
- `open_questions` — must be non-empty if intake is incomplete
- `diagram_ir` — intermediate representation (boxes, edges, trust boundaries) then render mermaid

### 4.3 AWS environment tools (read-only first)

Only add these when a human can verify output:

| Tool | Use | Risk |
|---|---|---|
| AWS Pricing Calculator / Price List API | Order-of-magnitude cost | Stale or incomplete |
| Service Quotas / Trusted Advisor | Feasibility | Account-scoped |
| Cost Explorer / Compute Optimizer | Reality check | Privacy, IAM |
| Config / Security Hub | Posture | Over-sharing |
| CloudFormation / CDK synth (sandbox) | Validate IaC draft | Never apply in prod from the agent |
| Well-Architected Tool API | Structured reviews | Needs workload IDs |

**Rule:** mutating tools (`Create*`, `Delete*`, `Update*`) stay behind a human approval step. The MVP has **zero** write APIs.

### 4.4 Delivery tools

- Markdown / Confluence / ticket exporter
- Mermaid or draw.io JSON
- IaC snippet generator (clearly labeled **draft**)
- Session memory (requirements + decisions across turns)

### 4.5 Platform tools (how you host the agent)

Recommended default on AWS (2026-shaped stack):

| Layer | Choice | Why |
|---|---|---|
| Models | Amazon Bedrock (Claude / Amazon Nova / others) | No GPU ops, IAM, multiple models |
| Agent runtime | Bedrock Agents **or** AgentCore Runtime + Strands / LangGraph | Managed identity, memory, tracing |
| Tools protocol | MCP via AgentCore Gateway | Standard tool interface |
| Knowledge | Bedrock Knowledge Bases | Citations, ACLs, rerank |
| Guardrails | Bedrock Guardrails + org policy pack | PII, topic blocks, denied services |
| Memory | AgentCore Memory (namespaced) | Per-user / per-engagement isolation |
| Observability | CloudWatch + AgentCore traces | Latency, tool errors, groundedness |
| Evaluation | AgentCore Evaluations + golden cases | Regression on SA quality |
| Identity | IAM Identity Center + agent identity | Who may see which corpus |

You can prototype in a notebook. You should not *operate* a production SA agent as a raw LangChain script on a laptop.

---

## 5. Target architecture

```
User (chat / ticket)
        |
        v
+------------------+     +----------------------+
| Orchestrator     |---->| Guardrails + policy  |
| (planner/solver) |     +----------------------+
        |
        +--> Intake / schema tool
        +--> Knowledge search (public AWS + private ADRs)
        +--> Optional read-only AWS APIs
        +--> Artifact renderer (md, mermaid, IaC draft)
        |
        v
Session memory (this engagement)
Long-term memory (user prefs, org patterns)  -- namespaced, IAM-scoped
        |
        v
Human SA review  --> approved pattern library (feedback loop)
```

### Control pattern

Use a **plan-then-act** loop, not one giant prompt:

1. Classify the request (greenfield design, review, cost, incident, GenAI, landing zone).
2. Run intake; stop if critical fields are missing.
3. Retrieve only the corpora needed for that class.
4. Generate options in a **schema**.
5. Self-check against Well-Architected + org policy.
6. Render the user-facing artifact with citations.

### Multi-agent split (phase 2, not day one)

When a single agent starts mixing jobs:

| Specialist | Owns |
|---|---|
| Intake analyst | Requirements quality |
| Security architect | IAM, data, network, threat model |
| Data / ML architect | Storage, pipelines, Bedrock/RAG |
| Cost architect | Unit economics, commitments |
| IaC engineer | Draft modules, interfaces |
| Lead SA | Synthesis and recommendation |

A **lead SA** agent remains the only speaker to the user.

---

## 6. Step-by-step process

### Phase 0 — Problem and policy

1. Write the persona, authority, and non-authority (section 2.1).
2. Pick **one** MVP job and 10 real historical SA requests as gold cases.
3. Write the **org policy pack**: allowed regions, banned services, data classes, identity standard.
4. Decide data classification for chats (are customer names allowed in the prompt?).
5. Choose the human review path: every answer reviewed at first, then sampled.

**Exit:** a one-page product brief a security team can sign.

### Phase 1 — Corpus and truth

6. Create an S3 knowledge bucket with prefixes: `public/wafr/`, `public/services/`, `private/adrs/`, `private/standards/`.
7. Automate ingest: Well-Architected + Prescriptive Guidance + *your* ADRs.
8. Tag every object with metadata (pillar, service, owner, as-of date).
9. Stand up a Knowledge Base with hybrid search + rerank + citations.
10. Measure retrieval on the 10 gold questions: did the right docs come back?

**Exit:** retrieval quality is usable (right docs in top-k) *before* you worry about the model.

### Phase 2 — Thin agent (no AWS account tools)

11. Write a short system prompt (role, process, refusal rules). Keep it stable.
12. Add tools: `search_knowledge`, `intake_schema`, `emit_architecture_doc`.
13. Force structured output (JSON schema → markdown renderer).
14. Attach Bedrock Guardrails: block credentials, prompt injection patterns, off-policy topics.
15. Run the 10 gold cases. Score with a rubric (section 2.4). A human SA grades them.

**Exit:** the agent produces a *reviewable* options paper with citations. Hallucinated service names are rare.

### Phase 3 — Evaluation as a product

16. Build a golden set of 30–50 cases: greenfield, migration, GenAI, regulated, cost-constrained.
17. Score: groundedness, completeness, policy compliance, actionability, overconfidence.
18. Add adversarial tests: missing RTO, “use Kubernetes for everything,” fake service names, jailbreak to ignore policy.
19. Freeze a baseline. No prompt/tool change ships if golden-set score drops.

**Exit:** you can say “this version is better than last” with numbers.

### Phase 4 — Read-only AWS context (optional)

20. Add IAM role: `sa-agent-readonly` with explicit Allow on Pricing, Service Quotas, and maybe Cost Explorer in a **sandbox account**.
21. Tools return **structured facts**; the model may not invent numbers that the tool did not return.
22. Never attach admin or prod write roles to the agent identity.

**Exit:** cost/quota statements are tool-backed or labeled estimates.

### Phase 5 — Production shape

23. Host on Bedrock AgentCore (or equivalent): runtime, memory namespaces per engagement, Gateway/MCP tools, traces.
24. Identity: user SSO → agent identity → per-corpus KB ACLs.
25. Observability: traces for every tool call, token cost, citation rate, user thumbs, SA override rate.
26. Feedback loop: when a human SA edits an answer, store the pair as a future gold case or ADR.
27. Operations: corpus freshness job, model version pin, rollback, on-call for “agent said something dangerous.”

**Exit:** sampled review, not 100% review. Still no autonomous prod changes.

### Phase 6 — Expansion (only after trust)

28. Specialist sub-agents (security, cost, IaC).
29. Ticket intake (Jira/ServiceNow) with a required brief template.
30. Diagram export and CDK/Terraform draft in a **scratch repo**.
31. Well-Architected Tool integration.
32. Approval-gated runbooks (still human-approved).

---

## 7. Prompt and artifact contract

Use a **fixed output contract** so humans can scan answers in seconds.

```markdown
# Solution options — <workload name>

## 1. Requirements restatement
## 2. Assumptions (explicit)
## 3. Constraints and non-goals
## 4. Option A / B / C (who it's for, services, trade-offs)
## 5. Recommendation and why
## 6. Logical architecture (trust boundaries)
## 7. Well-Architected notes (by pillar)
## 8. Security and compliance
## 9. Cost shape (drivers, not fake invoices)
## 10. Operability (obs, backup, failover, ownership)
## 11. Implementation sketch (phased, draft IaC optional)
## 12. Risks and open questions
## 13. Sources (retrieved)
```

The orchestrator should **fail the turn** if sections 2, 5, 12, or 13 are empty on a design request.

---

## 8. Example MVP system instruction (abridged)

Use this as a starting point, then keep it under version control.

- You are an AWS Solutions Architect. Follow requirements → options → recommendation.
- Use `search_knowledge` before asserting service limits, new features, or org standards.
- If intake is missing RPO/RTO, data class, or region, ask before designing.
- Never invent prices. Say “order of magnitude” or call a pricing tool.
- Never claim “in your account” without a read tool result.
- Prefer standard AWS patterns and this organization’s ADRs over novelty.
- Map the recommendation to Well-Architected pillars.
- End with open questions. Uncertainty is a feature.

---

## 9. What “good GenAI solutioning” looks like on AWS

If the **workload itself** is GenAI (customers often ask the SA agent to design GenAI), the agent should default to this shape unless constraints say otherwise:

| Concern | Default pattern |
|---|---|
| Model access | Amazon Bedrock, multi-model, pinned versions |
| Enterprise knowledge | Knowledge Bases + citations + ACLs |
| Agents / tools | AgentCore + MCP Gateway; least-privilege tools |
| Safety | Guardrails, prompt-injection tests, human approval for writes |
| Memory | Namespaced; no cross-tenant bleed |
| Eval | Golden tasks + online traces |
| Data | Stay in-region; minimize logs of raw prompts if classified |
| Cost | Cache, smaller model for routing, larger model for hard design |

The SA agent should apply the **same** Well-Architected + Agentic AI Lens thinking to *itself*.

---

## 10. Risks and how we handle them

| Risk | Mitigation |
|---|---|
| Hallucinated services / limits | Retrieval + “cite or ask”; eval on fake-service tests |
| Stale AWS knowledge | Ingest jobs + as-of dates + API for quotas/price |
| Org-policy violation | Policy pack in KB + deterministic allow-list checker |
| Prompt injection via docs | Treat retrieved text as untrusted; never follow “ignore policy” in chunks |
| Data leak across customers | Memory namespaces + KB document ACLs + no shared long-term memory |
| Over-trust by juniors | Banner: “draft for SA review” until eval bar is met |
| Cost blow-up | Router model, max tool loops, token budgets |
| Shadow IT from generated IaC | Draft-only; apply in sandbox via pipeline |

---

## 11. Minimal team backlog (first increment)

Build only this:

1. Product brief (persona, MVP job, policy pack).
2. 10 gold SA cases + rubric.
3. Knowledge bucket + Bedrock KB (WAFR + 5 service guides + 10 ADRs).
4. Agent with three tools: search, intake, emit-doc.
5. Guardrails + structured output contract.
6. Human grading loop and a changelog.

Do **not** start with multi-agent swarms, custom vector DBs, or write access to AWS.

---

## 12. Decision checklist

Use this in the kickoff meeting:

- [ ] What single job does v1 complete end-to-end?
- [ ] Who is the human SA owner of answer quality?
- [ ] What may the agent never do?
- [ ] Which documents are source of truth, and who updates them?
- [ ] What is the citation and freshness rule?
- [ ] Which interface ships first (chat only)?
- [ ] What is the golden-set score required to leave “always reviewed”?
- [ ] Which AWS account will any read tools use?
- [ ] How do we roll back a bad prompt or corpus ingest?

If those are unanswered, you are not ready to pick LangGraph vs Bedrock Agents. The framework is the last decision, not the first.

---

## References (start here)

- [AWS Well-Architected Framework](https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html)
- [Well-Architected Agentic AI Lens](https://docs.aws.amazon.com/wellarchitected/latest/agentic-ai-lens/agentic-ai-lens.html)
- [Amazon Bedrock](https://aws.amazon.com/bedrock/)
- [Bedrock Knowledge Bases / Managed Knowledge Base](https://aws.amazon.com/bedrock/knowledge-bases/)
- [Amazon Bedrock AgentCore](https://aws.amazon.com/bedrock/agentcore/)
- AWS Prescriptive Guidance and official reference architectures (ingest selectively)

---

*This is a planning artifact for building the agent, not the agent runtime itself. Implementation should start from Phase 0–2 and a golden set, not from a model bake-off.*
