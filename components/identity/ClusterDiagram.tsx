// The bare-metal cluster drawn as what it is: traffic in through MetalLB and
// the Traefik ingress, one K3s control plane, five nodes, shared storage and
// monitoring underneath. Facts match the project record's highlights.
const NODES = [0, 1, 2, 3, 4];

export default function ClusterDiagram() {
  const nodeX = (i: number) => 60 + i * 120;

  return (
    <svg
      className="cluster-diagram"
      viewBox="0 0 600 375"
      role="img"
      aria-label="Diagram: MetalLB and Traefik ingress route traffic to a K3s control plane that schedules five nodes, backed by Longhorn storage and Prometheus with Grafana monitoring."
    >
      {/* ingress */}
      <g className="cd-box">
        <rect x="130" y="28" width="340" height="44" />
        <text x="300" y="55">MetalLB · Traefik ingress</text>
      </g>
      <path className="cd-line" d="M300 72 V118" />
      <path className="cd-pulse" pathLength={100} d="M300 72 V118" />

      {/* control plane */}
      <g className="cd-box cd-box--hub">
        <rect x="185" y="118" width="230" height="52" />
        <text x="300" y="150">K3s control plane</text>
      </g>

      {/* branches to the five nodes */}
      {NODES.map((i) => {
        const d = `M300 170 V196 H${nodeX(i)} V228`;
        return (
          <g key={i}>
            <path className="cd-line" d={d} />
            <path className="cd-pulse" pathLength={100} d={d} style={{ animationDelay: `${i * 0.35}s` }} />
          </g>
        );
      })}

      {NODES.map((i) => (
        <g key={i} className="cd-box cd-box--node">
          <rect x={nodeX(i) - 48} y="228" width="96" height="44" />
          <text x={nodeX(i)} y="255">{`node 0${i + 1}`}</text>
          <path className="cd-line" d={`M${nodeX(i)} 272 V300`} />
        </g>
      ))}

      {/* storage and monitoring */}
      <path className="cd-line" d="M12 300 H588" />
      <g className="cd-box">
        <rect x="12" y="312" width="282" height="40" />
        <text x="153" y="337">Longhorn storage</text>
      </g>
      <g className="cd-box">
        <rect x="306" y="312" width="282" height="40" />
        <text x="447" y="337">Prometheus · Grafana</text>
      </g>
    </svg>
  );
}
