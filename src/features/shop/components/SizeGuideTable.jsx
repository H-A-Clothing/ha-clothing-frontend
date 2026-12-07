import { Fragment } from "react";
import { MEASUREMENT_NOTES, formatInches } from "../sizeGuide";

// Size guide for the given products only. Each product carries its own `sizeGuide` rows.
// With one product the design column is hidden; columns no product uses (e.g. upper body) are hidden too.
export default function SizeGuideTable({ products = [] }) {
  const withGuide = products.filter((p) => p.sizeGuide?.length);
  if (!withGuide.length) {
    return <p className="muted">Measurements for this piece are coming soon.</p>;
  }

  const showDesign = withGuide.length > 1;
  const columns = MEASUREMENT_NOTES.filter((col) =>
    withGuide.some((p) => p.sizeGuide.some((row) => row[col.key] != null))
  );

  return (
    <>
      <div className="size-table-wrap">
        <table className="size-table">
          <thead>
            <tr>
              {showDesign && <th>Design</th>}
              <th>Size</th>
              {columns.map((col) => (
                <th key={col.key}>{col.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {withGuide.map((product) => (
              <Fragment key={product.id}>
                {product.sizeGuide.map((row, index) => (
                  <tr key={row.size} className={showDesign && index === 0 ? "size-table__group-start" : undefined}>
                    {showDesign && index === 0 && (
                      <th scope="rowgroup" rowSpan={product.sizeGuide.length} className="size-table__design">
                        {product.name}
                      </th>
                    )}
                    <td>{row.size}</td>
                    {columns.map((col) => (
                      <td key={col.key}>{formatInches(row[col.key])}</td>
                    ))}
                  </tr>
                ))}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>

      <div className="size-notes">
        <strong>All measurements are in inches.</strong>
        <dl>
          {columns.map((note) => (
            <div key={note.key}>
              <dt>{note.label}</dt>
              <dd>{note.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </>
  );
}
