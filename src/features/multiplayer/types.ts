import { SchoolCombinations, GameCombinations } from '../../types'

export interface OnlineUser {
  userId: string
  username: string
}

export interface BasicUser {
  id: string
  username: string
}

export interface PresenceOnlineUsersPayload {
  users: OnlineUser[]
}

export interface InviteSendPayload {
  toUserId: string
}

export interface InviteReceivedPayload {
  inviteId: string
  fromUser: BasicUser
}

export interface InviteStatusPayload {
  inviteId: string
  status: 'accepted' | 'declined' | 'cancelled' | 'expired'
}

export interface InviteErrorPayload {
  action: string
  message: string
}

export interface IncomingInvite {
  inviteId: string
  fromUser: BasicUser
}

export interface InvitableUser {
  userId: string
  username: string
  online: boolean
  lastSeenAt?: string
}

export interface OutgoingInvite {
  inviteId: string
  toUser: BasicUser
  status: 'pending' | 'accepted' | 'declined' | 'cancelled' | 'expired'
}

// multiplayer game types

export type MultiplayerGameStatus = 'active' | 'finished' | 'abandoned'

export type GameEndReason =
  'completed' | 'opponent_disconnected' | 'forfeit' | 'connection_lost'

// score category keys are defined once in the shared types module
export type ScoreCategory = SchoolCombinations | GameCombinations

export interface MultiplayerPlayerState {
  totalScore: number
  usedCategories: ScoreCategory[]
  scoreCard: MultiplayerScoreCard
}

export interface MultiplayerGameState {
  gameId: string
  status: MultiplayerGameStatus
  player1Id: string
  player2Id: string
  currentTurnPlayerId: string
  turnNumber: number
  players: Record<string, MultiplayerPlayerState>
  winnerId?: string | null
  endedReason?: 'completed' | 'disconnect' | 'school-incomplete' | 'forfeit'
}

export interface MultiplayerScoreCard {
  // school: one save per category
  ones: number | null
  twos: number | null
  threes: number | null
  fours: number | null
  fives: number | null
  sixes: number | null
  // game: up to 3 saves per category
  pair: number[]
  twoPairs: number[]
  triple: number[]
  full: number[]
  quads: number[]
  poker: number[]
  small: number[]
  large: number[]
  chance: number[]
}

export interface TurnMoveInput {
  category: ScoreCategory
  score: number
  dice: number[]
}

export interface GameSubmitTurnPayload {
  gameId: string
  move: TurnMoveInput
}

export interface GameStartedPayload {
  gameId: string
  currentTurnPlayerId: string
  opponent: BasicUser
  gameState: MultiplayerGameState
}

export interface GameStateUpdatedPayload {
  gameId: string
  gameState: MultiplayerGameState
}

export interface GameOpponentStatusPayload {
  gameId: string
  status: 'away' | 'returned'
  graceEndsAt?: string
}

export interface GameEndedPayload {
  gameId: string
  reason: GameEndReason
  winnerId?: string | null
  gameState?: MultiplayerGameState
}
