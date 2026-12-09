export const LINKS = {
  github: 'https://github.com/ridddhhimaaa/AutoOps-Infrastructure-Automation',
  awsConsole:
    'https://ap-south-1.console.aws.amazon.com/ec2/home?region=ap-south-1#InstanceDetails:instanceId=i-0d058fe491f4e2a21',
  localNginx: 'http://localhost:8082/',
};

export const AWS_METADATA = {
  region: 'ap-south-1',
  instanceId: 'i-0d058fe491f4e2a21',
  instanceType: 't3.micro',
  os: 'Ubuntu 24.04',
};

export const TECH_STACK = [
  {
    id: 'terraform',
    name: 'Terraform',
    role: 'Infrastructure provisioning',
    category: 'IaC',
    summary:
      'Declaratively provisions the isolated AWS VPC, public subnet, Internet Gateway, route table, /32 SSH security group, and EC2 instance.',
    details: [
      'Root configuration in terraform/main.tf invoking modules/ec2',
      'Validated inputs for AMI ID, /32 SSH CIDR, VPC CIDR, and gp3 volume size',
      'Enforces IMDSv2 and encrypted root EBS storage',
    ],
    artifact: 'terraform/modules/ec2/main.tf',
  },
  {
    id: 'aws-ec2',
    name: 'AWS EC2',
    role: 'Compute infrastructure',
    category: 'Cloud',
    summary:
      'Hosts the Ubuntu 24.04 server in ap-south-1 inside a dedicated VPC subnet with restricted SSH ingress and no direct public exposure of app ports.',
    details: [
      'Region: ap-south-1 · Instance ID: i-0d058fe491f4e2a21',
      'SSH access restricted to a single /32 CIDR in the security group',
      'Ports 80 and 8000 kept internal unless explicitly exposed',
    ],
    artifact: 'terraform/outputs.tf',
  },
  {
    id: 'ansible',
    name: 'Ansible',
    role: 'Configuration management and application deployment',
    category: 'Automation',
    summary:
      'Idempotently configures Ubuntu hosts across local Docker and AWS EC2 using modular roles: base, flask_app, and webserver.',
    details: [
      'site.yml targets local Docker managed_nodes in static Nginx mode',
      'aws_ec2.yml targets EC2 with Flask, Gunicorn, and Nginx reverse proxy',
      'Uses roles_path = ./ansible/roles via ansible.cfg',
    ],
    artifact: 'ansible/playbooks/aws_ec2.yml',
  },
  {
    id: 'flask',
    name: 'Flask',
    role: 'Application and API layer',
    category: 'Backend',
    summary:
      'Python web service built with create_app() providing an HTML status view and JSON endpoints for health probes and runtime metadata.',
    details: [
      'GET / renders status dashboard template with host metadata',
      'GET /health returns 200 JSON (or 503 when APP_STATUS != healthy)',
      'GET /api/status exposes app version, environment, hostname, and Python version',
    ],
    artifact: 'app/app.py',
  },
  {
    id: 'gunicorn',
    name: 'Gunicorn',
    role: 'Python application server',
    category: 'WSGI',
    summary:
      'Production WSGI server running the Flask app under a dedicated non-root autoops system user, bound strictly to localhost.',
    details: [
      'Binds to 127.0.0.1:8000 with 2 workers and 30s timeout',
      'Managed by systemd unit autoops-flask.service on EC2',
      'Runs as unprivileged /usr/sbin/nologin service account',
    ],
    artifact: 'ansible/roles/flask_app/templates/autoops-flask.service.j2',
  },
  {
    id: 'nginx',
    name: 'Nginx',
    role: 'Web server and reverse proxy',
    category: 'Edge / Web',
    summary:
      'Serves static dashboard assets in local Docker mode and acts as a port 80 reverse proxy forwarding traffic to Gunicorn on EC2.',
    details: [
      'Static mode serves built Vite assets from /var/www/html on localhost:8082',
      'Proxy mode forwards /, /health, and /api/status to 127.0.0.1:8000',
      'Validates configuration with nginx -t before reloading',
    ],
    artifact: 'ansible/roles/webserver/tasks/main.yml',
  },
  {
    id: 'docker-compose',
    name: 'Docker Compose',
    role: 'Local managed-node testing',
    category: 'Local Lab',
    summary:
      'Runs an isolated Ubuntu 24.04 SSH + Nginx container (autoops-managed-node) so Ansible playbooks can be validated locally before touching AWS.',
    details: [
      'Maps SSH 2222:22 and HTTP 8082:80 on localhost',
      'Mounts public SSH key for the ansible sudo user',
      'Avoids modifying cloud state during local playbook iteration',
    ],
    artifact: 'compose.yaml',
  },
];

export const ARCHITECTURE_FLOW = [
  {
    id: 'developer',
    step: '01',
    title: 'Developer',
    subtitle: 'IaC & Playbook Authoring',
    detail: 'Defines Terraform modules, Ansible roles, Flask routes, and React frontend builds from version control.',
  },
  {
    id: 'terraform',
    step: '02',
    title: 'Terraform',
    subtitle: 'Declarative Provisioning',
    detail: 'Plans and applies AWS networking, security rules, and EC2 compute resources without manual console clicks.',
  },
  {
    id: 'aws-vpc-ec2',
    step: '03',
    title: 'AWS VPC and EC2',
    subtitle: 'ap-south-1 · Ubuntu 24.04',
    detail: 'Dedicated VPC (10.42.0.0/16), public subnet, IGW, /32 SSH security group, and t3.micro instance.',
  },
  {
    id: 'ansible-ssh',
    step: '04',
    title: 'Ansible over SSH',
    subtitle: 'Agentless Execution',
    detail: 'Connects over SSH to apply base, flask_app, and webserver roles idempotently across targets.',
  },
  {
    id: 'ubuntu-config',
    step: '05',
    title: 'Ubuntu configuration',
    subtitle: 'OS, Venv & Systemd',
    detail: 'Installs system packages, creates /opt/autoops and non-root autoops user, and configures Python venv.',
  },
  {
    id: 'nginx',
    step: '06',
    title: 'Nginx',
    subtitle: 'Port 80 Entry Point',
    detail: 'Reverse-proxies EC2 HTTP requests to 127.0.0.1:8000, or serves static React assets on Docker port 8082.',
  },
  {
    id: 'gunicorn',
    step: '07',
    title: 'Gunicorn',
    subtitle: '127.0.0.1:8000 WSGI',
    detail: 'Serves the Python application with 2 worker processes managed by the autoops-flask systemd unit.',
  },
  {
    id: 'flask-app',
    step: '08',
    title: 'Flask application',
    subtitle: 'Status & Health API',
    detail: 'Exposes GET /, GET /health, and GET /api/status with structured JSON responses and error handling.',
  },
];

export const LOCAL_TESTING_FLOW = [
  {
    title: 'Developer',
    note: 'Builds frontend & runs site.yml',
  },
  {
    title: 'Ansible over SSH',
    note: '127.0.0.1:2222 (user: ansible)',
  },
  {
    title: 'Docker Compose',
    note: 'autoops-managed-node (Ubuntu 24.04)',
  },
  {
    title: 'Nginx',
    note: 'Serves static React build at localhost:8082',
  },
];

export const CAPABILITIES = [
  {
    id: 'provisioning',
    title: 'Infrastructure provisioning',
    tag: 'Terraform',
    description:
      'Creates an isolated AWS VPC, public subnet, Internet Gateway, route table, /32 SSH security group, and IMDSv2-enforced EC2 instance.',
  },
  {
    id: 'server-config',
    title: 'Automated server configuration',
    tag: 'Ansible',
    description:
      'Bootstraps base OS utilities, /opt/autoops directories, system metadata, and idempotent service configuration over SSH.',
  },
  {
    id: 'flask-deploy',
    title: 'Flask application deployment',
    tag: 'Gunicorn + Systemd',
    description:
      'Packages app/ into an isolated Python virtual environment owned by a non-root autoops service account under systemd supervision.',
  },
  {
    id: 'reverse-proxy',
    title: 'Nginx reverse proxy',
    tag: 'Nginx',
    description:
      'Routes external HTTP port 80 traffic to Gunicorn on 127.0.0.1:8000 with proxy headers, timeouts, and nginx -t validation.',
  },
  {
    id: 'health-check',
    title: 'Health-check endpoint',
    tag: 'GET /health',
    description:
      'Provides structured JSON health (GET /health) and runtime metadata (GET /api/status) verified automatically during Ansible runs.',
  },
  {
    id: 'docker-testing',
    title: 'Docker-based local testing',
    tag: 'Compose',
    description:
      'Validates Ansible roles and Nginx delivery inside a local Ubuntu 24.04 managed-node container before deploying to AWS.',
  },
];

export const ENVIRONMENT_STATUS = [
  {
    id: 'docker-node',
    title: 'Local Docker managed node',
    badge: 'Running when verified',
    tone: 'ok',
    target: 'autoops-managed-node · 127.0.0.1:2222 / :8082',
    description:
      'Local Ubuntu 24.04 container managed by Docker Compose (compose.yaml) with OpenSSH and Nginx for safe local Ansible verification.',
  },
  {
    id: 'local-nginx',
    title: 'Local Nginx landing page',
    badge: 'Serving dashboard',
    tone: 'ok',
    target: 'http://localhost:8082/',
    description:
      'Nginx is actively serving this compiled React + Vite static bundle from /var/www/html in non-proxy mode (ansible/playbooks/site.yml).',
  },
  {
    id: 'aws-ec2',
    title: 'AWS EC2 instance',
    badge: 'Console link only',
    tone: 'neutral',
    target: 'ap-south-1 · i-0d058fe491f4e2a21',
    description:
      'Live AWS instance state is not queried from this static dashboard. Open the AWS Management Console link to inspect instance details.',
    link: LINKS.awsConsole,
    linkLabel: 'Open in AWS Console',
  },
  {
    id: 'flask-app',
    title: 'Flask application',
    badge: 'EC2 service implementation',
    tone: 'info',
    target: 'app/app.py · Gunicorn 127.0.0.1:8000',
    description:
      'Implements GET /, GET /health, and GET /api/status behind Nginx reverse proxy in aws_ec2.yml; not running inside this local static-Nginx Docker node.',
  },
];
