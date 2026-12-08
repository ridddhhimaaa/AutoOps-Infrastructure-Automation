variable "aws_region" {
  description = "AWS region in which the instance and security group will be created."
  type        = string

  validation {
    condition     = length(trimspace(var.aws_region)) > 0
    error_message = "aws_region must not be empty."
  }
}

variable "project_name" {
  description = "Project identifier used in resource names and tags."
  type        = string
  default     = "autoops"
}

variable "environment" {
  description = "Deployment environment used in resource names and tags."
  type        = string
  default     = "dev"
}

variable "ami_id" {
  description = "Region-specific AMI ID for the instance."
  type        = string

  validation {
    condition     = can(regex("^ami-([0-9a-f]{8}|[0-9a-f]{17})$", var.ami_id))
    error_message = "ami_id must be a valid-format AMI identifier such as ami-0123456789abcdef0."
  }
}

variable "instance_type" {
  description = "EC2 instance type. The default is a small general-purpose instance; AWS charges may apply."
  type        = string
  default     = "t3.micro"
}

variable "key_name" {
  description = "Name of an existing EC2 key pair. The private key must remain outside this repository."
  type        = string

  validation {
    condition     = length(trimspace(var.key_name)) > 0
    error_message = "key_name must name an existing EC2 key pair."
  }
}

variable "ssh_allowed_cidr" {
  description = "Single IPv4 address in /32 form permitted to connect to SSH."
  type        = string

  validation {
    condition     = can(regex("/32$", var.ssh_allowed_cidr)) && can(cidrnetmask(var.ssh_allowed_cidr))
    error_message = "ssh_allowed_cidr must be a valid single IPv4 host CIDR ending in /32."
  }
}

variable "root_volume_size" {
  description = "Encrypted EC2 root volume size in GiB."
  type        = number
  default     = 8

  validation {
    condition     = var.root_volume_size >= 8 && floor(var.root_volume_size) == var.root_volume_size
    error_message = "root_volume_size must be a whole number of at least 8 GiB."
  }
}

variable "vpc_cidr" {
  description = "IPv4 CIDR for the dedicated VPC. An available /24-or-smaller subnet is derived from this range."
  type        = string
  default     = "10.42.0.0/16"

  validation {
    condition     = can(cidrnetmask(var.vpc_cidr)) && can(regex("/(1[6-9]|20)$", var.vpc_cidr))
    error_message = "vpc_cidr must be a valid IPv4 CIDR with a prefix between /16 and /20."
  }
}

variable "tags" {
  description = "Additional tags to apply to the EC2 instance and its root volume."
  type        = map(string)
  default     = {}
}