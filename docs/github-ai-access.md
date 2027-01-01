# GITHUB AI ACCESS

Status: PROPOSED

## RULE

No universal token.

GitHub authentication and AI authentication are separate.

## DEFAULT

Use OAuth / GitHub CLI where possible.

If a PAT is required:

- Fine-grained
- Personal account
- One token per AI
- Only Paradisio repository
- Short expiration
- Read-only initially

## READ ONLY

Repository: Paradisio

Contents: Read
Metadata: Read-only

All other permissions: No access

## WRITE ONLY IF APPROVED

Contents: Read and write
Pull Requests: Read and write

No Administration
No Workflows unless required

## COPILOT CLI

Interactive:
copilot login

Headless:
Fine-grained PAT
Personal account
Account: Copilot Requests

COPILOT_GITHUB_TOKEN

Classic PAT:
Not supported

## SECURITY

- Never commit tokens
- Never share tokens
- Use secrets / keychain
- Revoke after use
- Review OAuth authorizations
- Confirm provider data policy
- Confirm code may be sent externally

If the tool requests broad access:
STOP AND REPORT

## APPROVAL

Director: ____________
Date: ____________
