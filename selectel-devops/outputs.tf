output "public_ip" {
  description = "Public IPv4 address of the server."
  value       = openstack_networking_floatingip_v2.practice.address
}

output "application_url" {
  description = "URL of the frontend after cloud-init completes."
  value       = "http://${openstack_networking_floatingip_v2.practice.address}:5173"
}

output "ssh_command" {
  description = "SSH command for Ubuntu image."
  value       = "ssh ubuntu@${openstack_networking_floatingip_v2.practice.address}"
}
