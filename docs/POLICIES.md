# Editable policies

The public policy pages are `/privacy.html` and `/terms.html`. They render
plain text from `GET /api/site-policies`, with the checked-in
`content/policies.json` file as an offline/static fallback.

## Editing

An authenticated administrator can edit both pages from `admin.html`. The
editor stores a title, introduction, and body for each policy. Body text is
intentionally plain text: blank lines create paragraphs and `##` at the start
of a line creates a section heading. This keeps policy editing accessible and
avoids creating an administrator-controlled HTML injection surface.

## Backend contract

- `GET /api/site-policies` is public and cacheable for page rendering.
- `PUT /api/site-policies/privacy` and `PUT /api/site-policies/terms` require
  the existing admin session and same-origin request protections.
- Policy records are stored in the server-created `site_policies` table with
  bounded title, introduction, and body lengths plus the saving admin and
  timestamp.
- The server seeds defaults only when a policy row does not exist, so edits
  survive deployments and are never overwritten on normal requests.
