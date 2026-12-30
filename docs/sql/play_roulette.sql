-- play_roulette: coin play for the roulette, server-owned and idempotent.
-- NOT EXECUTED BY THE AGENT. This file is a ready-to-run spec for whoever owns the database.
-- Apply with the service role / SQL editor, after reading docs/sql/README.md.

-- ---------------------------------------------------------------------------
-- 1. one row per round, unique per player+game+client round id
-- ---------------------------------------------------------------------------
create table if not exists public.game_rounds (
  id            uuid primary key default gen_random_uuid(),
  player_id     uuid not null references public.players(id) on delete cascade,
  game          text not null,
  client_round  uuid not null,
  stake         integer not null check (stake > 0),
  bet           text not null,
  outcome       jsonb,
  delta         integer,
  balance_after integer,
  created_at    timestamptz not null default now(),
  unique (player_id, game, client_round)
);

create index if not exists game_rounds_player_created_idx
  on public.game_rounds (player_id, created_at desc);

alter table public.game_rounds enable row level security;

-- a player may read their own rounds only
drop policy if exists game_rounds_own_read on public.game_rounds;
create policy game_rounds_own_read on public.game_rounds
  for select using (
    player_id in (select id from public.players where auth_user_id = auth.uid())
  );

-- no insert/update/delete policy: only the function (security definer) writes.

-- ---------------------------------------------------------------------------
-- 2. the atomic round: debit + credit + ledger + round row in one transaction
-- ---------------------------------------------------------------------------
create or replace function public.play_roulette(
  p_bet text,
  p_stake integer,
  p_spin_id uuid
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_player  public.players;
  v_round   public.game_rounds;
  v_number  integer;
  v_win     boolean;
  v_payout  integer;
  v_delta   integer;
  v_balance integer;
  red constant integer[] := array[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];
begin
  -- the player comes from the session, never from a parameter
  select * into v_player from public.players where auth_user_id = auth.uid();
  if not found then raise exception 'not_signed_in'; end if;

  if p_spin_id is null then raise exception 'missing_spin_id'; end if;
  if p_stake is null or p_stake <= 0 then raise exception 'bad_stake'; end if;
  if p_stake > 100000 then raise exception 'stake_too_high'; end if;
  if p_bet is null or p_bet not in ('red','black','odd','even','d1','d2','d3') then
    raise exception 'bad_bet';
  end if;

  -- replay of the same spin id: return the stored round, charge nothing
  select * into v_round from public.game_rounds
   where player_id = v_player.id and game = 'roulette' and client_round = p_spin_id;
  if found then
    return jsonb_build_object(
      'ok', true, 'replay', true,
      'number', (v_round.outcome->>'number')::int,
      'win',    (v_round.outcome->>'win')::boolean,
      'delta',  v_round.delta,
      'balance', v_round.balance_after);
  end if;

  -- lock the wallet row before any balance math
  select * into v_player from public.players where id = v_player.id for update;

  if v_player.coins < p_stake then raise exception 'insufficient_coins'; end if;

  -- the draw happens on the server; the client never supplies a number
  v_number := floor(random() * 37)::int;  -- 0..36
  v_win := case
    when p_bet = 'red'   then v_number <> 0 and v_number = any(red)
    when p_bet = 'black' then v_number <> 0 and not (v_number = any(red))
    when p_bet = 'odd'   then v_number <> 0 and v_number % 2 = 1
    when p_bet = 'even'  then v_number <> 0 and v_number % 2 = 0
    when p_bet = 'd1'    then v_number between 1 and 12
    when p_bet = 'd2'    then v_number between 13 and 24
    when p_bet = 'd3'    then v_number between 25 and 36
    else false end;

  v_payout  := case when v_win then p_stake * 2 else 0 end;  -- stake back + equal win
  v_delta   := v_payout - p_stake;
  v_balance := v_player.coins + v_delta;

  update public.players set coins = v_balance where id = v_player.id;

  insert into public.coin_ledger(player_id, delta, reason, balance_after)
    values (v_player.id, v_delta, 'roulette:' || p_bet, v_balance);

  insert into public.game_rounds(player_id, game, client_round, stake, bet, outcome, delta, balance_after)
    values (v_player.id, 'roulette', p_spin_id, p_stake, p_bet,
            jsonb_build_object('number', v_number, 'win', v_win, 'payout', v_payout),
            v_delta, v_balance);

  return jsonb_build_object(
    'ok', true, 'number', v_number, 'win', v_win,
    'delta', v_delta, 'balance', v_balance);
end $$;

-- ---------------------------------------------------------------------------
-- 3. grants
--    PostgREST exposes this as /rest/v1/rpc/play_roulette. Called with the
--    player's JWT it must be executable by `authenticated` only.
--    If the Edge Function path is used instead, skip the authenticated grant
--    entirely and call it with the service role from the function.
-- ---------------------------------------------------------------------------
revoke all on function public.play_roulette(text, integer, uuid) from public;
revoke all on function public.play_roulette(text, integer, uuid) from anon;
grant execute on function public.play_roulette(text, integer, uuid) to authenticated;
