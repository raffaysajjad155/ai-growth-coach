import axios from 'axios'
import { tracked } from './requests'

export const API_BASE = (
  import.meta.env.VITE_API_BASE || 'https://ai-growth-coach.onrender.com'
).replace(/\/+$/, '')
const http = axios.create({ baseURL: API_BASE, timeout: 90_000 })
export type Id = string | number
export interface FeedbackData {
  what_is_wrong: string
  why_it_is_wrong: string
  how_to_fix: string
  concept_to_study: string
}
export interface SubmitResponse {
  feedback_result:
    | { status: 'success'; data: FeedbackData }
    | { status: 'parsing_failed'; raw: string | null }
  stored_row_id: Id | null
}
export interface Submission {
  id: Id
  language: string
  code: string
  feedback_json: FeedbackData | { error: string }
  created_at: string
}
export interface CommunitySubmission extends Submission {
  member_id: string
}
export interface PatternCounts {
  status: 'done'
  flagged: Record<string, number>
  all_counts: Record<string, number>
}
export interface PatternPending {
  status: 'not_enough_data'
  count: number
}
export type PatternResponse = PatternCounts | PatternPending
export interface CommentRow {
  id: Id
  submission_id: Id
  author_id: string
  comment_text: string
  created_at: string
}
export type Vote = 'up' | 'down'
export interface VoteRow {
  id?: Id
  submission_id: Id
  voter_id: string
  vote_type: Vote
}
export interface EmptyReport {
  status: 'no_data'
  member_id: string
}
export interface GrowthReport {
  status: 'done'
  member_id: string
  total_submissions: number
  category_breakdown: Record<string, number>
  timeline: { date: string; category: string }[]
  improvement_score: number
  weak_categories: string[]
  recommended_resources: string[]
  generated_at: string
}
export type ReportResponse = EmptyReport | GrowthReport
export interface MentorMember {
  member_id: string
  last_active: string
  total_submissions: number
}
export interface MentorResponse {
  members: MentorMember[]
}
export type SubmissionsResponse = Submission[]
export type CommunityResponse = CommunitySubmission[]
export type CommentsResponse = CommentRow[]
export type AddCommentResponse = CommentRow[]
export type VoteResponse = VoteRow[]
async function get<T>(path: string, signal?: AbortSignal) {
  return (await tracked(http.get<T>(path, { signal }))).data
}
async function post<T>(path: string, payload: object) {
  return (await tracked(http.post<T>(path, payload))).data
}
export const submitCode = (code: string, language: string, member_id: string) =>
  post<SubmitResponse>('/submit', { code, language, member_id })
export const submissions = (id: string, signal?: AbortSignal) =>
  get<SubmissionsResponse>('/submissions/' + encodeURIComponent(id), signal)
export const patterns = (id: string, signal?: AbortSignal) =>
  get<PatternResponse>('/check-patterns/' + encodeURIComponent(id), signal)
export const community = (signal?: AbortSignal) =>
  get<CommunityResponse>('/all-submissions', signal)
export const comments = (id: Id, signal?: AbortSignal) =>
  get<CommentsResponse>('/comments/' + encodeURIComponent(id), signal)
export const addComment = (
  submission_id: Id,
  author_id: string,
  comment_text: string,
) =>
  post<AddCommentResponse>('/comment', {
    submission_id,
    author_id,
    comment_text,
  })
export const vote = (submission_id: Id, voter_id: string, vote_type: Vote) =>
  post<VoteResponse>('/vote', { submission_id, voter_id, vote_type })
export const report = (id: string, signal?: AbortSignal) =>
  get<ReportResponse>('/report/' + encodeURIComponent(id), signal)
export const mentors = (signal?: AbortSignal) =>
  get<MentorResponse>('/mentor-dashboard', signal)

export interface HealthResponse {
  status: string
  message: string
}
export const wakeBackend = () => get<HealthResponse>('/')
