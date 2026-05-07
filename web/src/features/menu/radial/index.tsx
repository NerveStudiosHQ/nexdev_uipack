import { useEffect, useState } from 'react';
import { IconProp } from '@fortawesome/fontawesome-svg-core';
import { useNuiEvent } from '../../../hooks/useNuiEvent';
import { fetchNui } from '../../../utils/fetchNui';
import { isIconUrl } from '../../../utils/isIconUrl';
import ScaleFade from '../../../transitions/ScaleFade';
import type { RadialMenuItem } from '../../../typings';
import { useLocales } from '../../../providers/LocaleProvider';
import LibIcon from '../../../components/LibIcon';

/* ─── Layout constants ──────────────────────────────────────────── */
const VIEW = 500;            // SVG viewBox edge
const CENTER = VIEW / 2;
const DIM = 500;             // rendered px
const HEX_HUB = 42;          // hub hex "radius" (centre → vertex)
const HEX_OUTER = 56;        // outer hex "radius"
const RING_R = 158;          // distance from centre to each outer hex centre

const PAGE = 6;
const calcFont = (t: string) => (t.length > 20 ? 10 : t.length > 15 ? 11 : 12);
const splitText = (t: string, max = 14): string[] => {
  const w = t.split(' ');
  const lines: string[] = [];
  let cur = w[0];
  for (let i = 1; i < w.length; i++) {
    if (cur.length + w[i].length + 1 <= max) cur += ' ' + w[i];
    else { lines.push(cur); cur = w[i]; }
  }
  lines.push(cur);
  return lines;
};

/** Returns SVG points string for a pointy-top hexagon. */
const hexPoints = (cx: number, cy: number, size: number) => {
  const pts: string[] = [];
  for (let i = 0; i < 6; i++) {
    const angle = -Math.PI / 2 + (Math.PI / 3) * i;
    pts.push(`${(cx + size * Math.cos(angle)).toFixed(2)},${(cy + size * Math.sin(angle)).toFixed(2)}`);
  }
  return pts.join(' ');
};

/** Spread `count` items evenly around the centre, clockwise from the top. */
const itemSlots = (count: number) =>
  Array.from({ length: count }, (_, i) => {
    const step = count > 0 ? (2 * Math.PI) / count : 0;
    const a = -Math.PI / 2 + step * i;
    return { x: CENTER + RING_R * Math.cos(a), y: CENTER + RING_R * Math.sin(a) };
  });

const RadialMenu: React.FC = () => {
  const { locale } = useLocales();
  const [visible, setVisible] = useState(false);
  const [items, setItems] = useState<RadialMenuItem[]>([]);
  const [menu, setMenu] = useState<{ items: RadialMenuItem[]; sub?: boolean; page: number }>({ items: [], sub: false, page: 1 });
  const [hovered, setHovered] = useState<number | null>(null);

  const changePage = async (inc?: boolean) => {
    setVisible(false);
    const ok: boolean = await fetchNui('radialTransition');
    if (!ok) return;
    setVisible(true);
    setMenu({ ...menu, page: inc ? menu.page + 1 : menu.page - 1 });
  };

  useEffect(() => {
    if (menu.items.length <= PAGE) return setItems(menu.items);
    const sl = menu.items.slice(PAGE * (menu.page - 1) - (menu.page - 1), PAGE * menu.page - menu.page + 1);
    if (PAGE * menu.page - menu.page + 1 < menu.items.length)
      sl[sl.length - 1] = { icon: 'ellipsis-h', label: locale.ui.more, isMore: true };
    setItems(sl);
  }, [menu.items, menu.page]);

  useNuiEvent('openRadialMenu', async (data: { items: RadialMenuItem[]; sub?: boolean; option?: string } | false) => {
    if (!data) return setVisible(false);
    let p = 1;
    if (data.option) data.items.findIndex((item, i) => item.menu == data.option && (p = Math.floor(i / PAGE) + 1));
    setMenu({ ...data, page: p });
    setVisible(true);
  });
  useNuiEvent('refreshItems', (data: RadialMenuItem[]) => setMenu({ ...menu, items: data }));

  const positions = itemSlots(items.length);
  const totalPages = Math.max(1, Math.ceil(menu.items.length / PAGE));
  const hoveredItem = hovered !== null ? items[hovered] : null;

  return (
    <div
      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-3"
      onContextMenu={async () => {
        if (menu.page > 1) await changePage();
        else if (menu.sub) fetchNui('radialBack');
      }}
    >
      <ScaleFade visible={visible}>
        <div className="relative" style={{ width: DIM, height: DIM }}>
          <svg
            width={DIM}
            height={DIM}
            viewBox={`0 0 ${VIEW} ${VIEW}`}
            style={{ overflow: 'visible', filter: 'drop-shadow(0 14px 32px rgba(0,0,0,0.55))' }}
          >
            <defs>
              {/* Hub fill — bright accent gradient */}
              <linearGradient id="hexHub" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" style={{ stopColor: 'var(--accent-start)' }} />
                <stop offset="50%" style={{ stopColor: 'var(--accent-mid)' }} />
                <stop offset="100%" style={{ stopColor: 'var(--accent-end)' }} />
              </linearGradient>
              {/* Idle outer hex fill — tinted glass plate */}
              <linearGradient id="hexIdle" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" style={{ stopColor: 'rgba(var(--surface-top), 0.78)' }} />
                <stop offset="100%" style={{ stopColor: 'rgba(var(--surface-bottom), 0.86)' }} />
              </linearGradient>
              {/* Hovered outer hex fill — accent-tinted */}
              <linearGradient id="hexHover" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" style={{ stopColor: 'rgba(var(--accent-mid-rgb), 0.32)' }} />
                <stop offset="100%" style={{ stopColor: 'rgba(var(--accent-end-rgb), 0.18)' }} />
              </linearGradient>
            </defs>

            {/* ── WEB MAP ── render before hexes so they cover the line tips */}
            {/* Spokes — centre hub to each outer hex */}
            {positions.map((p, i) => {
              const isH = hovered === i;
              return (
                <line
                  key={`spoke-${i}`}
                  x1={CENTER}
                  y1={CENTER}
                  x2={p.x}
                  y2={p.y}
                  stroke={isH ? 'rgba(var(--accent-mid-rgb), 0.65)' : 'rgba(255, 255, 255, 0.10)'}
                  strokeWidth={isH ? 1.4 : 0.8}
                  style={{ transition: 'stroke 0.2s, stroke-width 0.2s' }}
                />
              );
            })}
            {/* Adjacency ring — dashed perimeter linking neighbouring hexes */}
            {positions.length >= 2 &&
              positions.map((p, i) => {
                const n = positions[(i + 1) % positions.length];
                return (
                  <line
                    key={`adj-${i}`}
                    x1={p.x}
                    y1={p.y}
                    x2={n.x}
                    y2={n.y}
                    stroke="rgba(255, 255, 255, 0.06)"
                    strokeWidth={0.6}
                    strokeDasharray="2 4"
                  />
                );
              })}
            {/* Web nodes at each spoke midpoint */}
            {positions.map((p, i) => {
              const mx = (CENTER + p.x) / 2;
              const my = (CENTER + p.y) / 2;
              const isH = hovered === i;
              return (
                <circle
                  key={`node-${i}`}
                  cx={mx}
                  cy={my}
                  r={isH ? 2.4 : 1.6}
                  fill={isH ? 'var(--accent-mid)' : 'rgba(255, 255, 255, 0.18)'}
                  style={{ transition: 'r 0.2s, fill 0.2s' }}
                />
              );
            })}

            {/* ── OUTER HEXES (item buttons) ── */}
            {items.map((item, index) => {
              const p = positions[index];
              if (!p) return null;
              const isH = hovered === index;
              const lines = splitText(item.label, 14);
              const lineCount = Math.min(lines.length, 2);
              const labelOffsetY = lineCount > 1 ? 14 : 22;
              const iw = Math.min(Math.max(item.iconWidth || 28, 0), 60);
              const ih = Math.min(Math.max(item.iconHeight || 28, 0), 60);

              return (
                <g
                  key={`hex-${index}`}
                  style={{ cursor: 'pointer' }}
                  onClick={async () => {
                    const ci = menu.page === 1 ? index : PAGE * (menu.page - 1) - (menu.page - 1) + index;
                    if (!item.isMore) fetchNui('radialClick', ci);
                    else await changePage(true);
                  }}
                  onMouseEnter={() => setHovered(index)}
                  onMouseLeave={() => setHovered(null)}
                >
                  {/* Hex body */}
                  <polygon
                    points={hexPoints(p.x, p.y, HEX_OUTER)}
                    fill={isH ? 'url(#hexHover)' : 'url(#hexIdle)'}
                    stroke={isH ? 'rgba(var(--accent-mid-rgb), 0.85)' : 'rgba(255, 255, 255, 0.16)'}
                    strokeWidth={isH ? 1.6 : 0.9}
                    style={{
                      transition: 'all 0.18s ease',
                      filter: isH ? 'drop-shadow(0 0 14px rgba(var(--accent-mid-rgb), 0.55))' : undefined,
                    }}
                  />
                  {/* Inner edge highlight (top facet) for the polished-glass look */}
                  <polygon
                    points={hexPoints(p.x, p.y, HEX_OUTER - 2)}
                    fill="none"
                    stroke={isH ? 'rgba(255, 255, 255, 0.20)' : 'rgba(255, 255, 255, 0.08)'}
                    strokeWidth={0.6}
                    pointerEvents="none"
                  />
                  {/* Icon */}
                  {typeof item.icon === 'string' && isIconUrl(item.icon) ? (
                    <image href={item.icon} width={iw} height={ih} x={p.x - iw / 2} y={p.y - ih / 2 - 8} />
                  ) : (
                    <LibIcon
                      x={p.x - 12}
                      y={p.y - 22}
                      icon={item.icon as IconProp}
                      width={24}
                      height={24}
                      fixedWidth
                      color={isH ? '#ffffff' : '#c9d2ff'}
                    />
                  )}
                  {/* Label */}
                  <text
                    x={p.x}
                    y={p.y + labelOffsetY}
                    fill={isH ? '#ffffff' : '#d4d4d8'}
                    textAnchor="middle"
                    fontSize={calcFont(item.label)}
                    fontFamily="Geist, Inter, sans-serif"
                    fontWeight={isH ? 600 : 500}
                    pointerEvents="none"
                    style={{ letterSpacing: '0.02em' }}
                  >
                    {lines.slice(0, 2).map((l, li) => (
                      <tspan x={p.x} dy={li === 0 ? 0 : '1.15em'} key={li}>
                        {l}
                      </tspan>
                    ))}
                  </text>
                </g>
              );
            })}

            {/* ── CENTRE HUB ── close / back */}
            <g
              style={{ cursor: 'pointer' }}
              onClick={async () => {
                if (menu.page > 1) await changePage();
                else if (menu.sub) fetchNui('radialBack');
                else { setVisible(false); fetchNui('radialClose'); }
              }}
            >
              <polygon
                points={hexPoints(CENTER, CENTER, HEX_HUB + 6)}
                fill="rgba(var(--accent-mid-rgb), 0.10)"
                pointerEvents="none"
              />
              <polygon
                points={hexPoints(CENTER, CENTER, HEX_HUB)}
                fill="url(#hexHub)"
                stroke="rgba(255, 255, 255, 0.55)"
                strokeWidth={1.5}
                style={{ filter: 'drop-shadow(0 0 14px rgba(var(--accent-mid-rgb), calc(var(--accent-glow) + 0.15)))' }}
              />
              <polygon
                points={hexPoints(CENTER, CENTER, HEX_HUB - 3)}
                fill="none"
                stroke="rgba(255, 255, 255, 0.35)"
                strokeWidth={0.7}
                pointerEvents="none"
              />
            </g>
          </svg>

          {/* Centre hub icon — HTML overlay so the FA glyph keeps its weight */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
            <LibIcon
              icon={!menu.sub && menu.page < 2 ? 'xmark' : 'arrow-rotate-left'}
              fixedWidth
              color="#0b1024"
              size="lg"
            />
          </div>
        </div>
      </ScaleFade>

      {/* Hovered-item info chip + page dots */}
      {visible && (
        <div className="flex flex-col items-center gap-2 pointer-events-none" style={{ marginTop: -DIM * 0.04 }}>
          <div
            className="glass-tooltip rounded-full px-4 py-1.5 transition-all duration-150"
            style={{
              minWidth: 200,
              maxWidth: 320,
              opacity: hoveredItem ? 1 : 0,
              transform: hoveredItem ? 'translateY(0)' : 'translateY(-4px)',
            }}
          >
            <div className="flex flex-col items-center text-center">
              <span className="font-display text-[13px] font-semibold text-ox-bright leading-tight tracking-tight truncate max-w-full">
                {hoveredItem?.label || ' '}
              </span>
            </div>
          </div>
          {totalPages > 1 && (
            <div className="flex items-center gap-1.5">
              {Array.from({ length: totalPages }).map((_, i) => (
                <div
                  key={i}
                  className="rounded-full transition-all duration-200"
                  style={
                    i === menu.page - 1
                      ? { width: 16, height: 4, background: 'var(--accent-mid)', boxShadow: '0 0 6px rgba(var(--accent-mid-rgb), 0.65)' }
                      : { width: 4, height: 4, background: 'rgba(255,255,255,0.22)' }
                  }
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default RadialMenu;
