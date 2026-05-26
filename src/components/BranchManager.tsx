import { useState } from 'react'
import {
  Box,
  Button,
  Group,
  Text,
  TextInput,
  Badge,
  Stack,
  Paper,
  ActionIcon,
  Tooltip,
  Modal,
  Textarea,
  ScrollArea,
} from '@mantine/core'
import {
  IconGitBranch,
  IconGitMerge,
  IconTrash,
  IconPlus,
  IconArrowRight,
} from '@tabler/icons-react'
import { useQuery, useMutation } from 'convex/react'
import { api } from '@/convex/_generated/api'
import {
  createBranchTable,
  mergeBranchTable,
  deleteBranchTable,
} from '~/utils/duckdb'
import type { Id } from '@/convex/_generated/dataModel'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const branchesApi = (api as any).branches

interface BranchManagerProps {
  tableName: string
  currentBranch: string | null
  onSwitchBranch: (branchTable: string | null) => void
  onDataChanged: () => void
}

export function BranchManager({
  tableName,
  currentBranch,
  onSwitchBranch,
  onDataChanged,
}: BranchManagerProps) {
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [branchName, setBranchName] = useState('')
  const [branchDescription, setBranchDescription] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const [isMerging, setIsMerging] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const branches = useQuery(branchesApi.listBranches, {
    sourceTable: tableName,
  })
  const createBranchMutation = useMutation(branchesApi.createBranch)
  const markMerged = useMutation(branchesApi.markBranchMerged)
  const deleteBranchMutation = useMutation(branchesApi.deleteBranch)

  const handleCreateBranch = async () => {
    if (!branchName.trim()) return
    setIsCreating(true)
    setError(null)

    try {
      const result = await createBranchMutation({
        name: branchName.trim(),
        sourceTable: tableName,
        description: branchDescription.trim() || undefined,
      })

      await createBranchTable({
        data: { sourceTable: tableName, branchTable: result.branchTable },
      })

      setBranchName('')
      setBranchDescription('')
      setCreateModalOpen(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create branch')
    } finally {
      setIsCreating(false)
    }
  }

  const handleMergeBranch = async (
    branchId: Id<'branches'>,
    branchTable: string,
  ) => {
    setIsMerging(branchId)
    setError(null)

    try {
      await mergeBranchTable({
        data: { sourceTable: tableName, branchTable },
      })
      await markMerged({ branchId })

      if (currentBranch === branchTable) {
        onSwitchBranch(null)
      }
      onDataChanged()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to merge branch')
    } finally {
      setIsMerging(null)
    }
  }

  const handleDeleteBranch = async (branchId: Id<'branches'>) => {
    setIsDeleting(branchId)
    setError(null)

    try {
      const result = await deleteBranchMutation({ branchId })
      await deleteBranchTable({ data: { branchTable: result.branchTable } })

      if (currentBranch === result.branchTable) {
        onSwitchBranch(null)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete branch')
    } finally {
      setIsDeleting(null)
    }
  }

  const isOnBranch = currentBranch !== null

  return (
    <Box>
      <Group justify="space-between" mb="xs">
        <Group gap="xs">
          <IconGitBranch size={16} />
          <Text size="sm" fw={600}>
            Branches
          </Text>
          {isOnBranch && (
            <Badge size="xs" color="orange" variant="light">
              on branch
            </Badge>
          )}
        </Group>
        <Button
          size="xs"
          variant="light"
          leftSection={<IconPlus size={14} />}
          onClick={() => setCreateModalOpen(true)}
        >
          New Branch
        </Button>
      </Group>

      {error && (
        <Text size="xs" c="red" mb="xs">
          {error}
        </Text>
      )}

      <Stack gap="xs">
        {/* Main branch */}
        <Paper
          p="xs"
          withBorder
          style={{
            borderColor: !isOnBranch ? 'var(--mantine-color-blue-4)' : undefined,
            backgroundColor: !isOnBranch
              ? 'var(--mantine-color-blue-0)'
              : undefined,
          }}
        >
          <Group justify="space-between">
            <Group gap="xs">
              <Badge size="xs" color="blue" variant="filled">
                main
              </Badge>
              <Text size="xs" c="dimmed">
                {tableName}
              </Text>
            </Group>
            {isOnBranch && (
              <Button
                size="compact-xs"
                variant="subtle"
                onClick={() => onSwitchBranch(null)}
              >
                Switch
              </Button>
            )}
          </Group>
        </Paper>

        {/* Branch list */}
        <ScrollArea.Autosize mah={200}>
          <Stack gap="xs">
            {(branches ?? []).map((branch: any) => (
              <Paper
                key={branch._id}
                p="xs"
                withBorder
                style={{
                  borderColor:
                    currentBranch === branch.branchTable
                      ? 'var(--mantine-color-orange-4)'
                      : undefined,
                  backgroundColor:
                    currentBranch === branch.branchTable
                      ? 'var(--mantine-color-orange-0)'
                      : undefined,
                }}
              >
                <Group justify="space-between" wrap="nowrap">
                  <Box style={{ flex: 1, minWidth: 0 }}>
                    <Group gap="xs">
                      <Badge size="xs" color="orange" variant="light">
                        {branch.name}
                      </Badge>
                      {branch.userName && (
                        <Text size="xs" c="dimmed" truncate>
                          by {branch.userName}
                        </Text>
                      )}
                    </Group>
                    {branch.description && (
                      <Text size="xs" c="dimmed" mt={2} lineClamp={1}>
                        {branch.description}
                      </Text>
                    )}
                  </Box>
                  <Group gap={4} wrap="nowrap">
                    {currentBranch !== branch.branchTable && (
                      <Tooltip label="Switch to branch">
                        <ActionIcon
                          size="xs"
                          variant="subtle"
                          onClick={() => onSwitchBranch(branch.branchTable)}
                        >
                          <IconArrowRight size={12} />
                        </ActionIcon>
                      </Tooltip>
                    )}
                    <Tooltip label="Merge into main">
                      <ActionIcon
                        size="xs"
                        variant="subtle"
                        color="green"
                        loading={isMerging === branch._id}
                        onClick={() =>
                          handleMergeBranch(branch._id, branch.branchTable)
                        }
                      >
                        <IconGitMerge size={12} />
                      </ActionIcon>
                    </Tooltip>
                    <Tooltip label="Delete branch">
                      <ActionIcon
                        size="xs"
                        variant="subtle"
                        color="red"
                        loading={isDeleting === branch._id}
                        onClick={() => handleDeleteBranch(branch._id)}
                      >
                        <IconTrash size={12} />
                      </ActionIcon>
                    </Tooltip>
                  </Group>
                </Group>
              </Paper>
            ))}
          </Stack>
        </ScrollArea.Autosize>

        {(branches ?? []).length === 0 && (
          <Text size="xs" c="dimmed" ta="center" py="xs">
            No branches yet. Create one to experiment with data safely.
          </Text>
        )}
      </Stack>

      {/* Create Branch Modal */}
      <Modal
        opened={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Create Branch"
        size="sm"
      >
        <Stack gap="sm">
          <TextInput
            label="Branch Name"
            placeholder="e.g., experiment-1"
            value={branchName}
            onChange={(e) => setBranchName(e.currentTarget.value)}
            required
          />
          <Textarea
            label="Description"
            placeholder="What are you testing?"
            value={branchDescription}
            onChange={(e) => setBranchDescription(e.currentTarget.value)}
            rows={2}
          />
          <Text size="xs" c="dimmed">
            A copy of <strong>{tableName}</strong> will be created. You can run
            queries on it without affecting the original data.
          </Text>
          <Button
            onClick={handleCreateBranch}
            loading={isCreating}
            disabled={!branchName.trim()}
            leftSection={<IconGitBranch size={16} />}
          >
            Create Branch
          </Button>
        </Stack>
      </Modal>
    </Box>
  )
}
