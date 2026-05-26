import { mutation, query, internalMutation } from './_generated/server'
import { v } from 'convex/values'
import { checkAuth } from './authFns'
import { type Id } from './_generated/dataModel'
import { internal } from './_generated/api'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const scheduledInternal = (internal as any).scheduledQueries

export const createScheduledQuery = mutation({
  args: {
    name: v.string(),
    query: v.string(),
    tableName: v.string(),
    intervalMs: v.number(),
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

    const now = Date.now()
    const id = await ctx.db.insert('scheduledQueries', {
      name: args.name,
      query: args.query,
      tableName: args.tableName,
      userId,
      userName,
      intervalMs: args.intervalMs,
      enabled: true,
      createdAt: now,
      updatedAt: now,
    })

    // Schedule the first execution
    const scheduledId = await ctx.scheduler.runAfter(
      args.intervalMs,
      scheduledInternal.executeScheduledQuery,
      { scheduledQueryId: id },
    )

    await ctx.db.patch(id, { nextScheduledId: scheduledId as unknown as string })

    return { id }
  },
})

export const listScheduledQueries = query({
  args: {
    tableName: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await checkAuth(ctx)

    if (args.tableName) {
      return await ctx.db
        .query('scheduledQueries')
        .withIndex('by_tableName', (q) => q.eq('tableName', args.tableName!))
        .filter((q) => q.eq(q.field('userId'), userId))
        .collect()
    }

    return await ctx.db
      .query('scheduledQueries')
      .withIndex('by_userId', (q) => q.eq('userId', userId))
      .collect()
  },
})

export const toggleScheduledQuery = mutation({
  args: {
    id: v.id('scheduledQueries'),
    enabled: v.boolean(),
  },
  handler: async (ctx, args) => {
    const userId = await checkAuth(ctx)
    const sq = await ctx.db.get(args.id)
    if (!sq) throw new Error('Scheduled query not found')
    if (sq.userId !== userId) throw new Error('Not authorized')

    await ctx.db.patch(args.id, {
      enabled: args.enabled,
      updatedAt: Date.now(),
    })

    if (args.enabled) {
      // Re-schedule
      const scheduledId = await ctx.scheduler.runAfter(
        sq.intervalMs,
        scheduledInternal.executeScheduledQuery,
        { scheduledQueryId: args.id },
      )
      await ctx.db.patch(args.id, {
        nextScheduledId: scheduledId as unknown as string,
      })
    }

    return { success: true }
  },
})

export const deleteScheduledQuery = mutation({
  args: {
    id: v.id('scheduledQueries'),
  },
  handler: async (ctx, args) => {
    const userId = await checkAuth(ctx)
    const sq = await ctx.db.get(args.id)
    if (!sq) throw new Error('Scheduled query not found')
    if (sq.userId !== userId) throw new Error('Not authorized')

    await ctx.db.delete(args.id)
    return { success: true }
  },
})

export const executeScheduledQuery = internalMutation({
  args: {
    scheduledQueryId: v.id('scheduledQueries'),
  },
  handler: async (ctx, args) => {
    const sq = await ctx.db.get(args.scheduledQueryId)
    if (!sq || !sq.enabled) return

    // Record that execution was triggered (actual DuckDB query runs client-side)
    await ctx.db.patch(args.scheduledQueryId, {
      lastRunAt: Date.now(),
      lastRunSuccess: true,
      updatedAt: Date.now(),
    })

    // Create a notification
    let userName: string | undefined
    try {
      const user = await ctx.db.get(sq.userId as Id<'users'>)
      if (user) userName = user.name
    } catch {
      // continue
    }

    await ctx.db.insert('notifications', {
      tableName: sq.tableName,
      userId: sq.userId,
      userName,
      type: 'query',
      message: `Scheduled query "${sq.name}" executed`,
      metadata: { query: sq.query, scheduled: true },
      createdAt: Date.now(),
    })

    // Schedule the next execution
    const scheduledId = await ctx.scheduler.runAfter(
      sq.intervalMs,
      scheduledInternal.executeScheduledQuery,
      { scheduledQueryId: args.scheduledQueryId },
    )

    await ctx.db.patch(args.scheduledQueryId, {
      nextScheduledId: scheduledId as unknown as string,
    })
  },
})

export const updateLastRunResult = mutation({
  args: {
    id: v.id('scheduledQueries'),
    success: v.boolean(),
    error: v.optional(v.string()),
    rowCount: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await checkAuth(ctx)
    const sq = await ctx.db.get(args.id)
    if (!sq) throw new Error('Scheduled query not found')
    if (sq.userId !== userId) throw new Error('Not authorized')

    await ctx.db.patch(args.id, {
      lastRunSuccess: args.success,
      lastRunError: args.error,
      lastRunRowCount: args.rowCount,
      lastRunAt: Date.now(),
      updatedAt: Date.now(),
    })
  },
})
