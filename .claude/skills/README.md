# Project skills

Skills installed for this project so every Claude Code session can use them. They are plain Markdown instructions; no code runs from them.

| Skill folder | Source | Use it in |
| --- | --- | --- |
| supabase | github.com/supabase/agent-skills @ c9be0e931b79 | Stage D (schema, RLS, auth, Edge Functions) |
| supabase-postgres-best-practices | github.com/supabase/agent-skills @ c9be0e931b79 | Every migration and query |
| react-best-practices | github.com/vercel-labs/agent-skills @ 18e8440f8e9e | All React / Next.js parts |
| composition-patterns | github.com/vercel-labs/agent-skills @ 18e8440f8e9e | packages/ui components (Stage B) |
| web-design-guidelines | github.com/vercel-labs/agent-skills @ 18e8440f8e9e | Check 3 (experience audit) of every UI part |
| react-native-skills | github.com/vercel-labs/agent-skills @ 18e8440f8e9e | Stage F (Expo app) |
| deploy-to-vercel | github.com/vercel-labs/agent-skills @ 18e8440f8e9e | Part on production deploy (Stage E) |

Already available in this environment (no install needed): claude-api (Anthropic API usage), ui-ux-pro-max, taste-skill, dataviz (charts, Man Score hexagon), copywriting, security-review, code-review, run.

To update a skill: re-clone its source repository, review the diff, and copy the folder over.
