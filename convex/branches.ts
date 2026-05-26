import { mutation, query } from './_generated/server'
import { v } from 'convex/values'
import { getAuthUserId } from '@convex-dev/auth/server'
import { checkAuth } from './authFns'
import { type Id } from './_generated/dataModel'

export const createBranch = mutation({
  args: {
    name: v.string(),
    sourceTable: v.string(),
    description: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await checkAuth(ctx)

    const sanitizedName = args.name.replace(/[^a-zA-Z0-9_-]/g, '_')
    const branchTable = `${args.sourceTable}__branch_${sanitizedName}`

    const existing = await ctx.db
      .query('branches')
      .withIndex('by_sourceTable_status', (q) =>
        q.eq('sourceTable', args.sourceTable).eq('status', 'active'),
      )
      .collect()

    if (existing.some((b) => b.name === sanitizedName)) {
      throw new Error(`Branch "${sanitizedName}" already exists for this table`)
    }

    let userName: string | undefined
    try {
      const user = await ctx.db.get(userId as Id<'users'>)
      if (user) userName = user.name
    } catch {
      // continue without name
    }

    const now = Date.now()
    const branchId = await ctx.db.insert('branches', {
      name: sanitizedName,
      sourceTable: args.sourceTable,
      branchTable,
      userId,
      userName,
      status: 'active',
      createdAt: now,
      updatedAt: now,
      description: args.description,
    })

    return { branchId, branchTable, name: sanitizedName }
  },
})

export const listBranches = query({
  args: {
    sourceTable: v.string(),
  },
  handler: async (ctx, args) => {
    await checkAuth(ctx)

    return await ctx.db
      .query('branches')
      .withIndex('by_sourceTable_status', (q) =>
        q.eq('sourceTable', args.sourceTable).eq('status', 'active'),
      )
      .collect()
  },
})

export const getBranch = query({
  args: {
    branchId: v.id('branches'),
  },
  handler: async (ctx, args) => {
    await checkAuth(ctx)
    return await ctx.db.get(args.branchId)
  },
})

export const markBranchMerged = mutation({
  args: {
    branchId: v.id('branches'),
  },
  handler: async (ctx, args) => {
    const userId = await checkAuth(ctx)
    const branch = await ctx.db.get(args.branchId)
    if (!branch) throw new Error('Branch not found')
    if (branch.userId !== userId) throw new Error('Not authorized')
    if (branch.status !== 'active') throw new Error('Branch is not active')

    await ctx.db.patch(args.branchId, {
      status: 'merged',
      mergedAt: Date.now(),
      updatedAt: Date.now(),
    })

    return { success: true }
  },
})

export const deleteBranch = mutation({
  args: {
    branchId: v.id('branches'),
  },
  handler: async (ctx, args) => {
    const userId = await checkAuth(ctx)
    const branch = await ctx.db.get(args.branchId)
    if (!branch) throw new Error('Branch not found')
    if (branch.userId !== userId) throw new Error('Not authorized')

    await ctx.db.patch(args.branchId, {
      status: 'deleted',
      updatedAt: Date.now(),
    })

    return { success: true, branchTable: branch.branchTable }
  },
})
