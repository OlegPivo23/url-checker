terraform {
  required_version = ">= 1.5.0"

  required_providers {
    selectel = {
      source  = "selectel/selectel"
      version = "~> 8.2"
    }
    openstack = {
      source  = "terraform-provider-openstack/openstack"
      version = "~> 2.1"
    }
  }
}

provider "selectel" {
  domain_name = var.selectel_account_id
  username    = var.selectel_username
  password    = var.selectel_password
  auth_region = var.region
  auth_url    = "https://cloud.api.selcloud.ru/identity/v3/"
}

provider "openstack" {
  auth_url    = "https://cloud.api.selcloud.ru/identity/v3"
  domain_name = var.selectel_account_id
  tenant_id   = selectel_vpc_project_v2.practice.id
  user_name   = selectel_iam_serviceuser_v1.terraform.name
  password    = selectel_iam_serviceuser_v1.terraform.password
  region      = var.region
}
