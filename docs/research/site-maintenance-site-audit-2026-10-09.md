# Site Audit Report

Generated: 2026-10-09T08:26:49.514Z

## Scope

- Homepage, list pages, detail pages, routes, static internal links, data integrity, icons, SEO files, placeholder text, and static responsive hooks.
- This audit script does not change UI, data, routes, or SEO implementation.

## Summary

- Generated routes: 244
- Static routes in data: 13
- Tools: 100
- Guides: 51
- Models: 34
- Videos: 10
- Comparisons: 9
- Templates: 4
- Errors: 0
- Warnings: 0
- Needs confirmation: 0

## Requested URL Check

| Requested | Current generated route | Status | Note |
| --- | --- | --- | --- |
| / | / | OK | home route |
| /global-ai-tools | /ai-tools | Redirect | legacy global tool entrance |
| /tools | /ai-tools | Redirect | project currently uses /ai-tools for the AI tool library |
| /china-ai-tools | /china-ai-tools | OK | china AI tools list |
| /guides | /guides | OK | guides list |
| /compare | /compare | OK | compare list |
| /videos | /videos | OK | videos list |
| /free-ai-tools | /free-ai-tools | OK | free tools |
| /templates | /templates | OK | templates list |
| /contact | /contact | OK | contact page |
| /ai-tools/chatgpt | /ai-tools/chatgpt | OK | key tool detail |
| /ai-tools/claude | /ai-tools/claude | OK | key tool detail |
| /ai-tools/gemini | /ai-tools/gemini | OK | key tool detail |
| /ai-tools/deepseek | /ai-tools/deepseek | OK | key tool detail |
| /guides/chatgpt-beginner-guide | /guides/chatgpt-beginner-guide | OK | key guide detail |
| /videos/chatgpt-3min-guide | /videos/chatgpt-3min-guide | OK | video detail |
| /compare/chatgpt-vs-claude | /compare/chatgpt-vs-claude | OK | key compare detail |

## Issue Table

- No issues found.

## Manual Confirmation Queue

- None

## Verification Commands

- npm run build: pending
- npm test: pending
- npm run lint: pending