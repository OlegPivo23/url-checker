variable "selectel_account_id" {
  description = "Selectel account ID from the top-right corner of the control panel."
  type        = string
}

variable "selectel_username" {
  description = "Existing Selectel service user with account member and iam.admin roles."
  type        = string
}

variable "selectel_password" {
  description = "Password of the existing Selectel service user."
  type        = string
  sensitive   = true
}

variable "project_user_password" {
  description = "Password for the project-scoped service user created by Terraform."
  type        = string
  sensitive   = true
}

variable "ssh_public_key" {
  description = "Public SSH key contents, for example ssh-ed25519 AAAA..."
  type        = string
}

variable "region" {
  description = "Selectel pool."
  type        = string
  default     = "ru-7"
}

variable "availability_zone" {
  description = "Selectel pool segment."
  type        = string
  default     = "ru-7b"
}

variable "repository_url" {
  description = "Public Git repository cloned by cloud-init."
  type        = string
  default     = "https://github.com/OlegPivo23/url-checker.git"
}

variable "repository_branch" {
  description = "Published branch to deploy."
  type        = string
  default     = "main"
}
