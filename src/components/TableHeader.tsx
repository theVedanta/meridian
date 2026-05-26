import { Title, Group, Badge, Popover, ActionIcon, Box } from '@mantine/core'
import { IconGitBranch } from '@tabler/icons-react'
import { ColumnsMenu } from './ColumnsMenu'
import { BranchManager } from './BranchManager'
import type { ColumnDef } from '@tanstack/react-table'
import FacePile from '@convex-dev/presence/facepile'
import { api } from '@/convex/_generated/api'
import { useSuspenseQuery } from '@tanstack/react-query'
import { convexQuery } from '@convex-dev/react-query'
import usePresence from '@convex-dev/presence/react'
import { useState } from 'react'

interface TableHeaderProps {
  tableName: string
  columnCount: number
  rowCount: number
  columns: ColumnDef<Record<string, any>>[]
  columnVisibility: Record<string, boolean>
  onVisibilityChange: (visibility: Record<string, boolean>) => void
  currentBranch?: string | null
  onSwitchBranch?: (branchTable: string | null) => void
  onBranchDataChanged?: () => void
}

export function TableHeader({
  tableName,
  columnCount,
  rowCount,
  columns,
  columnVisibility,
  onVisibilityChange,
  currentBranch,
  onSwitchBranch,
  onBranchDataChanged,
}: TableHeaderProps) {
  const user = useSuspenseQuery(convexQuery(api.authFns.currentUser, {}))
  const [branchPopoverOpen, setBranchPopoverOpen] = useState(false)

  // Use table-specific room ID for presence
  const roomId = `table:${tableName}`
  const presenceState = usePresence(
    api.presence,
    roomId,
    user?.data?.userId ?? 'User ' + Math.floor(Math.random() * 10000),
  )

  return (
    <Group justify="space-between" align="center" wrap="nowrap">
      <Group gap="xs">
        <Title
          order={2}
          fw={600}
          c="gray.9"
          style={{
            fontFamily: 'system-ui, -apple-system, sans-serif',
            maxWidth: 350,
            whiteSpace: 'nowrap',
            textOverflow: 'ellipsis',
            overflow: 'hidden',
          }}
          title={tableName}
        >
          {tableName}
        </Title>
        <Badge
          size="sm"
          variant="dot"
          color="gray"
          style={{
            fontWeight: 500,
            textTransform: 'none',
            letterSpacing: '0.01em',
          }}
        >
          {columnCount} column{columnCount === 1 ? '' : 's'}
        </Badge>
        <ColumnsMenu
          columns={columns}
          columnVisibility={columnVisibility}
          onVisibilityChange={onVisibilityChange}
        />
        {currentBranch && (
          <Badge size="sm" color="orange" variant="light">
            branch: {currentBranch.replace(`${tableName}__branch_`, '')}
          </Badge>
        )}
        <Popover
          opened={branchPopoverOpen}
          onChange={setBranchPopoverOpen}
          position="bottom-start"
          width={360}
        >
          <Popover.Target>
            <ActionIcon
              variant="subtle"
              size="sm"
              onClick={() => setBranchPopoverOpen((o) => !o)}
            >
              <IconGitBranch size={16} />
            </ActionIcon>
          </Popover.Target>
          <Popover.Dropdown>
            <Box p="xs">
              <BranchManager
                tableName={tableName}
                currentBranch={currentBranch ?? null}
                onSwitchBranch={onSwitchBranch ?? (() => {})}
                onDataChanged={onBranchDataChanged ?? (() => {})}
              />
            </Box>
          </Popover.Dropdown>
        </Popover>
      </Group>

      <Group gap={20}>
        <FacePile presenceState={presenceState ?? []} />
        <Badge
          size="md"
          variant="filled"
          color="blue"
          style={{
            fontWeight: 600,
            textTransform: 'none',
            letterSpacing: '0.01em',
          }}
        >
          {rowCount.toLocaleString()} row{rowCount === 1 ? '' : 's'}
        </Badge>
      </Group>
    </Group>
  )
}

