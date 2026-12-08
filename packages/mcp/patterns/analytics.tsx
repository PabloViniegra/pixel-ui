import {
  BarChart,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  Grid,
  Heading,
  Heatmap,
  type HeatmapDatum,
  Pagination,
  SearchInput,
  Sparkline,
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
  type UptimeDatum,
  UptimeGrid,
} from '@pablo-v/react';
import { useMemo, useState } from 'react';

interface Stat {
  label: string;
  value: string;
  change: string;
  trend: number[];
  format: (value: number) => string;
}

interface Endpoint {
  route: string;
  requests: number;
  p95: number;
  errorRate: number;
  hourly: number[];
}

interface AnalyticsProps {
  stats: Stat[];
  endpoints: Endpoint[];
  /** One status per day, oldest first, each labelled with its date. */
  uptime: UptimeDatum[];
  /** Requests per hour over the last 7 days: 24 values per day, oldest first. */
  traffic: HeatmapDatum[];
}

type SortKey = 'route' | 'requests' | 'p95' | 'errorRate';

const pageSize = 10;
const number = new Intl.NumberFormat('en');
const percent = new Intl.NumberFormat('en', { style: 'percent', maximumFractionDigits: 1 });

export function Analytics({ stats, endpoints, uptime, traffic }: AnalyticsProps) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<{ key: SortKey; direction: TableSortDirection }>({
    key: 'requests',
    direction: 'descending',
  });
  const [page, setPage] = useState(1);

  const rows = useMemo(() => {
    const matching = endpoints.filter((e) => e.route.toLowerCase().includes(query.toLowerCase()));
    const sign = sort.direction === 'ascending' ? 1 : -1;
    return matching.sort((a, b) => {
      const x = a[sort.key];
      const y = b[sort.key];
      return sign * (typeof x === 'string' ? x.localeCompare(String(y)) : x - Number(y));
    });
  }, [endpoints, query, sort]);

  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const visible = rows.slice((page - 1) * pageSize, page * pageSize);

  const header = (key: SortKey) => ({
    sort: sort.key === key ? sort.direction : ('none' as const),
    onSort: () => {
      setSort({
        key,
        direction: sort.key === key && sort.direction === 'descending' ? 'ascending' : 'descending',
      });
      setPage(1);
    },
  });

  return (
    <Stack as="main" gap={6} style={{ padding: 'var(--pxl-space-8)' }}>
      <Heading level={1} size="xl">
        Analytics
      </Heading>

      <Grid minChildWidth="14rem" gap={4}>
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardHeader>
              <Text size="sm" tone="muted">
                {stat.label}
              </Text>
              <Stack direction="row" align="baseline" gap={2}>
                <Heading level={2} size="lg">
                  {stat.value}
                </Heading>
                <Text size="sm" tone={stat.change.startsWith('-') ? 'danger' : 'success'}>
                  {stat.change}
                </Text>
              </Stack>
            </CardHeader>
            <CardContent>
              <Sparkline
                data={stat.trend}
                label={`${stat.label}, last 24 hours`}
                format={stat.format}
                area
              />
            </CardContent>
          </Card>
        ))}
      </Grid>

      <Grid minChildWidth="20rem" gap={4}>
        <Card>
          <CardHeader>
            <CardTitle>Uptime</CardTitle>
          </CardHeader>
          <CardContent>
            <UptimeGrid label="API, last 90 days" data={uptime} rows={6} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Traffic by hour</CardTitle>
          </CardHeader>
          <CardContent>
            <Heatmap
              label="Requests per hour, last 7 days"
              data={traffic}
              rows={24}
              cellSize={6}
              format={(value) => `${number.format(value)} requests`}
            />
          </CardContent>
        </Card>
      </Grid>

      <Card>
        <CardHeader>
          <Stack direction="row" justify="between" align="center" wrap gap={3}>
            <CardTitle>Endpoints</CardTitle>
            <SearchInput
              aria-label="Filter endpoints"
              placeholder="Filter by route"
              value={query}
              onValueChange={(value) => {
                setQuery(value);
                setPage(1);
              }}
              size="sm"
            />
          </Stack>
        </CardHeader>
        <CardContent>
          {rows.length === 0 ? (
            <EmptyState title="No endpoints match" description={`Nothing matches “${query}”.`} />
          ) : (
            <Stack gap={4}>
              <Table density="compact">
                <TableCaption>Endpoints over the last 24 hours</TableCaption>
                <TableHead>
                  <TableRow>
                    <TableHeader {...header('route')}>Route</TableHeader>
                    <TableHeader align="end" {...header('requests')}>
                      Requests
                    </TableHeader>
                    <TableHeader align="end" {...header('p95')}>
                      p95
                    </TableHeader>
                    <TableHeader align="end" {...header('errorRate')}>
                      Errors
                    </TableHeader>
                    <TableHeader>Traffic</TableHeader>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {visible.map((endpoint) => (
                    <TableRow key={endpoint.route}>
                      <TableCell mono>{endpoint.route}</TableCell>
                      <TableCell align="end" mono>
                        {number.format(endpoint.requests)}
                      </TableCell>
                      <TableCell align="end" mono>
                        {endpoint.p95} ms
                      </TableCell>
                      <TableCell align="end" mono>
                        {percent.format(endpoint.errorRate)}
                      </TableCell>
                      <TableCell>
                        <BarChart
                          data={endpoint.hourly}
                          label={`${endpoint.route} requests per hour`}
                          rows={4}
                          cellSize={3}
                          highlight="max"
                          format={(value) => `${number.format(value)} requests`}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {pageCount > 1 && (
                <Pagination
                  total={pageCount}
                  page={page}
                  onPageChange={setPage}
                  aria-label="Endpoint pages"
                />
              )}
            </Stack>
          )}
        </CardContent>
      </Card>
    </Stack>
  );
}
