import { useState } from 'react';
import {
  ARCHITECTURE_FLOW,
  AWS_METADATA,
  CAPABILITIES,
  ENVIRONMENT_STATUS,
  LINKS,
  LOCAL_TESTING_FLOW,
  TECH_STACK,
} from './data/dashboardData.js';
import {
  ArrowRightIcon,
  AutoOpsLogo,
  CheckCircleIcon,
  ExternalLinkIcon,
  GitHubIcon,
} from './components/Icons.jsx';

export default function App() {
  const [selectedTechId, setSelectedTechId] = useState(TECH_STACK[0].id);
  const [selectedStepId, setSelectedStepId] = useState(ARCHITECTURE_FLOW[0].id);

  const selectedTech =
    TECH_STACK.find((item) => item.id === selectedTechId) || TECH_STACK[0];
  const selectedStep =
    ARCHITECTURE_FLOW.find((item) => item.id === selectedStepId) ||
    ARCHITECTURE_FLOW[0];

  return (
    <div className="dashboard-shell">
      <header className="top-header">
        <div className="container header-inner">
          <a href="#top" className="brand">
            <AutoOpsLogo />
            <div className="brand-text">
              <span className="brand-name">AutoOps Infrastructure Automation</span>
              <span className="brand-sub">Terraform · Ansible · Flask · Nginx</span>
            </div>
          </a>

          <nav className="header-nav" aria-label="Dashboard sections">
            <a href="#stack">Stack</a>
            <a href="#architecture">Architecture</a>
            <a href="#capabilities">Capabilities</a>
            <a href="#environment">Environment</a>
          </nav>

          <div className="demo-indicator" title="Served statically by local Nginx">
            <span className="status-dot" aria-hidden="true" />
            <span>Local Demo · Nginx Static</span>
          </div>
        </div>
      </header>

      <main id="top" className="container main-content">
        <section className="hero-section" aria-labelledby="hero-title">
          <div className="hero-grid">
            <div className="hero-copy">
              <div className="eyebrow">Infrastructure as Code &amp; Configuration Automation</div>
              <h1 id="hero-title" className="hero-title">
                Infrastructure Automation, Simplified.
              </h1>
              <p className="hero-description">
                AutoOps provisions isolated AWS cloud infrastructure using{' '}
                <strong>Terraform</strong> and automates Ubuntu server configuration and
                application delivery using <strong>Ansible</strong>, with a{' '}
                <strong>Docker Compose</strong> managed node for safe local testing.
              </p>

              <div className="hero-actions">
                <a
                  href={LINKS.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                >
                  <GitHubIcon />
                  <span>View GitHub Repository</span>
                  <ExternalLinkIcon />
                </a>

                <a
                  href={LINKS.awsConsole}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary"
                  aria-label="Open AWS EC2 Instance in AWS Management Console (opens in a new tab)"
                >
                  <span>Open AWS EC2 Instance</span>
                  <ExternalLinkIcon />
                </a>
              </div>

              <p className="aws-link-note">
                AWS Console link (read-only navigation to{' '}
                <code>{AWS_METADATA.region}</code> /{' '}
                <code>{AWS_METADATA.instanceId}</code>; does not start, stop, or modify the
                instance).
              </p>
            </div>

            <aside className="hero-panel" aria-label="Project reference metadata">
              <div className="panel-header">
                <span className="panel-title">Target Reference</span>
                <span className="panel-badge">Static Build</span>
              </div>
              <dl className="meta-list">
                <div className="meta-row">
                  <dt>AWS Region</dt>
                  <dd>
                    <code>{AWS_METADATA.region}</code>
                  </dd>
                </div>
                <div className="meta-row">
                  <dt>EC2 Instance ID</dt>
                  <dd>
                    <code>{AWS_METADATA.instanceId}</code>
                  </dd>
                </div>
                <div className="meta-row">
                  <dt>Target OS &amp; Shape</dt>
                  <dd>
                    {AWS_METADATA.os} · <code>{AWS_METADATA.instanceType}</code>
                  </dd>
                </div>
                <div className="meta-row">
                  <dt>Local Nginx URL</dt>
                  <dd>
                    <code>{LINKS.localNginx}</code>
                  </dd>
                </div>
                <div className="meta-row">
                  <dt>Playbook Modes</dt>
                  <dd>
                    <code>site.yml</code> (static) / <code>aws_ec2.yml</code> (proxy)
                  </dd>
                </div>
              </dl>
            </aside>
          </div>
        </section>

        <section id="stack" className="section" aria-labelledby="stack-title">
          <div className="section-header">
            <div>
              <h2 id="stack-title" className="section-title">
                Technology Stack
              </h2>
              <p className="section-subtitle">
                Select any component to inspect its role and configuration path in the
                repository.
              </p>
            </div>
            <span className="section-meta">{TECH_STACK.length} Core Components</span>
          </div>

          <div className="stack-grid" role="list">
            {TECH_STACK.map((item) => {
              const isSelected = item.id === selectedTech.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="listitem"
                  aria-pressed={isSelected}
                  className={`tech-card ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => setSelectedTechId(item.id)}
                >
                  <div className="tech-card-top">
                    <span className="tech-category">{item.category}</span>
                    <span className="tech-select-hint">
                      {isSelected ? 'Selected' : 'Inspect'}
                    </span>
                  </div>
                  <h3 className="tech-name">{item.name}</h3>
                  <p className="tech-role">{item.role}</p>
                </button>
              );
            })}
          </div>

          <div className="tech-inspector" aria-live="polite">
            <div className="inspector-header">
              <div>
                <span className="inspector-label">Component Details</span>
                <h3 className="inspector-title">
                  {selectedTech.name} — {selectedTech.role}
                </h3>
              </div>
              <code className="artifact-pill">{selectedTech.artifact}</code>
            </div>
            <p className="inspector-summary">{selectedTech.summary}</p>
            <ul className="inspector-list">
              {selectedTech.details.map((detail) => (
                <li key={detail}>
                  <CheckCircleIcon />
                  <span>{detail}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section
          id="architecture"
          className="section"
          aria-labelledby="architecture-title"
        >
          <div className="section-header">
            <div>
              <h2 id="architecture-title" className="section-title">
                Deployment Architecture
              </h2>
              <p className="section-subtitle">
                End-to-end cloud provisioning and WSGI deployment workflow, paired with local
                Docker Compose validation.
              </p>
            </div>
          </div>

          <div className="architecture-card">
            <div className="flow-header">
              <span className="flow-badge">AWS Production Workflow</span>
              <span className="flow-caption">Click any stage to inspect responsibilities</span>
            </div>

            <div className="pipeline-track" role="list">
              {ARCHITECTURE_FLOW.map((node, index) => {
                const isSelected = node.id === selectedStep.id;
                return (
                  <div key={node.id} className="pipeline-item" role="listitem">
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      className={`pipeline-node ${isSelected ? 'is-selected' : ''}`}
                      onClick={() => setSelectedStepId(node.id)}
                    >
                      <span className="node-step">{node.step}</span>
                      <span className="node-title">{node.title}</span>
                      <span className="node-subtitle">{node.subtitle}</span>
                    </button>
                    {index < ARCHITECTURE_FLOW.length - 1 && (
                      <span className="pipeline-arrow" aria-hidden="true">
                        <ArrowRightIcon />
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="pipeline-detail" aria-live="polite">
              <span className="pipeline-detail-step">Stage {selectedStep.step}</span>
              <strong className="pipeline-detail-title">{selectedStep.title}:</strong>
              <span className="pipeline-detail-text">{selectedStep.detail}</span>
            </div>

            <div className="local-lab-divider" />

            <div className="flow-header">
              <span className="flow-badge flow-badge-cyan">Local Testing Environment</span>
              <span className="flow-caption">
                Docker Compose managed Ubuntu 24.04 node for pre-AWS Ansible verification
              </span>
            </div>

            <div className="local-track">
              {LOCAL_TESTING_FLOW.map((step, index) => (
                <div key={step.title} className="local-item">
                  <div className="local-node">
                    <span className="local-node-title">{step.title}</span>
                    <span className="local-node-note">{step.note}</span>
                  </div>
                  {index < LOCAL_TESTING_FLOW.length - 1 && (
                    <span className="pipeline-arrow" aria-hidden="true">
                      <ArrowRightIcon />
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section
          id="capabilities"
          className="section"
          aria-labelledby="capabilities-title"
        >
          <div className="section-header">
            <div>
              <h2 id="capabilities-title" className="section-title">
                Project Capabilities
              </h2>
              <p className="section-subtitle">
                Core automation, security, and verification capabilities implemented in the
                codebase.
              </p>
            </div>
          </div>

          <div className="capabilities-grid">
            {CAPABILITIES.map((cap) => (
              <article key={cap.id} className="capability-card">
                <div className="capability-header">
                  <h3 className="capability-title">{cap.title}</h3>
                  <span className="capability-tag">{cap.tag}</span>
                </div>
                <p className="capability-desc">{cap.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section
          id="environment"
          className="section"
          aria-labelledby="environment-title"
        >
          <div className="section-header">
            <div>
              <h2 id="environment-title" className="section-title">
                Environment &amp; Verification Scope
              </h2>
              <p className="section-subtitle">
                Clear separation between the local static Nginx demo container and the AWS
                EC2 Flask runtime.
              </p>
            </div>
          </div>

          <div className="status-grid">
            {ENVIRONMENT_STATUS.map((item) => (
              <article key={item.id} className="status-card">
                <div className="status-card-top">
                  <h3 className="status-card-title">{item.title}</h3>
                  <span className={`status-pill tone-${item.tone}`}>{item.badge}</span>
                </div>
                <code className="status-target">{item.target}</code>
                <p className="status-desc">{item.description}</p>
                {item.link && (
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="status-inline-link"
                  >
                    <span>{item.linkLabel}</span>
                    <ExternalLinkIcon />
                  </a>
                )}
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-left">
            <span className="footer-brand">AutoOps Infrastructure Automation</span>
            <span className="footer-note">
              Static React + Vite bundle served by Nginx via Ansible
            </span>
          </div>
          <div className="footer-links">
            <a href={LINKS.github} target="_blank" rel="noopener noreferrer">
              GitHub Repository
            </a>
            <a href={LINKS.awsConsole} target="_blank" rel="noopener noreferrer">
              AWS EC2 Console ({AWS_METADATA.region})
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
