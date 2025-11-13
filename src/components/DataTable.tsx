import { Table, ScrollArea, Text } from '@mantine/core'
import { flexRender, type Table as ReactTable } from '@tanstack/react-table'

interface DataTableProps {
  table: ReactTable<Record<string, any>>
  visibleColumnsCount: number
  isMobile?: boolean
  isTablet?: boolean
}

export function DataTable({
  table,
  visibleColumnsCount,
  isMobile = false,
  isTablet = false,
}: DataTableProps) {

  return (
    <ScrollArea
      type="auto"
      offsetScrollbars
      style={{
        maxHeight: isMobile
          ? 'calc(100vh - 400px)'
          : isTablet
            ? 'calc(100vh - 350px)'
            : 'calc(100vh - 265px)',
        minHeight: isMobile ? 200 : 300,
        borderRadius: 8,
        background: 'white',
        overflow: 'auto',
        border: '1px solid rgba(0, 0, 0, 0.06)',
      }}
      scrollbarSize={10}
      scrollHideDelay={300}
      h="100%"
      w="100%"
    >
      <ScrollArea
        type="auto"
        offsetScrollbars
        scrollHideDelay={300}
        style={{
          minWidth: isMobile
            ? '100%'
            : Math.max(960, visibleColumnsCount * 160),
          width: '100%',
          overflowX: 'auto',
        }}
        scrollbarSize={8}
        h="100%"
      >
        <Table
          striped
          highlightOnHover
          withColumnBorders
          verticalSpacing={isMobile ? 'xs' : 'sm'}
          horizontalSpacing={isMobile ? 'xs' : 'sm'}
          style={{
            borderCollapse: 'separate',
            tableLayout: 'auto',
            minWidth:
              visibleColumnsCount < 8 || isMobile
                ? undefined
                : visibleColumnsCount * 140,
            maxWidth: 2600,
          }}
          styles={{
            thead: {
              backgroundColor: 'rgba(0, 0, 0, 0.02)',
              borderBottom: '2px solid rgba(0, 0, 0, 0.08)',
              zIndex: 2,
              top: 0,
              position: 'sticky',
            },
            th: {
              padding: isMobile ? '6px 8px' : '8px 10px',
              borderBottom: '1px solid rgba(0, 0, 0, 0.06)',
              backgroundColor: 'rgba(250,250,250,0.95)',
              overflow: 'hidden',
              whiteSpace: 'nowrap',
              position: 'sticky',
              top: 0,
              fontSize: isMobile ? 11 : 12,
              maxWidth: isMobile ? 150 : isTablet ? 200 : 300,
              fontWeight: 600,
            },
            td: {
              padding: isMobile ? '6px 8px' : '7px 10px',
              borderBottom: '1px solid rgba(0, 0, 0, 0.04)',
              fontSize: isMobile ? 11 : 12,
              maxWidth: isMobile ? 150 : isTablet ? 200 : 300,
            },
            tr: {
              '&:hover': {
                backgroundColor: 'rgba(0, 0, 0, 0.015)',
              },
            },
          }}
        >
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.length === 0 ? (
              <tr>
                <td colSpan={visibleColumnsCount}>
                  <Text c="dimmed" ta="center" py="md">
                    No data available
                  </Text>
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row) => (
                <tr key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </Table>
      </ScrollArea>
    </ScrollArea>
  )
}

