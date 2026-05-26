import { useState } from 'react'
import {
  Box,
  Button,
  Group,
  Text,
  TextInput,
  Textarea,
  Badge,
  Stack,
  Paper,
  ActionIcon,
  Tooltip,
  Modal,
  CopyButton,
  Switch,
  ScrollArea,
} from '@mantine/core'
import {
  IconFileExport,
  IconShare,
  IconTrash,
  IconPlus,
  IconCheck,
  IconLink,
  IconEye,
  IconEyeOff,
} from '@tabler/icons-react'
import { useQuery, useMutation } from 'convex/react'
import { api } from '@/convex/_generated/api'

import type { ChartItem } from './ChartCanvas'
import type { Insight } from './InsightsPanel'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const reportsApi = (api as any).reports

interface ExportReportProps {
  tableName: string
  charts: ChartItem[]
  insights: Insight[]
  statisticalFindings: any[]
}

function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function ExportReport({
  tableName,
  charts,
  insights,
  statisticalFindings,
}: ExportReportProps) {
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [title, setTitle] = useState(`${tableName} Report`)
  const [description, setDescription] = useState('')
  const [includeCharts, setIncludeCharts] = useState(true)
  const [includeInsights, setIncludeInsights] = useState(true)
  const [includeStats, setIncludeStats] = useState(true)
  const [isCreating, setIsCreating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const reports = useQuery(reportsApi.listReports, { tableName })
  const createReport = useMutation(reportsApi.createReport)
  const toggleVisibility = useMutation(reportsApi.toggleReportVisibility)
  const deleteReport = useMutation(reportsApi.deleteReport)

  const handleCreateReport = async () => {
    if (!title.trim()) return
    setIsCreating(true)
    setError(null)

    try {
      const chartData = includeCharts
        ? charts.map((c) => ({
            title: c.config.title,
            type: c.config.type,
            query: c.config.query,
            config: {
              dataKey: c.config.dataKey,
              xAxisKey: c.config.xAxisKey,
              yAxisKey: c.config.yAxisKey,
              series: c.config.series,
              data: c.config.data,
            },
          }))
        : undefined

      const insightData = includeInsights && insights.length > 0
        ? insights
        : undefined

      const statsData = includeStats && statisticalFindings.length > 0
        ? statisticalFindings
        : undefined

      await createReport({
        title: title.trim(),
        tableName,
        description: description.trim() || undefined,
        isPublic: true,
        charts: chartData,
        insights: insightData,
        statisticalFindings: statsData,
      })

      setTitle(`${tableName} Report`)
      setDescription('')
      setCreateModalOpen(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create report')
    } finally {
      setIsCreating(false)
    }
  }

  const getShareUrl = (shareToken: string) => {
    const baseUrl = typeof window !== 'undefined' ? window.location.origin : ''
    return `${baseUrl}/report/${shareToken}`
  }

  return (
    <Box>
      <Group justify="space-between" mb="sm">
        <Group gap="xs">
          <IconFileExport size={16} />
          <Text size="sm" fw={600}>
            Reports
          </Text>
          {(reports ?? []).length > 0 && (
            <Badge size="xs" color="violet" variant="light">
              {reports!.length}
            </Badge>
          )}
        </Group>
        <Button
          size="xs"
          variant="light"
          color="violet"
          leftSection={<IconPlus size={14} />}
          onClick={() => setCreateModalOpen(true)}
        >
          Export
        </Button>
      </Group>

      {error && (
        <Text size="xs" c="red" mb="xs">
          {error}
        </Text>
      )}

      <ScrollArea.Autosize mah={250}>
        <Stack gap="xs">
          {(reports ?? []).map((report: any) => (
            <Paper key={report._id} p="xs" withBorder>
              <Group justify="space-between" wrap="nowrap">
                <Box style={{ flex: 1, minWidth: 0 }}>
                  <Group gap="xs" mb={2}>
                    <Text size="sm" fw={500} truncate>
                      {report.title}
                    </Text>
                    <Badge
                      size="xs"
                      color={report.isPublic ? 'green' : 'gray'}
                      variant="light"
                    >
                      {report.isPublic ? 'public' : 'private'}
                    </Badge>
                  </Group>
                  <Text size="xs" c="dimmed">
                    {formatDate(report.createdAt)}
                  </Text>
                  {report.description && (
                    <Text size="xs" c="dimmed" lineClamp={1} mt={2}>
                      {report.description}
                    </Text>
                  )}
                  <Group gap="xs" mt={4}>
                    {report.charts && report.charts.length > 0 && (
                      <Badge size="xs" variant="dot" color="blue">
                        {report.charts.length} chart
                        {report.charts.length !== 1 ? 's' : ''}
                      </Badge>
                    )}
                    {report.insights && report.insights.length > 0 && (
                      <Badge size="xs" variant="dot" color="violet">
                        {report.insights.length} insight
                        {report.insights.length !== 1 ? 's' : ''}
                      </Badge>
                    )}
                  </Group>
                </Box>
                <Group gap={4} wrap="nowrap">
                  <CopyButton value={getShareUrl(report.shareToken)}>
                    {({ copied, copy }) => (
                      <Tooltip
                        label={copied ? 'Copied!' : 'Copy share link'}
                      >
                        <ActionIcon
                          size="xs"
                          variant="subtle"
                          color={copied ? 'green' : 'blue'}
                          onClick={copy}
                        >
                          {copied ? (
                            <IconCheck size={12} />
                          ) : (
                            <IconLink size={12} />
                          )}
                        </ActionIcon>
                      </Tooltip>
                    )}
                  </CopyButton>
                  <Tooltip
                    label={report.isPublic ? 'Make private' : 'Make public'}
                  >
                    <ActionIcon
                      size="xs"
                      variant="subtle"
                      onClick={() =>
                        toggleVisibility({
                          reportId: report._id,
                          isPublic: !report.isPublic,
                        })
                      }
                    >
                      {report.isPublic ? (
                        <IconEye size={12} />
                      ) : (
                        <IconEyeOff size={12} />
                      )}
                    </ActionIcon>
                  </Tooltip>
                  <Tooltip label="Delete report">
                    <ActionIcon
                      size="xs"
                      variant="subtle"
                      color="red"
                      onClick={() => deleteReport({ reportId: report._id })}
                    >
                      <IconTrash size={12} />
                    </ActionIcon>
                  </Tooltip>
                </Group>
              </Group>
            </Paper>
          ))}

          {(reports ?? []).length === 0 && (
            <Text size="xs" c="dimmed" ta="center" py="sm">
              No reports yet. Export your analysis to share with your team.
            </Text>
          )}
        </Stack>
      </ScrollArea.Autosize>

      {/* Create Report Modal */}
      <Modal
        opened={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Export Report"
        size="md"
      >
        <Stack gap="sm">
          <TextInput
            label="Report Title"
            placeholder="e.g., Q3 Revenue Analysis"
            value={title}
            onChange={(e) => setTitle(e.currentTarget.value)}
            required
          />
          <Textarea
            label="Description"
            placeholder="Summary of this report..."
            value={description}
            onChange={(e) => setDescription(e.currentTarget.value)}
            rows={2}
          />

          <Text size="sm" fw={500}>
            Include in Report
          </Text>
          <Stack gap="xs">
            <Switch
              label={`Charts (${charts.length})`}
              checked={includeCharts}
              onChange={(e) => setIncludeCharts(e.currentTarget.checked)}
              disabled={charts.length === 0}
            />
            <Switch
              label={`Insights (${insights.length})`}
              checked={includeInsights}
              onChange={(e) => setIncludeInsights(e.currentTarget.checked)}
              disabled={insights.length === 0}
            />
            <Switch
              label={`Statistical Findings (${statisticalFindings.length})`}
              checked={includeStats}
              onChange={(e) => setIncludeStats(e.currentTarget.checked)}
              disabled={statisticalFindings.length === 0}
            />
          </Stack>

          <Text size="xs" c="dimmed">
            A shareable link will be generated. You can toggle visibility
            anytime.
          </Text>
          <Button
            onClick={handleCreateReport}
            loading={isCreating}
            disabled={!title.trim()}
            leftSection={<IconShare size={16} />}
            color="violet"
          >
            Create & Share Report
          </Button>
        </Stack>
      </Modal>
    </Box>
  )
}
