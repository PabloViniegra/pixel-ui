import {
  Badge,
  Checkbox,
  EmptyState,
  Pagination,
  SearchInput,
  Stack,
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
  columnFilteringFeature,
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_includesString,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  tableFeatures,
  useTable,
} from '@tanstack/react-table';

interface Invoice {
  id: string;
  customer: string;
  amount: number;
  status: 'paid' | 'open' | 'overdue';
}

const features = tableFeatures({
  rowSortingFeature,
  columnFilteringFeature,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  sortedRowModel: createSortedRowModel(),
  filteredRowModel: createFilteredRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, basic: sortFn_basic },
  filterFns: { includesString: filterFn_includesString },
});

const money = new Intl.NumberFormat('en', { style: 'currency', currency: 'EUR' });
const statusTone = { paid: 'success', open: 'neutral', overdue: 'danger' } as const;
const numeric = new Set(['amount']);

const helper = createColumnHelper<typeof features, Invoice>();
const columns = helper.columns([
  helper.display({
    id: 'select',
    header: ({ table }) => (
      <Checkbox
        aria-label="Select all invoices"
        checked={table.getIsAllRowsSelected()}
        indeterminate={table.getIsSomeRowsSelected() && !table.getIsAllRowsSelected()}
        onChange={table.getToggleAllRowsSelectedHandler()}
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        aria-label={`Select invoice ${row.original.id}`}
        checked={row.getIsSelected()}
        onChange={row.getToggleSelectedHandler()}
      />
    ),
  }),
  helper.accessor('id', { header: 'Invoice' }),
  helper.accessor('customer', { header: 'Customer' }),
  helper.accessor('amount', {
    header: 'Amount',
    cell: (info) => money.format(info.getValue()),
  }),
  helper.accessor('status', {
    header: 'Status',
    cell: (info) => <Badge tone={statusTone[info.getValue()]}>{info.getValue()}</Badge>,
  }),
]);

const toDirection = (sorted: false | 'asc' | 'desc'): TableSortDirection =>
  sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : 'none';

export function InvoiceTable({ data }: { data: Invoice[] }) {
  const table = useTable({
    features,
    columns,
    data,
    initialState: { pagination: { pageIndex: 0, pageSize: 10 } },
    globalFilterFn: 'includesString',
  });

  const { pagination, globalFilter, rowSelection } = table.state;
  const selected = Object.keys(rowSelection).length;
  const rows = table.getRowModel().rows;

  return (
    <Stack gap={4}>
      <Stack direction="row" justify="between" align="center" wrap gap={3}>
        <SearchInput
          aria-label="Search invoices"
          placeholder="Search invoices"
          value={String(globalFilter ?? '')}
          onValueChange={(value) => table.setGlobalFilter(value)}
        />
        <Text size="sm" tone="muted" aria-live="polite">
          {selected > 0 ? `${selected} selected` : `${table.getRowCount()} invoices`}
        </Text>
      </Stack>

      <Table>
        <TableCaption>Invoices</TableCaption>
        <TableHead>
          {table.getHeaderGroups().map((group) => (
            <TableRow key={group.id}>
              {group.headers.map((header) => {
                const { column } = header;
                return (
                  <TableHeader
                    key={header.id}
                    align={numeric.has(column.id) ? 'end' : undefined}
                    sort={column.getCanSort() ? toDirection(column.getIsSorted()) : undefined}
                    onSort={column.getCanSort() ? () => column.toggleSorting() : undefined}
                  >
                    {header.isPlaceholder ? null : <table.FlexRender header={header} />}
                  </TableHeader>
                );
              })}
            </TableRow>
          ))}
        </TableHead>
        <TableBody>
          {rows.length === 0 && (
            <TableRow>
              <TableCell colSpan={columns.length}>
                <EmptyState
                  title="No invoices match"
                  description="Try another customer or invoice number."
                  headingLevel={3}
                />
              </TableCell>
            </TableRow>
          )}
          {rows.map((row) => (
            <TableRow key={row.id} selected={row.getIsSelected()}>
              {row.getAllCells().map((cell) => (
                <TableCell
                  key={cell.id}
                  align={numeric.has(cell.column.id) ? 'end' : undefined}
                  mono={cell.column.id === 'id' || numeric.has(cell.column.id)}
                >
                  <table.FlexRender cell={cell} />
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
          onPageChange={(page) => table.setPageIndex(page - 1)}
          aria-label="Invoice pages"
        />
      )}
    </Stack>
  );
}
