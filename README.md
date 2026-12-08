# AutoOps: Automated Infrastructure Provisioning, Configuration Management & Continuous Monitoring

> **Current Status:** Active development — **Local Docker + Ansible workflow** and **Terraform AWS IaC (formatted, initialized, validated, and planned: 7 additions, 0 changes, 0 deletions)** are complete. **AWS infrastructure has not yet been applied (`terraform apply` pending)**; Puppet, Nagios Core, Flask application code, and end-to-end integration remain pending.

---

## 1. Project Overview

**AutoOps** is an integrated DevOps infrastructure automation framework designed to coordinate cloud provisioning, configuration management, desired-state enforcement, web application deployment, and continuous service monitoring.

The project brings together **Terraform**, **Ansible**, **Puppet**, **Nagios Core**, **Docker**, **Nginx**, **Python/Flask**, **Bash**, and **AWS** (VPC, EC2, EBS, Security Groups, IAM) into a structured, reproducible pipeline tested locally first and then extended to AWS.

---

## 2. Problem Statement

Manual server administration—provisioning instances, installing packages, configuring web servers, deploying applications, and checking service health—leads to recurring operational issues:

- Configuration drift and inconsistencies across environments.
- Manual, error-prone, and non-reproducible server setups.
- Slow or inconsistent application deployments.
- Delayed detection of service, host, or resource failures.
- Disconnected workflows when provisioning, configuration, and monitoring are handled ad hoc.

AutoOps addresses these problems by separating responsibilities across purpose-built automation layers while keeping configuration declarative, version-controlled, and testable locally before cloud deployment.

---

## 3. Project Objectives

- Provision isolated AWS networking and compute resources declaratively using **Terraform** modules.
- Enforce cloud security baselines (least-privilege IAM with MFA and temporary credentials, restricted `/32` SSH ingress, IMDSv2 enforcement, and encrypted `gp3` EBS storage).
- Automate repeatable Ubuntu 24.04 server setup and Nginx deployment using **Ansible** roles, validated first against a local **Docker** managed node.
- Enforce ongoing desired configuration state and detect drift using **Puppet** *(planned)*.
- Monitor hosts, services, and application health using **Nagios Core** and custom Python/Bash plugins *(planned)*.
- Deploy a lightweight **Flask** monitoring dashboard behind **Nginx** *(planned)*.

---

## 4. Architecture Overview

AutoOps separates infrastructure, configuration, enforcement, application delivery, and monitoring into distinct layers:

1. **Provisioning Layer (Terraform):** Defines an isolated AWS VPC (`10.42.0.0/16` by default), a public `/24` subnet, an Internet Gateway, a public route table, a least-privilege security group, and a `t3.micro` Ubuntu 24.04 EC2 instance.
2. **Local Validation Layer (Docker + Compose):** Runs an Ubuntu 24.04 `managed-node` container with SSH and Nginx (`compose.yaml`) to test Ansible roles safely without cloud cost.
3. **Configuration & Deployment Layer (Ansible):** Executes idempotent `base` and `webserver` roles over SSH to install utilities, prepare `/opt/autoops`, and configure Nginx.
4. **Desired-State Layer (Puppet — Planned):** Enforces packages, files, and service states to detect and remediate configuration drift.
5. **Observability & Application Layer (Nagios Core + Flask — Planned):** Hosts a Flask dashboard behind Nginx and monitors host/service health.

---

## 5. Architecture Diagram

```mermaid
flowchart LR
    Dev[Developer / Operator] --> Git[Git & GitHub]
    Dev --> Local[Docker Compose Local Lab]
    Local --> Node["Ubuntu 24.04 Managed Node (SSH:2222 / HTTP:8082)"]
    Dev --> TF["Terraform IaC (Planned: 7 AWS Resources)"]
    TF -. "Pending Apply" .-> AWS["AWS VPC + Subnet + IGW + SG + EC2 (Ubuntu 24.04)"]
    Ansible[Ansible Playbooks & Roles] --> Node
    Ansible -. "Next Phase" .-> AWS
    AWS -. "Planned" .-> Puppet[Puppet Desired-State Enforcement]
    AWS -. "Planned" .-> App[Nginx + Flask Dashboard]
    AWS -. "Planned" .-> Nagios[Nagios Core + Python/Bash Checks]
```

---

## 6. Technology Stack

| Layer | Technology | Role in AutoOps | Current State |
|---|---|---|---|
| **Infrastructure as Code** | Terraform (`>= 1.5.0`, tested on `1.17.2`), AWS Provider `~> 5.0` (`5.100.0`) | Provision VPC, subnet, IGW, routing, security group, EC2 | Configured, validated, planned (not applied) |
| **Cloud Platform** | AWS (VPC, EC2 `t3.micro`, EBS `gp3`, IAM) | Target cloud environment (`ap-south-1`) | IAM & auth configured; EC2 not yet deployed |
| **Local Container Lab** | Docker & Docker Compose | Local Ubuntu 24.04 SSH + Nginx managed node | Implemented & running locally |
| **Configuration Management** | Ansible (`ansible.cfg`, roles, playbooks) | Idempotent server setup & Nginx deployment | Implemented & verified on local Docker node |
| **Web Server** | Nginx | Serves landing page (and future Flask reverse proxy) | Configured via Ansible on local Docker node |
| **State Enforcement** | Puppet | Drift detection & configuration enforcement | Placeholder directory (`puppet/manifests/site.pp`) |
| **Monitoring** | Nagios Core + Python/Bash plugins | Continuous host, service, and HTTP checks | Placeholder directories (`nagios/`) |
| **Application** | Python & Flask | Lightweight target dashboard & health endpoint | Placeholder files (`app/app.py`, `app/requirements.txt`) |
| **Version Control** | Git & GitHub | Source tracking, documentation, security hygiene | Active |

---

## 7. Repository Structure

Based on the verified files currently in the repository:

```text
AutoOps/
├── .gitignore                               # Excludes tfstate, tfplan, tfvars, keys, credentials, local installers
├── README.md                                # Project documentation and verified progress
├── ansible.cfg                              # Ansible roles_path configuration
├── compose.yaml                             # Docker Compose setup (managed-node, monitoring)
├── ansible/
│   ├── inventory/
│   │   └── hosts.ini                        # Local Docker managed-node inventory (127.0.0.1:2222)
│   ├── playbooks/
│   │   └── site.yml                         # Main playbook applying base and webserver roles
│   └── roles/
│       ├── base/tasks/main.yml              # Package cache update, base utilities, /opt/autoops setup
│       └── webserver/
│           ├── handlers/main.yml            # Nginx reload handler
│           ├── tasks/main.yml               # Nginx install, service start, landing page deployment
│           └── templates/index.html.j2      # Jinja2 HTML template served by Nginx
├── docker/
│   └── managed-node/
│       ├── Dockerfile                       # Ubuntu 24.04 + OpenSSH + Python 3 + sudo + Nginx
│       └── entrypoint.sh                    # Mounts SSH public key, starts Nginx and sshd
├── scripts/
│   └── ansible-playbook.sh                  # Wrapper setting ANSIBLE_CONFIG for WSL mounts
└── terraform/
    ├── .terraform.lock.hcl                  # Provider dependency lockfile (hashicorp/aws 5.100.0)
    ├── main.tf                              # Root Terraform config calling modules/ec2
    ├── variables.tf                         # Input variables with CIDR/AMI/volume validations
    ├── outputs.tf                           # Instance, VPC, subnet, and security group outputs
    ├── environments/
    │   └── dev.tfvars.example               # Template tfvars (real dev.tfvars is gitignored)
    └── modules/ec2/
        ├── main.tf                          # VPC, subnet, IGW, route table, SG, EC2 instance
        ├── variables.tf                     # Module input variables
        └── outputs.tf                       # Module outputs
```

*(Local scaffolding placeholders for upcoming phases—such as `app/`, `puppet/`, `nagios/`, `docs/`, `tests/`, `scripts/setup.sh`, `docker/monitoring/`, and `ansible/group_vars/`—are not yet implemented or tracked.)*

---

## 8. Implementation Progress

### Completed & Verified

- **Terraform Infrastructure Code**
  - Modularized root configuration (`terraform/main.tf`) and EC2/network module (`terraform/modules/ec2/`).
  - Defines dedicated VPC (`10.42.0.0/16` default), public subnet (`10.42.1.0/24`), Internet Gateway, public route table and subnet association.
  - Defines security group with SSH ingress restricted to a validated `/32` CIDR and least-privilege egress (`53` TCP/UDP to VPC DNS resolver, `80`/`443` TCP for package repos).
  - Defines `t3.micro` Ubuntu 24.04 EC2 instance with encrypted 8 GiB `gp3` root EBS volume and IMDSv2 required (`http_tokens = "required"`).
  - Verified `terraform fmt -check -recursive`, `terraform validate`, `terraform init`, and `terraform plan` (`7 to add, 0 to change, 0 to destroy`, saved outside the repository).
- **AWS Security & Authentication Setup**
  - Dedicated IAM user with MFA enabled and temporary AWS CLI session authentication (no long-lived IAM access keys).
  - Least-privilege planning and deployment IAM policies configured; AWS caller identity verified.
  - Monthly AWS budget alert configured for cost monitoring.
- **Local Docker & Ansible Workflow**
  - Ubuntu 24.04 `autoops-managed-node` container built and running via Docker Compose (`2222->22`, `8082->80`).
  - Ansible SSH connectivity (`ansible -m ping` -> `pong`), `site.yml` playbook execution, and `--check` idempotency verified against `managed-node`.
  - Nginx confirmed serving HTTP `200 OK` on local port `8082`.

### Partially Completed (Placeholders Present)

- `app/app.py`, `app/requirements.txt`, `puppet/manifests/site.pp`, and `scripts/setup.sh` exist as empty (`0`-byte) placeholder files.
- `ansible/group_vars/`, `app/static/`, `app/templates/`, `docker/monitoring/`, `docs/`, `nagios/config/`, `nagios/plugins/`, `puppet/modules/`, and `tests/` exist as empty directories.

### Pending

- AWS EC2 deployment (`terraform apply` has **not** been executed).
- Post-deploy verification of AWS resources, instance status checks, and SSH connectivity to EC2.
- Extending Ansible inventory to manage the deployed EC2 instance.
- Implementing Puppet manifests/modules and drift-correction tests.
- Implementing Nagios Core monitoring and custom Python/Bash plugins.
- Implementing the Flask monitoring dashboard and Nginx reverse proxy.
- End-to-end integration testing and final release.

---

## 9. Terraform Setup and Validation Instructions

Run these commands from the `terraform/` directory (in WSL/Linux with Terraform and an authenticated AWS CLI profile):

1. **Create a local variable file (ignored by Git):**
   ```bash
   cp environments/dev.tfvars.example environments/dev.tfvars
   # Edit environments/dev.tfvars with your target region, Ubuntu AMI ID,
   # existing EC2 key pair name, and your current public IPv4 in /32 form.
   ```
2. **Initialize providers and check formatting/syntax:**
   ```bash
   terraform init
   terraform fmt -check -recursive
   terraform validate
   ```
3. **Generate an execution plan securely outside the repository:**
   ```bash
   mkdir -p ~/autoops-secure && chmod 700 ~/autoops-secure
   AWS_PROFILE=<your-terraform-profile> terraform plan \
     -var-file=environments/dev.tfvars \
     -out=~/autoops-secure/autoops.tfplan
   ```
4. **Review the saved plan before any apply:**
   ```bash
   terraform show ~/autoops-secure/autoops.tfplan
   ```

> **Note:** `terraform apply` has intentionally not been executed yet; deployment requires explicit review of the plan and cost impact.

---

## 10. AWS Authentication and Security Approach

- **No long-lived access keys:** Authentication uses a dedicated IAM user protected by MFA and temporary AWS CLI credentials.
- **Least-privilege IAM separation:** Planning (read-only) and deployment permissions are separated rather than attaching `AdministratorAccess`.
- **No secrets in Git:** `.gitignore` excludes `*.tfstate*`, `*.tfplan`, `*.tfvars` (except `*.tfvars.example`), `*.pem`, `*.key`, `.env*`, `.aws/`, `credentials*`, and local policy artifacts.
- **Provider lockfile tracked:** `terraform/.terraform.lock.hcl` is committed to ensure reproducible provider checksums.

---

## 11. Ansible and Docker Local Testing Workflow

The local environment simulates an Ubuntu 24.04 target server using Docker Compose before deploying to AWS:

1. **Start the local managed node** (requires the public key path configured in `compose.yaml`):
   ```bash
   docker compose up -d managed-node
   ```
2. **Verify Ansible SSH connectivity:**
   ```bash
   ANSIBLE_CONFIG=./ansible.cfg ansible managed_nodes -i ansible/inventory/hosts.ini -m ping
   ```
3. **Run the playbook (or dry-run with `--check`):**
   ```bash
   ./scripts/ansible-playbook.sh -i ansible/inventory/hosts.ini ansible/playbooks/site.yml --check
   ./scripts/ansible-playbook.sh -i ansible/inventory/hosts.ini ansible/playbooks/site.yml
   ```
   *(The wrapper script sets `ANSIBLE_CONFIG` explicitly so Ansible does not ignore `ansible.cfg` on world-writable WSL `/mnt/c` mounts.)*
4. **Verify Nginx locally:**
   ```bash
   curl -I http://127.0.0.1:8082
   ```

---

## 12. Infrastructure Design and Security Considerations

- **Isolated VPC:** Provisions a dedicated `10.42.0.0/16` VPC and `10.42.1.0/24` public subnet without modifying the AWS account's default VPC.
- **Strict SSH ingress:** Inbound TCP/22 is restricted to a single validated `/32` IPv4 CIDR (`ssh_allowed_cidr`); `0.0.0.0/0` SSH access is disallowed by design and convention.
- **Restricted egress:** Outbound rules permit only DNS (`53` TCP/UDP) to the VPC resolver (`10.42.0.2/32`) and HTTP/HTTPS (`80`/`443` TCP) for OS package repositories.
- **Instance hardening:** Enforces IMDSv2 (`http_tokens = "required"`) to protect instance metadata, enables encryption on the `8` GiB `gp3` root EBS volume, and disables detailed CloudWatch monitoring (`monitoring = false`) to avoid unnecessary costs.
- **Variable validation:** `terraform/variables.tf` validates AMI ID format, `/32` SSH CIDR format, VPC prefix range (`/16`–`/20`), and minimum whole-number root volume size (`>= 8` GiB).

---

## 13. Cost Considerations

No AWS EC2/EBS charges from this project have been incurred yet because `terraform apply` has not been run. Once deployed in `ap-south-1` (Mumbai), cost drivers include:

- **EC2 `t3.micro` runtime:** On-demand hourly compute (eligible for AWS Free Tier if the account qualifies).
- **Public IPv4 address:** Billed hourly while an instance is running with a public IPv4 (unless covered by Free Tier allowance). Stopping the instance releases the auto-assigned public IPv4 and stops compute + IPv4 charges.
- **EBS `gp3` storage (`8` GiB):** Billed per GB-month continuously while the volume exists, even when the instance is stopped.
- **Data transfer & taxes:** Outbound internet transfer and applicable regional taxes (e.g., GST) apply to non-free-tier usage.
- **Cost controls:** Detailed monitoring is disabled, no NAT Gateway, Elastic IP, or Load Balancer is provisioned, and an account monthly budget alert is configured.

---

## 14. Current Limitations

- **AWS resources are planned, not deployed:** Terraform state does not exist yet, and EC2 SSH/Ansible verification has not been executed.
- **Dynamic ISP IP dependency:** Because SSH ingress is locked to a single `/32` CIDR, a changing client public IP requires updating `ssh_allowed_cidr` and re-applying.
- **Local inventory coupling:** `ansible/inventory/hosts.ini` and `ansible/roles/` currently target the local Docker `ansible` user (`127.0.0.1:2222`); an EC2-specific inventory targeting user `ubuntu` is needed for AWS integration.
- **Unimplemented downstream modules:** Puppet, Nagios Core, Flask app, and automated test suites are currently placeholders.
- **Local Docker monitoring container:** `compose.yaml` defines an `nginx:alpine` `monitoring` service placeholder, while only `managed-node` is currently active in local testing.

---

## 15. Planned Next Phases

1. **AWS Deployment & Verification:** Apply the reviewed Terraform plan in `ap-south-1`, verify all 7 resources, confirm IMDSv2 and encrypted EBS, and test SSH access as `ubuntu`.
2. **EC2 Ansible Integration:** Add a separate EC2 inventory without breaking the local Docker workflow and verify `ansible -m ping` against EC2.
3. **Puppet Desired-State Management:** Implement manifests and modules in `puppet/` to enforce packages, files, and services and demonstrate drift correction.
4. **Flask Application & Nginx Proxy:** Build the monitoring target application in `app/` and serve it behind Nginx.
5. **Nagios Core Monitoring & Testing:** Configure host/service checks, custom Python/Bash plugins in `nagios/`, and automated validation tests in `tests/`.

---

## 16. Author

- **Author:** Riddhima Rai (`ridddhhimaaa`)
- **Course:** INT333 – DevOps Advanced Configuration Management (B.Tech CSE)
- **Repository:** [AutoOps-Infrastructure-Automation](https://github.com/ridddhhimaaa/AutoOps-Infrastructure-Automation)
