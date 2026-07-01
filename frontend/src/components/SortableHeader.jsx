const SortableHeader = ({ field, label, sortBy, sortOrder, onSort }) => {
  const active = sortBy === field;
  return (
    <th onClick={() => onSort(field)}>
      {label}
      <span className="arrow">{active ? (sortOrder === 'ASC' ? '▲' : '▼') : '↕'}</span>
    </th>
  );
};

export default SortableHeader;
