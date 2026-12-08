import * as pixelIcons from '@pablo-v/pixel-icons';
import { CopyButton, EmptyState, Field, Input, SearchIcon, SegmentedControl } from '@pablo-v/react';
import { useDeferredValue, useState } from 'react';

const icons = Object.entries(pixelIcons)
  .filter((entry): entry is [string, pixelIcons.PixelIcon] => /^[A-Z].*Icon$/.test(entry[0]))
  .map(([name, Icon]) => ({ name, Icon, words: name.replace(/Icon$/, '').toLowerCase() }));

const sizes = ['16', '32', '48'];

export function IconExplorer() {
  const [query, setQuery] = useState('');
  const [size, setSize] = useState('32');
  const [selected, setSelected] = useState(icons[0]?.name ?? '');
  const deferred = useDeferredValue(query.trim().toLowerCase());
  const matches = icons.filter((icon) => icon.words.includes(deferred));
  const current = icons.find((icon) => icon.name === selected) ?? icons[0];
  const snippet = current
    ? `import { ${current.name} } from '@pablo-v/pixel-icons';\n\n<${current.name} size={${size}} />`
    : '';

  return (
    <div className="icons">
      <div className="icons__toolbar">
        <Field label="Search icons">
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            prefix={<SearchIcon />}
            placeholder="arrow, git, bell…"
          />
        </Field>
        <div className="pxl-field">
          <span id="icons-size-label" className="pxl-field__label">
            Size
          </span>
          <SegmentedControl
            aria-labelledby="icons-size-label"
            options={sizes.map((value) => ({ value, label: `${value}px` }))}
            value={size}
            onValueChange={setSize}
            size="sm"
          />
        </div>
        <p className="icons__count" role="status">
          {matches.length} of {icons.length} icons
        </p>
      </div>
      <div className="icons__body">
        {matches.length === 0 ? (
          <EmptyState
            bordered
            icon={<SearchIcon />}
            headingLevel={3}
            title="No icons match"
            description="Try a shorter word, like arrow or file."
          />
        ) : (
          <ul className="icons__grid" aria-label="Icons">
            {matches.map(({ name, Icon }) => (
              <li key={name}>
                <button
                  type="button"
                  className="icons__item"
                  aria-pressed={name === current?.name}
                  onClick={() => setSelected(name)}
                >
                  <Icon size={Number(size)} />
                  <span className="icons__name">{name.replace(/Icon$/, '')}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {current && (
          <aside className="icons__detail" aria-label="Selected icon">
            <current.Icon size={96} />
            <p className="icons__title">{current.name}</p>
            <pre className="icons__snippet" translate="no">
              <code>{snippet}</code>
            </pre>
            <CopyButton value={snippet} size="sm" variant="secondary" copiedLabel="Copied">
              Copy code
            </CopyButton>
          </aside>
        )}
      </div>
    </div>
  );
}
