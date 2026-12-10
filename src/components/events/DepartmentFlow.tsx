const DEPARTMENTS = [
  { key: 'All', label: 'All Departments', desc: 'Browse every STEPCONE 2027 track across GMRIT' },
  { key: 'Central', label: 'Central Flagship', desc: 'Project Design Contest & Campus-Wide Spot Events' },
  { key: 'CSE', label: 'CSE / IT / AI&DS', desc: 'Hackathons, Edge AI, and Computing Papers' },
  { key: 'ECE', label: 'ECE & Embedded', desc: 'Autonomous Robotics, Drones & IoT Systems' },
  { key: 'EEE', label: 'EEE & Clean Grid', desc: 'Decarbonization, Smart Grids & Energy Systems' },
  { key: 'MECH', label: 'Mechanical', desc: 'CAD Modeling, Robotics & Manufacturing' },
  { key: 'CIVIL', label: 'Civil & Green Build', desc: 'Sustainable Infrastructure & Structural Design' },
  { key: 'CHEM', label: 'Chemical', desc: 'Process Innovation & Carbon Reduction' },
];

export function DepartmentFlow({
  selectedDept,
  onSelectDept,
}: {
  selectedDept: string;
  onSelectDept: (dept: string) => void;
}) {
  return (
    <div className="flow-wrapper" style={{ marginBottom: '26px' }}>
      <div className="flow-root-node">STEPCONE 2027 · DEPARTMENT TRACKS</div>
      <div className="flow-nodes-grid">
        {DEPARTMENTS.map((dept) => {
          const isActive = selectedDept === dept.key;
          return (
            <button
              key={dept.key}
              type="button"
              className={`flow-node-button ${isActive ? 'active' : ''}`}
              onClick={() => onSelectDept(dept.key)}
            >
              <strong style={{ display: 'block', fontSize: '0.96rem', marginBottom: '4px' }}>{dept.label}</strong>
              <small style={{ color: 'var(--t-text-2)', lineHeight: 1.4, display: 'block' }}>{dept.desc}</small>
            </button>
          );
        })}
      </div>
    </div>
  );
}
