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
  Select,
  Switch,
  ScrollArea,
} from '@mantine/core'
import {
  IconClock,
  IconTrash,
  IconPlus,
  IconPlayerPlay,
} from '@tabler/icons-react'
import { useQuery, useMutation } from 'convex/react'
import { api } from '@/convex/_generated/api'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const scheduledApi = (api as any).scheduledQueries

interface ScheduledQueriesProps {
  tableName: string
}

const INTERVAL_OPTIONS = [
  { value: '60000', label: 'Every minute' },
  { value: '300000', label: 'Every 5 minutes' },
  { value: '900000', label: 'Every 15 minutes' },
  { value: '1800000', label: 'Every 30 minutes' },
  { value: '3600000', label: 'Every hour' },
  { value: '21600000', label: 'Every 6 hours' },
  { value: '43200000', label: 'Every 12 hours' },
  { value: '86400000', label: 'Every day' },
  { value: '604800000', label: 'Every week' },
]

function formatInterval(ms: number): string {
  if (ms < 60000) return `${ms / 1000}s`
  if (ms < 3600000) return `${ms / 60000}m`
  if (ms < 86400000) return `${ms / 3600000}h`
  if (ms < 604800000) return `${ms / 86400000}d`
  return `${ms / 604800000}w`
}

function formatTimeAgo(timestamp: number): string {
  const diff = Date.now() - timestamp
  if (diff < 60000) return 'just now'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
  return `${Math.floor(diff / 86400000)}d ago`
}

export function ScheduledQueries({ tableName }: ScheduledQueriesProps) {
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [name, setName] = useState('')
  const [queryText, setQueryText] = useState(`SELECT * FROM ${tableName}`)
  const [interval, setInterval] = useState('3600000')
  const [isCreating, setIsCreating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const scheduledQueries = useQuery(
    scheduledApi.listScheduledQueries,
    { tableName },
  )
  const createMutation = useMutation(scheduledApi.createScheduledQuery)
  const toggleMutation = useMutation(scheduledApi.toggleScheduledQuery)
  const deleteMutation = useMutation(scheduledApi.deleteScheduledQuery)

  const handleCreate = async () => {
    if (!name.trim() || !queryText.trim()) return
    setIsCreating(true)
    setError(null)

    try {
      await createMutation({
        name: name.trim(),
        query: queryText.trim(),
        tableName,
        intervalMs: parseInt(interval, 10),
      })
      setName('')
      setQueryText(`SELECT * FROM ${tableName}`)
      setInterval('3600000')
      setCreateModalOpen(false)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to create scheduled query',
      )
    } finally {
      setIsCreating(false)
    }
  }

  return (
    <Box>
      <Group justify="space-between" mb="sm">
        <Group gap="xs">
          <IconClock size={16} />
          <Text size="sm" fw={600}>
            Scheduled Queries
          </Text>
          {(scheduledQueries ?? []).length > 0 && (
            <Badge size="xs" color="blue" variant="light">
              {scheduledQueries!.length}
            </Badge>
          )}
        </Group>
        <Button
          size="xs"
          variant="light"
          leftSection={<IconPlus size={14} />}
          onClick={() => setCreateModalOpen(true)}
        >
          Schedule
        </Button>
      </Group>

      {error && (
        <Text size="xs" c="red" mb="xs">
          {error}
        </Text>
      )}

      <ScrollArea.Autosize mah={300}>
        <Stack gap="xs">
          {(scheduledQueries ?? []).map((sq: any) => (
            <Paper key={sq._id} p="xs" withBorder>
              <Group justify="space-between" wrap="nowrap">
                <Box style={{ flex: 1, minWidth: 0 }}>
                  <Group gap="xs" mb={4}>
                    <Text size="sm" fw={500} truncate>
                      {sq.name}
                    </Text>
                    <Badge
                      size="xs"
                      color={sq.enabled ? 'green' : 'gray'}
                      variant="light"
                    >
                      {sq.enabled ? 'active' : 'paused'}
                    </Badge>
                    <Badge size="xs" color="blue" variant="outline">
                      {formatInterval(sq.intervalMs)}
                    </Badge>
                  </Group>
                  <Text
                    size="xs"
                    c="dimmed"
                    style={{ fontFamily: 'monospace' }}
                    lineClamp={1}
                  >
                    {sq.query}
                  </Text>
                  {sq.lastRunAt && (
                    <Group gap="xs" mt={4}>
                      <Text size="xs" c="dimmed">
                        Last run: {formatTimeAgo(sq.lastRunAt)}
                      </Text>
                      {sq.lastRunSuccess !== undefined && (
                        <Badge
                          size="xs"
                          color={sq.lastRunSuccess ? 'green' : 'red'}
                          variant="dot"
                        >
                          {sq.lastRunSuccess ? 'success' : 'failed'}
                        </Badge>
                      )}
                    </Group>
                  )}
                </Box>
                <Group gap={4} wrap="nowrap">
                  <Switch
                    size="xs"
                    checked={sq.enabled}
                    onChange={() =>
                      toggleMutation({ id: sq._id, enabled: !sq.enabled })
                    }
                  />
                  <Tooltip label="Delete">
                    <ActionIcon
                      size="xs"
                      variant="subtle"
                      color="red"
                      onClick={() => deleteMutation({ id: sq._id })}
                    >
                      <IconTrash size={12} />
                    </ActionIcon>
                  </Tooltip>
                </Group>
              </Group>
            </Paper>
          ))}

          {(scheduledQueries ?? []).length === 0 && (
            <Text size="xs" c="dimmed" ta="center" py="sm">
              No scheduled queries. Set up recurring queries to automate your
              analysis.
            </Text>
          )}
        </Stack>
      </ScrollArea.Autosize>

      {/* Create Modal */}
      <Modal
        opened={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Schedule a Recurring Query"
        size="md"
      >
        <Stack gap="sm">
          <TextInput
            label="Name"
            placeholder="e.g., Daily revenue summary"
            value={name}
            onChange={(e) => setName(e.currentTarget.value)}
            required
          />
          <Textarea
            label="SQL Query"
            placeholder={`SELECT * FROM ${tableName}`}
            value={queryText}
            onChange={(e) => setQueryText(e.currentTarget.value)}
            rows={3}
            required
            styles={{ input: { fontFamily: 'monospace', fontSize: 13 } }}
          />
          <Select
            label="Run Interval"
            data={INTERVAL_OPTIONS}
            value={interval}
            onChange={(v) => v && setInterval(v)}
          />
          <Text size="xs" c="dimmed">
            The query will run automatically on the selected interval against{' '}
            <strong>{tableName}</strong>. Results will trigger notifications for
            your team.
          </Text>
          <Button
            onClick={handleCreate}
            loading={isCreating}
            disabled={!name.trim() || !queryText.trim()}
            leftSection={<IconPlayerPlay size={16} />}
          >
            Create Schedule
          </Button>
        </Stack>
      </Modal>
    </Box>
  )
}
