# Coin play — database spec

Nothing in this folder has been executed. It is a ready-to-run spec for whoever owns the
Supabase project (`ivdjligasmsuyjzkrvsz`). The agent does not touch the server.

## Why this exists

`games/roulette.js` already calls `CafeBackend.rpc('play_roulette', {p_bet, p_stake, p_spin_id})`.
The call currently returns `permission denied for function play_roulette`, so the screen drops to
practice ("تدريب") and no balance moves. The function has to exist, be atomic, and be idempotent.

## Apply order

1. `play_roulette.sql` section 1 — creates `game_rounds` + RLS. Safe to run on a live database.
2. Section 2 — creates/replaces `play_roulette`. Safe to run repeatedly.
3. Section 3 — grants. Run last: between steps 2 and 3 the function is not callable.

## Rules the function enforces

- **Player identity from the session.** `auth.uid()` → `players.auth_user_id`. Never from a parameter.
- **Atomic.** Balance update, `coin_ledger` row and `game_rounds` row commit together or not at all.
- **Idempotent on `p_spin_id`.** `unique (player_id, game, client_round)` is the database-level
  guarantee; the early `select ... if found` returns the stored round instead of charging twice.
  A client retry, a dropped connection or a double tap cannot debit twice.
- **Server-side draw.** The pocket number comes from `random()` inside the function.
- **Wallet row locked.** `select ... for update` before the balance math, so two rounds for the
  same player cannot interleave.

## Balance must come from the server

- Read path: `select coins from players where auth_user_id = auth.uid()` (RLS: own row only).
- `localStorage` may cache the last known balance for a first paint, but the displayed number must
  be replaced by the first server answer (`CafeCoins._call` already writes `body.balance` into the
  cache). Acceptance test: open the app in a second browser with the same account — same balance;
  edit `localStorage` by hand — the displayed balance is unchanged after the first server response.

## Other staked games

Same pattern, one function per game, same `game_rounds` table, same idempotency key:

- `play_blackjack` — debit once on deal, settle on stand/bust for the whole round under one `client_round`.
- `play_baccarat` — same shape as roulette.
- Anything else staked: one function, one round row, no client-side balance writes.
