# AutoOps: Automated Infrastructure Provisioning & Application Deployment

AutoOps is an infrastructure automation and web application deployment project built around three core technologies: **Terraform** for AWS infrastructure provisioning, **Ansible** for repeatable Ubuntu server configuration and deployment, and **Flask** (served by **Gunicorn** behind **Nginx**) for the status dashboard and health API, with **Docker Compose** providing a local testing node.

---

## 1. Project Overview

AutoOps automates the full path from cloud infrastructure provisioning to a running, repeatable web service:

1. **Terraform** provisions a dedicated AWS VPC, public subnet, Internet Gateway, route table, security group restricting SSH to a `/32` CIDR, and an Ubuntu 24.04 EC2 instance in `ap-south-1`.
2. **Ansible** configures the server, sets up a dedicated non-root service user and Python virtual environment, manages the **Gunicorn** systemd service, and configures **Nginx** as a reverse proxy.
3. **Flask** provides a lightweight responsive status dashboard (`GET /`), a JSON health check (`GET /health`), and a JSON runtime status endpoint (`GET /api/status`).
4. **Docker Compose** runs a local Ubuntu 24.04 `managed-node` container so Ansible playbooks can be validated locally before touching AWS.

---

## 2. Problem Statement & Objectives

### Problem Statement
Provisioning servers and configuring application stacks manually leads to inconsistent environments, undocumented configuration steps, accidental security exposure, and non-reproducible deployments.

### Objectives
- Define AWS networking and compute declaratively in reusable **Terraform** modules with strict input validation.
- Configure Ubuntu 24.04 servers idempotently using modular **Ansible** roles (`base`, `flask_app`, `webserver`) without breaking local Docker testing.
- Serve a **Flask** health and status application through **Gunicorn** bound strictly to localhost (`127.0.0.1:8000`) behind an **Nginx** reverse proxy on port `80`.
- Enforce practical security controls (restricted `/32` SSH ingress, IMDSv2, encrypted root EBS volume, non-root application execution, and Git exclusion of secrets and state).

---

## 3. Architecture Diagram

```mermaid
flowchart TD
    Dev[Developer] --> TF[Terraform]
    TF --> AWS[AWS VPC and Networking]
    AWS --> EC2[Ubuntu EC2]

    Dev --> Ansible[Ansible]
    Ansible -->|SSH| EC2

    Client[HTTP Client] --> Nginx[Nginx Reverse Proxy]
    EC2 --> Nginx
    Nginx --> Gunicorn[Gunicorn on 127.0.0.1:8000]
    Gunicorn --> Flask[Flask Dashboard and Health API]

    Docker[Docker Compose] --> Node[Local Ubuntu Managed Node]
    Ansible -->|Local configuration| Node
```

---

## 4. Technology Stack

| Component | Purpose in AutoOps |
|---|---|
| **Terraform** (`>= 1.5.0`, tested `1.17.2`, `hashicorp/aws ~> 5.0`) | Provisions dedicated AWS VPC networking, security group, and `t3.micro` EC2 instance. |
| **AWS** (`ap-south-1`) | Hosts the VPC, public subnet, Internet Gateway, route table, security group, and EC2 instance with encrypted `gp3` EBS storage. |
| **Ansible** | Automates base OS packages, `/opt/autoops` layout, Python virtual environment, systemd service, and Nginx configuration across local Docker and EC2 targets. |
| **Flask** (`3.1.0`) | Serves the responsive HTML dashboard (`/`), `/health` probe, and `/api/status` metadata API. |
| **Gunicorn** (`23.0.0`) | Production WSGI server running the Flask app on `127.0.0.1:8000` with `2` workers under systemd. |
| **Nginx** | Acts as static web server for local Docker (`site.yml`) or reverse proxy on port `80` (`aws_ec2.yml`). |
| **Docker & Docker Compose** | Runs an isolated Ubuntu 24.04 SSH container (`managed-node`) for safe local Ansible validation. |

---

## 5. Repository Structure

```text
AutoOps/
├── .gitignore                               # Excludes .venv, tfstate, tfplan, tfvars, aws_ec2.ini, keys, credentials
├── README.md                                # Project documentation
├── ansible.cfg                              # Sets roles_path = ./ansible/roles
├── compose.yaml                             # Local Docker Compose lab (managed-node)
├── ansible/
│   ├── inventory/
│   │   ├── hosts.ini                        # Local Docker inventory (127.0.0.1:2222, user: ansible)
│   │   └── aws_ec2.ini.example              # Template for gitignored aws_ec2.ini
│   ├── playbooks/
│   │   ├── site.yml                         # Local Docker playbook (base + static webserver)
│   │   └── aws_ec2.yml                      # AWS EC2 playbook (base + flask_app + reverse-proxy webserver)
│   └── roles/
│       ├── base/tasks/main.yml              # Apt cache update, base tools, /opt/autoops setup
│       ├── flask_app/
│       │   ├── defaults/main.yml            # Service user, bind 127.0.0.1:8000, workers, APP_* defaults
│       │   ├── handlers/main.yml            # Restart autoops-flask (systemd + non-systemd fallback)
│       │   ├── tasks/main.yml               # Venv, autoops user, app deploy, systemd unit, /health check
│       │   └── templates/autoops-flask.service.j2
│       └── webserver/
│           ├── defaults/main.yml            # webserver_enable_proxy: false (preserves static mode)
│           ├── handlers/main.yml            # Runs nginx -t && nginx -s reload
│           ├── tasks/main.yml               # Static mode or Nginx reverse-proxy mode with nginx -t
│           └── templates/
│               ├── index.html.j2            # Static landing page template (non-proxy mode)
│               └── nginx-autoops.conf.j2    # Reverse proxy config forwarding to 127.0.0.1:8000
├── app/
│   ├── app.py                               # Flask app factory and routes (/, /health, /api/status)
│   ├── requirements.txt                     # Pinned runtime dependencies (Flask==3.1.0, gunicorn==23.0.0)
│   ├── static/style.css                     # Dashboard CSS
│   └── templates/index.html                 # Dashboard HTML template
├── docker/
│   └── managed-node/
│       ├── Dockerfile                       # Ubuntu 24.04 + openssh-server + python3 + sudo + nginx
│       └── entrypoint.sh                    # Installs mounted SSH public key, starts Nginx and sshd
├── scripts/
│   └── ansible-playbook.sh                  # Wrapper exporting ANSIBLE_CONFIG for WSL mounts
├── terraform/
│   ├── .terraform.lock.hcl                  # Locks hashicorp/aws provider v5.100.0
│   ├── main.tf                              # Root Terraform config invoking modules/ec2
│   ├── variables.tf                         # Input variables with format/range validations
│   ├── outputs.tf                           # Root outputs for instance, SG, VPC, and subnet
│   ├── environments/
│   │   └── dev.tfvars.example               # Example tfvars (real dev.tfvars is gitignored)
│   └── modules/ec2/
│       ├── main.tf                          # VPC, public subnet, IGW, route table, SG, EC2 instance
│       ├── variables.tf                     # Module inputs
│       └── outputs.tf                       # Module outputs
└── tests/
    └── test_app.py                          # Flask unittest suite (7 test cases)
```

---

## 6. Terraform Infrastructure

The root configuration in `terraform/main.tf` invokes `terraform/modules/ec2/` to provision a dedicated single-instance environment without modifying the AWS account's default VPC:

- **Resources defined (`7`):**
  1. `aws_vpc.main`: Dedicated VPC (`10.42.0.0/16` default) with DNS support and DNS hostnames enabled.
  2. `aws_subnet.public`: Public subnet derived via `cidrsubnet(var.vpc_cidr, 8, 1)` (`10.42.1.0/24`) in the first sorted available AZ (`map_public_ip_on_launch = false`).
  3. `aws_internet_gateway.main`: Internet Gateway attached to `aws_vpc.main`.
  4. `aws_route_table.public`: Routes `0.0.0.0/0` to the Internet Gateway.
  5. `aws_route_table_association.public`: Associates `aws_subnet.public` with `aws_route_table.public`.
  6. `aws_security_group.instance`:
     - **Ingress:** `TCP/22` restricted strictly to `var.ssh_allowed_cidr` (`/32`).
     - **Egress:** `UDP/53` and `TCP/53` to the VPC resolver (`cidrhost(var.vpc_cidr, 2)/32`), plus `TCP/80` and `TCP/443` to `0.0.0.0/0` for OS package repositories.
  7. `aws_instance.this`: `t3.micro` instance with `associate_public_ip_address = true`, `monitoring = false`, encrypted `gp3` root EBS volume (`8` GiB default, `delete_on_termination = true`), and IMDSv2 enforced (`http_endpoint = "enabled"`, `http_tokens = "required"`).
- **Inputs (`terraform/variables.tf`):** `aws_region`, `project_name`, `environment`, `ami_id`, `instance_type`, `key_name`, `ssh_allowed_cidr`, `root_volume_size`, `vpc_cidr`, `tags` (with validations for AMI format, `/32` SSH CIDR, `/16`–`/20` VPC CIDR, and `>= 8` GiB integer volume size).
- **Outputs (`terraform/outputs.tf`):** `instance_id`, `instance_public_ip`, `instance_public_dns`, `security_group_id`, `vpc_id`, `subnet_id`.
- **Example vs. Local Variables:** `terraform/environments/dev.tfvars.example` is a tracked template with placeholder values; real deployment values belong in `terraform/environments/dev.tfvars`, which is ignored by `.gitignore`.

---

## 7. Ansible Automation

Ansible uses `ansible.cfg` (`roles_path = ./ansible/roles`) and `scripts/ansible-playbook.sh` (which sets `ANSIBLE_CONFIG` explicitly so WSL mounts do not ignore world-writable directories):

- **`base` role (`ansible/roles/base/tasks/main.yml`):** Updates apt cache, installs `curl`, `wget`, `vim`, `htop`, and `unzip`, creates `/opt/autoops`, and writes `/opt/autoops/system-info.txt` using `autoops_owner` / `autoops_group` (defaulting to `ansible`).
- **`flask_app` role (`ansible/roles/flask_app/`):**
  - Installs `python3-venv`, `python3-pip`, and `curl`.
  - Creates system group and non-root user `autoops` (`/usr/sbin/nologin`).
  - Deploys `app/app.py`, `app/requirements.txt`, `app/templates/index.html`, and `app/static/style.css` to `/opt/autoops/app`.
  - Installs dependencies into an isolated virtual environment at `/opt/autoops/venv` owned by `autoops:autoops`.
  - Templates `/etc/systemd/system/autoops-flask.service` (`--workers 2 --timeout 30 --bind 127.0.0.1:8000 app:app`, `Restart=always`, `RestartSec=5`, `WantedBy=multi-user.target`), enables and starts it on systemd hosts (with a non-systemd container fallback for local testing), flushes handlers, and verifies `http://127.0.0.1:8000/health` returns `200`.
- **`webserver` role (`ansible/roles/webserver/`):**
  - Installs and starts Nginx.
  - When `webserver_enable_proxy: false` (default for `ansible/playbooks/site.yml`), serves the static HTML landing page (`/var/www/html/index.html`) for local Docker testing.
  - When `webserver_enable_proxy: true` (set in `ansible/playbooks/aws_ec2.yml`), deploys `/etc/nginx/sites-available/autoops.conf`, enables it under `sites-enabled/`, removes `sites-enabled/default`, validates syntax with `nginx -t`, reloads Nginx safely, and verifies `http://127.0.0.1/health` returns `200`.

---

## 8. Flask Application

Implemented in `app/app.py` using a `create_app()` factory pattern and configured via environment variables (`APP_NAME`, `APP_VERSION`, `APP_ENV` / `FLASK_ENV`, `APP_STATUS`, defaulting to `AutoOps`, `1.0.0`, `production`, `healthy`):

- **`GET /`** — Renders `app/templates/index.html` (`app/static/style.css`) showing application name, version, environment, health status badge, server hostname, Python version, and UTC timestamp.
- **`GET /health`** — Returns HTTP `200` when `APP_STATUS == "healthy"` (`503` otherwise) with JSON:
  ```json
  {
    "application": "AutoOps",
    "environment": "production",
    "status": "healthy"
  }
  ```
- **`GET /api/status`** — Returns HTTP `200` JSON:
  ```json
  {
    "application": "AutoOps",
    "environment": "production",
    "hostname": "<server-hostname>",
    "python_version": "3.12.3",
    "status": "healthy",
    "version": "1.0.0"
  }
  ```
- **Error Handling (`app/app.py`):**
  - `404`: Returns `{"error": "Not Found", "status_code": 404}` for `/api/*`, `/health`, or JSON-preferring `Accept` headers; renders `index.html` with a notice and status `404` for browser requests.
  - `405`: Returns `{"error": "Method Not Allowed", "status_code": 405}` JSON.
  - `500`: Returns JSON for API/JSON requests or plain text `Internal Server Error` otherwise.

---

## 9. Local Docker Testing Workflow

`compose.yaml` defines a single local container (`managed-node`) built from `docker/managed-node/Dockerfile` (Ubuntu 24.04 with `openssh-server`, `python3`, `sudo`, and `nginx`). Its entrypoint (`docker/managed-node/entrypoint.sh`) installs the mounted SSH public key for user `ansible`, starts Nginx, and runs `sshd` in the foreground on port `22` (mapped to `127.0.0.1:2222` and HTTP `80` mapped to `8082`).

```bash
# Start local Docker managed node
docker compose up -d managed-node

# Verify Ansible SSH connectivity and run local static Nginx playbook
ANSIBLE_CONFIG=./ansible.cfg ansible managed_nodes -i ansible/inventory/hosts.ini -m ping
./scripts/ansible-playbook.sh -i ansible/inventory/hosts.ini ansible/playbooks/site.yml --check
./scripts/ansible-playbook.sh -i ansible/inventory/hosts.ini ansible/playbooks/site.yml
curl -I http://127.0.0.1:8082
```

*(Note: `autoops-managed-node` uses `sshd` as PID 1 rather than `systemd`, so full systemd behavior is tested on AWS EC2 while local container tests validate playbook tasks, roles, and Nginx proxying.)*

---

## 10. Setup & Execution Instructions

### Flask Unit Tests & Local Gunicorn Check
```bash
python3 -m venv .venv
.venv/bin/pip install -r app/requirements.txt
.venv/bin/python -m unittest discover -s tests -v

# Optional direct Gunicorn check
(cd app && ../.venv/bin/gunicorn --workers 2 --timeout 30 --bind 127.0.0.1:8000 app:app)
```

### Terraform Provisioning
```bash
cd terraform
cp environments/dev.tfvars.example environments/dev.tfvars
# Edit environments/dev.tfvars with region, AMI ID, EC2 key pair name, and your public IPv4 /32

terraform init
terraform fmt -check -recursive
terraform validate

mkdir -p ~/autoops-secure && chmod 700 ~/autoops-secure
AWS_PROFILE=<your-aws-profile> AWS_REGION=ap-south-1 terraform plan \
  -var-file=environments/dev.tfvars \
  -out=~/autoops-secure/autoops.tfplan
AWS_PROFILE=<your-aws-profile> AWS_REGION=ap-south-1 terraform apply ~/autoops-secure/autoops.tfplan
```

### Ansible Deployment to AWS EC2
```bash
cp ansible/inventory/aws_ec2.ini.example ansible/inventory/aws_ec2.ini
# Replace <EC2_PUBLIC_IP> with: terraform -chdir=terraform output -raw instance_public_ip

./scripts/ansible-playbook.sh -i ansible/inventory/aws_ec2.ini ansible/playbooks/aws_ec2.yml --syntax-check
ANSIBLE_CONFIG=./ansible.cfg ansible aws_ec2 -i ansible/inventory/aws_ec2.ini -m ping
./scripts/ansible-playbook.sh -i ansible/inventory/aws_ec2.ini ansible/playbooks/aws_ec2.yml

# Verify over SSH loopback (ports 80 and 8000 are not exposed externally)
ssh -i ~/.ssh/autoops-key.pem ubuntu@<EC2_PUBLIC_IP> \
  "sudo systemctl status autoops-flask --no-pager && sudo nginx -t && curl -i http://127.0.0.1/health && curl -i http://127.0.0.1/api/status"
```

---

## 11. Security Practices

- **Inbound SSH restricted to `/32`:** Security group inbound permits only `TCP/22` from a validated single-host `/32` IPv4 CIDR; ports `80` (HTTP) and `8000` (Gunicorn) have no public inbound rules.
- **Explicit outbound rules:** Security group egress restricts DNS (`UDP/53` and `TCP/53`) to the VPC resolver (`cidrhost(var.vpc_cidr, 2)/32`) while permitting outbound HTTP (`TCP/80`) and HTTPS (`TCP/443`) to `0.0.0.0/0` for OS package repositories.
- **Non-root local WSGI binding:** Gunicorn runs as non-root system user `autoops` (`/usr/sbin/nologin`) and binds strictly to `127.0.0.1:8000`.
- **Instance & storage hardening:** IMDSv2 is required (`http_tokens = "required"`), and the `8` GiB `gp3` root EBS volume is encrypted at rest.
- **Git hygiene:** `.gitignore` excludes `.env*`, `*.tfstate*`, `*.tfplan`, `*.tfvars` (while keeping `dev.tfvars.example`), `ansible/inventory/aws_ec2.ini`, `*.pem`, `*.key`, `.venv/`, and local AWS CLI installers. Example files contain only placeholder values.

---

## 12. Testing & Verified Results

### Current Local Verification (Verified in Phase 3)
- **Terraform (`terraform fmt -check -recursive` & `terraform validate`):** Passed (`exit 0`, `Success! The configuration is valid.`).
- **Ansible syntax checks (`site.yml` & `aws_ec2.yml`):** Both passed (`exit 0`).
- **Flask unit tests (`.venv/bin/python -m unittest discover -s tests -v`):** **`7` passed, `0` failed** (`0.135s`), covering `/`, `/health`, `/api/status`, env-var configuration, `404` HTML/JSON, and `405` JSON.
- **Docker Compose (`docker compose config --quiet` & `--services`):** Passed (`exit 0`); confirmed only `managed-node` is defined.
- **Git hygiene (`git diff --check` & `git ls-files`):** Passed (`exit 0`); zero secrets, keys, `.env`, `.tfstate`, `.tfplan`, real `.tfvars`, or `aws_ec2.ini` tracked or staged.

### Previously Verified Local & AWS Deployment Results (Phase 6)
- **Local Gunicorn & isolated container proxy tests:** Gunicorn (`127.0.0.1:8000`) and an isolated Ubuntu 24.04 Docker container test verified `/`, `/health`, `/api/status`, and `404` handling through Nginx, with Ansible Run 2 reaching `changed=0` (`ok=23, failed=0`).
- **AWS EC2 deployment (`aws_ec2.yml`):**
  - Run 1: `ok=24, changed=15, unreachable=0, failed=0, skipped=6`.
  - Run 2 (idempotency): `ok=22, changed=0, unreachable=0, failed=0, skipped=5`.
  - Verified on EC2 via SSH: `autoops-flask` `enabled` and `active` as user `autoops` on `127.0.0.1:8000`, `nginx` `active` and `nginx -t` passed, controlled `systemctl restart autoops-flask` kept the service `active` with `/health` returning `200`, and SSH loopback `http://127.0.0.1/` returned `200` on `/`, `/health`, `/api/status` and `404` on `/api/invalid`.

*(Note: Current live AWS instance runtime state was not re-queried during Phase 3–4 local verification.)*

---

## 13. Limitations & Future Improvements

- **No public HTTP exposure tested:** Security group ingress permits SSH `/32` only; HTTP endpoints on EC2 were verified solely via SSH loopback (`http://127.0.0.1/`).
- **No EC2 reboot test:** Boot persistence (`systemctl is-enabled autoops-flask`) was verified via systemd configuration rather than an actual instance reboot.
- **Single-node development architecture:** Not designed for high availability, autoscaling, HTTPS/TLS termination, or automated CI/CD pipelines.
- **Dynamic IP dependency:** Changing client ISP IPs require updating `ssh_allowed_cidr` in `dev.tfvars`, and stopping/starting EC2 rotates its ephemeral public IPv4 (requiring an `aws_ec2.ini` update).
- **Potential future improvements:** Add HTTPS termination with a domain/ACM or Certbot, add GitHub Actions CI for `terraform validate` / `ansible-playbook --syntax-check` / `unittest`, and optionally add an Elastic IP if a static endpoint is needed.

---

## 14. Cost Considerations & Teardown

- **Cost drivers in `ap-south-1`:** Running `t3.micro` compute, an attached public IPv4 address (billed hourly while the instance runs), and the `8` GiB `gp3` root EBS volume (billed continuously even while the instance is stopped). Detailed CloudWatch monitoring (`monitoring = false`), NAT Gateways, Elastic IPs, and Load Balancers are intentionally omitted.
- **Stop the EC2 instance when idle** (pauses compute and public IPv4 charges; EBS storage charges continue):
  ```bash
  aws ec2 stop-instances --instance-ids <INSTANCE_ID> --profile <your-aws-profile> --region ap-south-1
  ```
- **Destroy all Terraform-managed AWS resources when finished with the project:**
  ```bash
  cd terraform
  AWS_PROFILE=<your-aws-profile> AWS_REGION=ap-south-1 terraform destroy -var-file=environments/dev.tfvars
  ```
