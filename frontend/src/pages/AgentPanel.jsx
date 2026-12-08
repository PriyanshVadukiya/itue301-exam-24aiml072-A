export default function AgentPanel() {
  return (
    <main className="page-container">
      <header className="page-header"><div><span className="eyebrow">Operations</span><h1>Agent Operations Panel</h1></div></header>
      <section className="agent-grid">
        <article className="placeholder-panel">
          <h2>Parcel Status Updates</h2>
          <p>Select a parcel to update its status through the courier workflow.</p>
          <div className="workflow"><span>booked</span><b>→</b><span>in-transit</span><b>→</b><span>out-for-delivery</span><b>→</b><span>delivered</span></div>
        </article>
        <article className="placeholder-panel"><h2>Hub Controls</h2><p>Hub availability controls can be added here.</p></article>
      </section>
    </main>
  )
}
