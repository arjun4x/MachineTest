import React from 'react'

function Instruction() {
  return (
      <aside className="card" style={{display: 'grid', gap: 12}}>
        <h3 style={{margin: '0 0 4px'}}>Call Tips</h3>
        <ul style={{margin: 0, paddingLeft: 18, color: 'var(--muted)'}}>
          <li>Show remote + local streams in a tidy grid.</li>
          <li>Expose mic/cam toggles, screen share and a big red Leave.</li>
          <li>Keep chat handy; tuck it into a side panel on small screens.</li>
        </ul>
      </aside>
  )
}

export default Instruction