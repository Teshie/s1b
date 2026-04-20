# Arada Bingo Game - PRD

## Original Problem Statement
Refactor the Bingo game flow:
1. Landing page should be board selection instead of login
2. On board selection, clicking a board should directly go to game (no start game call, no confirmation modal)
3. If game already started, show validation message
4. When game finishes, winner modal should count 5→1 and redirect to board page
5. Remove confirmation modal from board selection
6. Remove Play button from game section
7. If no board selected on game page, hide BINGO/Leave/Refresh buttons and show "wait until game is finished" message

## Architecture
- **Framework**: Next.js 14 with TypeScript
- **State Management**: React Context (CounterProvider)
- **Real-time**: WebSocket connection to binsock.cronusgrx.io
- **Styling**: Tailwind CSS

## User Personas
1. **Bingo Players**: Users who select boards and play bingo games
2. **Spectators**: Users who view ongoing games without selecting a board

## Core Requirements (Static)
- Board selection as main entry point
- Real-time game updates via WebSocket
- Audio announcements for called numbers
- Winner detection and display

## What's Been Implemented (Jan 2026)

### Session 1 - Flow Refactor
- [x] Changed landing page from login to board selection
- [x] Root path (/) redirects to /board
- [x] Login routes redirect to /board with token extraction
- [x] Removed confirmation modal from board selection
- [x] Direct navigation from board click to game page
- [x] Removed Play button from CurrentCall component
- [x] Conditional game controls based on board selection
- [x] "No Board Selected" + "wait until game is finished" message when no board
- [x] Winner modal with 5→1 countdown and auto-redirect
- [x] setPlayerBoard sets userBoard state immediately

### Files Modified
- `/app/app/page.tsx` - Root redirect to /board
- `/app/app/board/page.tsx` - Simplified board selection
- `/app/app/game/page.tsx` - Conditional controls, countdown modal
- `/app/app/login/page.tsx` - Redirect to /board
- `/app/app/login/[token]/page.tsx` - Token extraction + redirect
- `/app/app/components/CurrentCall.tsx` - Removed Play button
- `/app/app/store/store.tsx` - Added isGameStarted, resetGameState, fixed setPlayerBoard

### Session 2 - Single-Page State-Switch Refactor (Jan 2026)
- [x] Added `currentView: 'board' | 'game'` + `setCurrentView` to store
- [x] Extracted `BoardSelectionView.tsx` from `/board` route (state-switch, no `router.push`)
- [x] Extracted `GameView.tsx` from `/game` route (countdown + leave use state-switch)
- [x] Created `GameContainer.tsx` that renders one view based on `currentView`
- [x] `/`, `/board`, `/game` routes all render `<GameContainer />` (no redirects, no loading flash)
- [x] Board → Game and Game → Board transitions now instant (no route change)

### Files Added/Modified (Session 2)
- `/app/app/components/BoardSelectionView.tsx` (new)
- `/app/app/components/GameView.tsx` (new)
- `/app/app/components/GameContainer.tsx` (new)
- `/app/app/page.tsx` - Renders GameContainer directly (no redirect)
- `/app/app/board/page.tsx` - Renders GameContainer, sets view to 'board'
- `/app/app/game/page.tsx` - Renders GameContainer, sets view to 'game'
- `/app/app/store/store.tsx` - `currentView` state + setter

## Prioritized Backlog

### P0 (Critical)
- None currently

### P1 (High Priority)
- Real game integration testing with live WebSocket server
- Handle WebSocket disconnection gracefully

### P2 (Medium Priority)
- Add loading states during navigation
- Improve error handling for failed board selections
- Add sound toggle for audio announcements

## Next Tasks
1. Test with actual WebSocket server and live game data
2. Add error handling for network failures
3. Consider adding board preview on hover before selection
