# Discord NFT Bot - Reaction Roles Implementation

## Project Overview
Discord bot for SLIME NFT community on Hedera network. Verifies NFT ownership (token ID: 0.0.8357917) and assigns roles.

## Current Task: Reaction Roles Feature
Implement reaction roles system where new users react to get verified role before wallet verification.

## Specifications
- **Channel ID:** 1399504233409155102
- **Role ID:** 1399496907495313660 (verified role)
- **Emoji:** :Splat: (custom Discord emoji)
- **Message:** "Welcome to the SLIME Discord server. React with :Splat: to get verified and access the server!"

## Implementation Requirements
1. Create `/setup-reaction-roles` admin command
2. Posts embedded message in specified channel
3. Auto-adds Splat reaction and pins message
4. Add reaction event handlers to assign/remove verified role
5. Only works in verification channel with Splat emoji

## Files to Modify
- Create: `src/commands/admin/setup-reaction-roles.js`
- Modify: `src/bot.js` (add reaction event handlers)

## Coding Protocol
- Minimal code changes only
- Don't break existing functionality
- Use existing patterns from codebase
- Test thoroughly

## Next Task (After This)
Update daily message service to use SentX API for marketplace data instead of random messages.