import React from 'react';
import { Network, Folders, ArrowDownRight, ArrowUpRight, Cpu, AlertTriangle, Filter } from 'lucide-react';
import type { ApiSpecStats } from '../../types';
import './StatsBar.css';

export interface StatsBarProps {
  stats?: ApiSpecStats;
}

export const StatsBar: React.FC<StatsBarProps> = ({ stats }) => {
  const formatVal = (val?: number) => (val === undefined || val === null ? '--' : val.toString());

  const items = [
    {
      id: 'total',
      label: 'Total Endpoints',
      value: formatVal(stats?.totalEndpoints),
      icon: <Network size={14} className="stat-icon icon-total" />,
      badgeClass: 'stat-badge-total',
    },
    {
      id: 'controllers',
      label: 'Controllers',
      value: formatVal(stats?.controllersCount),
      icon: <Folders size={14} className="stat-icon icon-controllers" />,
      badgeClass: 'stat-badge-controllers',
    },
    {
      id: 'get',
      label: 'GET',
      value: formatVal(stats?.getCount),
      icon: <ArrowDownRight size={14} className="stat-icon icon-get" />,
      badgeClass: 'stat-badge-get',
    },
    {
      id: 'post',
      label: 'POST',
      value: formatVal(stats?.postCount),
      icon: <ArrowUpRight size={14} className="stat-icon icon-post" />,
      badgeClass: 'stat-badge-post',
    },
    {
      id: 'other',
      label: 'Other Methods',
      value: formatVal(stats?.otherCount),
      icon: <Cpu size={14} className="stat-icon icon-other" />,
      badgeClass: 'stat-badge-other',
    },
    {
      id: 'deprecated',
      label: 'Deprecated',
      value: formatVal(stats?.deprecatedCount),
      icon: <AlertTriangle size={14} className="stat-icon icon-deprecated" />,
      badgeClass: 'stat-badge-deprecated',
    },
  ];

  return (
    <div className="stats-bar" aria-label="API statistics summary">
      <div className="stats-container">
        {stats?.isFiltered && (
          <div className="filter-subset-indicator" title="Statistics represent a filtered subset of the API specification">
            <Filter size={12} />
            <span>Filtered Subset ({stats.totalEndpoints} / {stats.unfilteredTotal})</span>
          </div>
        )}

        {items.map((item) => (
          <div key={item.id} className="stat-item" title={`${item.label}: ${item.value}`}>
            <span className="stat-icon-wrapper">{item.icon}</span>
            <span className="stat-label">{item.label}</span>
            <span className={`stat-value ${item.badgeClass}`}>{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
