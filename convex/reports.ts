import { mutation, query } from './_generated/server'
import { v } from 'convex/values'
import { checkAuth } from './authFns'
import { type Id } from './_generated/dataModel'

function generateShareToken(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789'
  let token = ''
  for (let i = 0; i < 12; i++) {
    token += chars[Math.floor(Math.random() * chars.length)]
  }
  return token
}

export const createReport = mutation({
  args: {
    title: v.string(),
    tableName: v.string(),
    description: v.optional(v.string()),
    isPublic: v.optional(v.boolean()),
    charts: v.optional(
      v.array(
        v.object({
          title: v.string(),
          type: v.string(),
          query: v.optional(v.string()),
          config: v.any(),
        }),
      ),
    ),
    insights: v.optional(
      v.array(
        v.object({
          title: v.string(),
          description: v.string(),
          type: v.string(),
          severity: v.string(),
        }),
      ),
    ),
    queryHistory: v.optional(
      v.array(
        v.object({
          query: v.string(),
          executedAt: v.number(),
          success: v.boolean(),
        }),
      ),
    ),
    statisticalFindings: v.optional(v.any()),
    snapshotData: v.optional(v.any()),
  },
  handler: async (ctx, args) => {
    const userId = await checkAuth(ctx)

    let userName: string | undefined
    try {
      const user = await ctx.db.get(userId as Id<'users'>)
      if (user) userName = user.name
    } catch {
      // continue
    }

    const shareToken = generateShareToken()
    const now = Date.now()

    const reportId = await ctx.db.insert('reports', {
      title: args.title,
      tableName: args.tableName,
      userId,
      userName,
      shareToken,
      isPublic: args.isPublic ?? true,
      description: args.description,
      charts: args.charts,
      insights: args.insights,
      queryHistory: args.queryHistory,
      statisticalFindings: args.statisticalFindings,
      snapshotData: args.snapshotData,
      createdAt: now,
      updatedAt: now,
    })

    return { reportId, shareToken }
  },
})

export const listReports = query({
  args: {
    tableName: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await checkAuth(ctx)

    if (args.tableName) {
      return await ctx.db
        .query('reports')
        .withIndex('by_tableName', (q) => q.eq('tableName', args.tableName!))
        .filter((q) => q.eq(q.field('userId'), userId))
        .order('desc')
        .collect()
    }

    return await ctx.db
      .query('reports')
      .withIndex('by_userId', (q) => q.eq('userId', userId))
      .order('desc')
      .collect()
  },
})

export const getReportByToken = query({
  args: {
    shareToken: v.string(),
  },
  handler: async (ctx, args) => {
    const report = await ctx.db
      .query('reports')
      .withIndex('by_shareToken', (q) => q.eq('shareToken', args.shareToken))
      .first()

    if (!report) return null
    if (!report.isPublic) return null

    return report
  },
})

export const toggleReportVisibility = mutation({
  args: {
    reportId: v.id('reports'),
    isPublic: v.boolean(),
  },
  handler: async (ctx, args) => {
    const userId = await checkAuth(ctx)
    const report = await ctx.db.get(args.reportId)
    if (!report) throw new Error('Report not found')
    if (report.userId !== userId) throw new Error('Not authorized')

    await ctx.db.patch(args.reportId, {
      isPublic: args.isPublic,
      updatedAt: Date.now(),
    })

    return { success: true }
  },
})

export const deleteReport = mutation({
  args: {
    reportId: v.id('reports'),
  },
  handler: async (ctx, args) => {
    const userId = await checkAuth(ctx)
    const report = await ctx.db.get(args.reportId)
    if (!report) throw new Error('Report not found')
    if (report.userId !== userId) throw new Error('Not authorized')

    await ctx.db.delete(args.reportId)
    return { success: true }
  },
})
