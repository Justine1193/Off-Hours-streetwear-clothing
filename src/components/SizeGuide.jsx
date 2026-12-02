import { useState } from 'react'
import Modal from './Modal'
import { sizeGuides } from '../lib/catalog'

const toIn = (v) => (typeof v === 'number' ? (v / 2.54).toFixed(1) : v)

export default function SizeGuide({ open, onClose, guide }) {
  const [unit, setUnit] = useState('cm')
  const g = sizeGuides[guide]
  if (!g) return null

  return (
    <Modal open={open} onClose={onClose} label={`Size guide: ${g.title}`}>
      <div className="size-guide">
        <div className="size-guide__head">
          <h2>Size guide — {g.title}</h2>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close size guide">×</button>
        </div>
        <div className="unit-toggle" role="group" aria-label="Units">
          {['cm', 'in'].map((u) => (
            <button key={u} type="button" aria-pressed={unit === u} onClick={() => setUnit(u)}>
              {u}
            </button>
          ))}
        </div>
        <table className="size-guide__table">
          <thead>
            <tr>{g.columns.map((c) => <th key={c} scope="col">{c}</th>)}</tr>
          </thead>
          <tbody>
            {g.rowsCm.map(([size, ...vals]) => (
              <tr key={size}>
                <th scope="row">{size}</th>
                {vals.map((v, i) => (
                  <td key={i}>{unit === 'cm' ? v : toIn(v)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="size-guide__note">{g.note}</p>
      </div>
    </Modal>
  )
}
