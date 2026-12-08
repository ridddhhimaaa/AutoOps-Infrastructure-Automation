variable "project_name" {
  description = "Project identifier used in resource names and tags."
  type        = string
}

variable "environment" {
  description = "Deployment environment used in resource names and tags."
  type        = string
}

variable "ami_id" {
  description = "Region-specific AMI ID for the instance."
  type        = string
}

variable "instance_type" {
  description = "EC2 instance type."
  type        = string
}

variable "key_name" {
  description = "Name of an existing EC2 key pair."
  type        = string
}

variable "ssh_allowed_cidr" {
  description = "IPv4 CIDR range permitted to connect to SSH."
  type        = string
}

variable "root_volume_size" {
  description = "Encrypted EC2 root volume size in GiB."
  type        = number
}

variable "vpc_cidr" {
  description = "IPv4 CIDR for the dedicated VPC."
  type        = string
}

variable "tags" {
  description = "Additional tags to apply to resources."
  type        = map(string)
}
