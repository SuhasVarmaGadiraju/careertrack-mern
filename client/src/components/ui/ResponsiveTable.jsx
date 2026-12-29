export function ResponsiveTable({ columns, data, keyField = '_id', renderMobileCard }) {
  return (
    <>
      <div className="table-scroll desktop-table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col.key} scope="col">
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row) => (
              <tr key={row[keyField]}>
                {columns.map((col) => (
                  <td key={col.key}>{col.render ? col.render(row) : row[col.key]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {renderMobileCard && (
        <div className="mobile-cards-list">
          {data.map((row) => (
            <div key={row[keyField]}>{renderMobileCard(row)}</div>
          ))}
        </div>
      )}
    </>
  );
}
