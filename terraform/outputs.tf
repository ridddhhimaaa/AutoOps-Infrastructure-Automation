output "instance_id" {
  description = "ID of the provisioned EC2 instance."
  value       = module.ec2.instance_id
}

output "instance_public_ip" {
  description = "Public IPv4 address used for SSH management."
  value       = module.ec2.public_ip
}

output "instance_public_dns" {
  description = "Public DNS name used for SSH management."
  value       = module.ec2.public_dns
}

output "security_group_id" {
  description = "ID of the instance security group."
  value       = module.ec2.security_group_id
}

output "vpc_id" {
  description = "ID of the dedicated VPC."
  value       = module.ec2.vpc_id
}

output "subnet_id" {
  description = "ID of the public subnet containing the instance."
  value       = module.ec2.subnet_id
}