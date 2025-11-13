import { Title, Group, Badge, ActionIcon } from '@mantine/core'
import { IconMenu2 } from '@tabler/icons-react'
import { ColumnsMenu } from './ColumnsMenu'
import type { ColumnDef } from '@tanstack/react-table'

interface TableHeaderProps {
  tableName: string
  columnCount: number
  rowCount: number
  columns: ColumnDef<Record<string, any>>[]
  columnVisibility: Record<string, boolean>
  onVisibilityChange: (visibility: Record<string, boolean>) => void
  onSidebarToggle?: () => void
  isMobile?: boolean
  isTablet?: boolean
}

export function TableHeader({
  tableName,
  columnCount,
  rowCount,
  columns,
  columnVisibility,
  onVisibilityChange,
  onSidebarToggle,
  isMobile = false,
  isTablet = false,
}: TableHeaderProps) {
  return (
    <Group justify="space-between" align="center" wrap="wrap" gap="sm">
      <Group gap="xs" style={{ flex: 1, minWidth: 0 }}>
        {(isMobile || isTablet) && onSidebarToggle && (
          <ActionIcon
            variant="subtle"
            onClick={onSidebarToggle}
            size="lg"
            style={{ flexShrink: 0 }}
          >
            <IconMenu2 size={20} />
          </ActionIcon>
        )}
        <Title
          order={isMobile ? 3 : 2}
          fw={600}
          c="gray.9"
          style={{
            fontFamily: 'system-ui, -apple-system, sans-serif',
            maxWidth: isMobile ? 200 : isTablet ? 250 : 350,
            whiteSpace: 'nowrap',
            textOverflow: 'ellipsis',
            overflow: 'hidden',
            flexShrink: 0,
          }}
          title={tableName}
        >
          {tableName}
        </Title>
        <Badge
          size={isMobile ? "xs" : "sm"}
          variant="dot"
          color="gray"
          style={{
            fontWeight: 500,
            textTransform: 'none',
            letterSpacing: '0.01em',
            flexShrink: 0,
          }}
        >
          {columnCount} column{columnCount === 1 ? '' : 's'}
        </Badge>
        {!isMobile && (
          <ColumnsMenu
            columns={columns}
            columnVisibility={columnVisibility}
            onVisibilityChange={onVisibilityChange}
          />
        )}
      </Group>
      <Badge
        size={isMobile ? "sm" : "md"}
        variant="filled"
        color="blue"
        style={{
          fontWeight: 600,
          textTransform: 'none',
          letterSpacing: '0.01em',
          flexShrink: 0,
        }}
      >
        {rowCount.toLocaleString()} row{rowCount === 1 ? '' : 's'}
      </Badge>
    </Group>
  )
}

