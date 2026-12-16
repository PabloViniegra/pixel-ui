import {
  Alert,
  Button,
  Checkbox,
  Dropdown,
  EmptyState,
  GridIcon,
  MenuItem,
  MenuSeparator,
  MoreIcon,
  Pagination,
  Popover,
  SearchInput,
  Skeleton,
  Stack,
  StatusIndicator,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  type TableSortDirection,
  Text,
} from '@pablo-v/react';
import {
  columnVisibilityFeature,
  createColumnHelper,
  type PaginationState,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  type SortingState,
  tableFeatures,
  useTable,
} from '@tanstack/react-table';
import { useEffect, useState } from 'react';

export interface Member {
  id: string;
  name: string;
  email: string;
  role: 'Owner' | 'Admin' | 'Member';
  status: 'active' | 'invited' | 'suspended';
  lastActive: string;
}

export interface MemberQuery {
  pageIndex: number;
  pageSize: number;
  sorting: SortingState;
  search: string;
}

export interface MemberPage {
  rows: Member[];
  total: number;
}

// The server sorts and paginates, so no client row models are registered.
const features = tableFeatures({
  rowSortingFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  columnVisibilityFeature,
});

const statusTone = { active: 'success', invited: 'accent', suspended: 'danger' } as const;
const noRows: Member[] = [];

const helper = createColumnHelper<typeof features, Member>();
const columns = helper.columns([
  helper.display({
    id: 'select',
    enableHiding: false,
    header: ({ table }) => (
      <Checkbox
        aria-label="Select all members on this page"
        checked={table.getIsAllPageRowsSelected()}
        indeterminate={table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected()}
        onChange={table.getToggleAllPageRowsSelectedHandler()}
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        aria-label={`Select ${row.original.name}`}
        checked={row.getIsSelected()}
        onChange={row.getToggleSelectedHandler()}
      />
    ),
  }),
  helper.accessor('name', { header: 'Name', enableHiding: false }),
  helper.accessor('email', { header: 'Email' }),
  helper.accessor('role', { header: 'Role' }),
  helper.accessor('status', {
    header: 'Status',
    cell: (info) => (
      <StatusIndicator tone={statusTone[info.getValue()]}>{info.getValue()}</StatusIndicator>
    ),
  }),
  helper.accessor('lastActive', { header: 'Last active', enableSorting: false }),
  helper.display({ id: 'actions', enableHiding: false, header: 'Actions' }),
]);

const toDirection = (sorted: false | 'asc' | 'desc'): TableSortDirection =>
  sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : 'none';

export function MembersGrid({
  fetchMembers,
  onRemove,
  onChangeRole,
}: {
  fetchMembers: (query: MemberQuery, signal: AbortSignal) => Promise<MemberPage>;
  onRemove: (ids: string[]) => void;
  onChangeRole: (member: Member) => void;
}) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState<MemberPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    // Aborting on every change drops responses that arrive out of order.
    const controller = new AbortController();
    setLoading(true);
    setFailed(false);
    fetchMembers({ ...pagination, sorting, search }, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setPage(result);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [fetchMembers, pagination, sorting, search, attempt]);

  const table = useTable({
    features,
    columns,
    data: page?.rows ?? noRows,
    getRowId: (member) => member.id,
    manualSorting: true,
    manualPagination: true,
    rowCount: page?.total ?? 0,
    state: { sorting, pagination },
    onSortingChange: (updater) => {
      setSorting(updater);
      setPagination((p) => ({ ...p, pageIndex: 0 }));
    },
    onPaginationChange: setPagination,
  });

  const selectedIds = Object.keys(table.state.rowSelection);
  const visibleColumns = table.getVisibleLeafColumns().length;
  const rows = table.getRowModel().rows;

  return (
    <Stack gap={4}>
      <Stack direction="row" justify="between" align="center" wrap gap={3}>
        <SearchInput
          aria-label="Search members"
          placeholder="Search by name or email"
          value={search}
          onValueChange={(value) => {
            setSearch(value);
            setPagination((p) => ({ ...p, pageIndex: 0 }));
          }}
        />
        <Stack direction="row" align="center" gap={2}>
          {selectedIds.length > 0 && (
            <Button
              variant="danger"
              size="sm"
              onClick={() => {
                onRemove(selectedIds);
                table.resetRowSelection();
              }}
            >
              Remove {selectedIds.length} selected
            </Button>
          )}
          <Popover
            label="Visible columns"
            align="end"
            trigger={
              <Button variant="secondary" size="sm" iconStart={<GridIcon />}>
                Columns
              </Button>
            }
          >
            <Stack gap={2}>
              {table
                .getAllLeafColumns()
                .filter((column) => column.getCanHide())
                .map((column) => (
                  <Checkbox
                    key={column.id}
                    label={String(column.columnDef.header)}
                    checked={column.getIsVisible()}
                    onChange={column.getToggleVisibilityHandler()}
                  />
                ))}
            </Stack>
          </Popover>
        </Stack>
      </Stack>

      <Text size="sm" tone="muted" aria-live="polite">
        {loading ? 'Loading members…' : `${page?.total ?? 0} members`}
        {selectedIds.length > 0 && `, ${selectedIds.length} selected`}
      </Text>

      {failed && (
        <Alert
          tone="danger"
          title="Members could not be loaded"
          action={
            <Button size="sm" variant="secondary" onClick={() => setAttempt((n) => n + 1)}>
              Retry
            </Button>
          }
        >
          Check your connection and try again.
        </Alert>
      )}

      <Table aria-busy={loading || undefined}>
        <TableCaption>Team members</TableCaption>
        <TableHead>
          {table.getHeaderGroups().map((group) => (
            <TableRow key={group.id}>
              {group.headers.map((header) => {
                const { column } = header;
                return (
                  <TableHeader
                    key={header.id}
                    sort={column.getCanSort() ? toDirection(column.getIsSorted()) : undefined}
                    onSort={column.getCanSort() ? () => column.toggleSorting() : undefined}
                  >
                    {column.id === 'actions' ? (
                      <span className="pxl-visually-hidden">Actions</span>
                    ) : (
                      <table.FlexRender header={header} />
                    )}
                  </TableHeader>
                );
              })}
            </TableRow>
          ))}
        </TableHead>
        <TableBody>
          {page === null &&
            Array.from({ length: pagination.pageSize }, (_, i) => (
              <TableRow key={i}>
                <TableCell colSpan={visibleColumns}>
                  <Skeleton height="1.25rem" />
                </TableCell>
              </TableRow>
            ))}
          {page !== null && rows.length === 0 && (
            <TableRow>
              <TableCell colSpan={visibleColumns}>
                <EmptyState
                  title={search ? 'No members match' : 'No members yet'}
                  description={search ? 'Try another name or email.' : 'Invite your team to start.'}
                  headingLevel={3}
                />
              </TableCell>
            </TableRow>
          )}
          {rows.map((row) => (
            <TableRow key={row.id} selected={row.getIsSelected()}>
              {row.getVisibleCells().map((cell) => (
                <TableCell
                  key={cell.id}
                  align={cell.column.id === 'actions' ? 'end' : undefined}
                  mono={cell.column.id === 'lastActive'}
                >
                  {cell.column.id === 'actions' ? (
                    <Dropdown
                      align="end"
                      trigger={
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={`Actions for ${row.original.name}`}
                          iconStart={<MoreIcon />}
                        />
                      }
                    >
                      <MenuItem onSelect={() => onChangeRole(row.original)}>Change role</MenuItem>
                      <MenuSeparator />
                      <MenuItem tone="danger" onSelect={() => onRemove([row.original.id])}>
                        Remove
                      </MenuItem>
                    </Dropdown>
                  ) : (
                    <table.FlexRender cell={cell} />
                  )}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {table.getPageCount() > 1 && (
        <Pagination
          total={table.getPageCount()}
          page={pagination.pageIndex + 1}
          onPageChange={(next) => table.setPageIndex(next - 1)}
          aria-label="Member pages"
        />
      )}
    </Stack>
  );
}
