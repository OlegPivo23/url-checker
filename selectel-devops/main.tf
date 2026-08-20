resource "selectel_vpc_project_v2" "practice" {
  name = "terraform-practice"
}

resource "selectel_iam_serviceuser_v1" "terraform" {
  name     = "terraform-practice"
  password = var.project_user_password

  role {
    role_name  = "member"
    scope      = "project"
    project_id = selectel_vpc_project_v2.practice.id
  }
}

resource "selectel_vpc_keypair_v2" "practice" {
  name       = "terraform-practice"
  public_key = var.ssh_public_key
  user_id    = selectel_iam_serviceuser_v1.terraform.id
}

resource "openstack_compute_flavor_v2" "practice" {
  name      = "terraform-practice-2-2"
  vcpus     = 2
  ram       = 2048
  disk      = 0
  is_public = false

  lifecycle {
    create_before_destroy = true
  }

  depends_on = [selectel_iam_serviceuser_v1.terraform]
}

resource "openstack_networking_network_v2" "practice" {
  name           = "terraform-practice-network"
  admin_state_up = true

  depends_on = [selectel_iam_serviceuser_v1.terraform]
}

resource "openstack_networking_subnet_v2" "practice" {
  name       = "terraform-practice-subnet"
  network_id = openstack_networking_network_v2.practice.id
  cidr       = "192.168.42.0/24"
}

data "openstack_networking_network_v2" "external" {
  external = true

  depends_on = [selectel_iam_serviceuser_v1.terraform]
}

resource "openstack_networking_router_v2" "practice" {
  name                = "terraform-practice-router"
  external_network_id = data.openstack_networking_network_v2.external.id
}

resource "openstack_networking_router_interface_v2" "practice" {
  router_id = openstack_networking_router_v2.practice.id
  subnet_id = openstack_networking_subnet_v2.practice.id
}

resource "openstack_networking_secgroup_v2" "practice" {
  name        = "terraform-practice"
  description = "SSH and application access"
}

resource "openstack_networking_secgroup_rule_v2" "ssh" {
  direction         = "ingress"
  ethertype         = "IPv4"
  protocol          = "tcp"
  port_range_min    = 22
  port_range_max    = 22
  remote_ip_prefix  = "0.0.0.0/0"
  security_group_id = openstack_networking_secgroup_v2.practice.id
}

resource "openstack_networking_secgroup_rule_v2" "app" {
  direction         = "ingress"
  ethertype         = "IPv4"
  protocol          = "tcp"
  port_range_min    = 5173
  port_range_max    = 5173
  remote_ip_prefix  = "0.0.0.0/0"
  security_group_id = openstack_networking_secgroup_v2.practice.id
}

resource "openstack_networking_port_v2" "practice" {
  name               = "terraform-practice-port"
  network_id         = openstack_networking_network_v2.practice.id
  security_group_ids = [openstack_networking_secgroup_v2.practice.id]

  fixed_ip {
    subnet_id = openstack_networking_subnet_v2.practice.id
  }
}

data "openstack_images_image_v2" "ubuntu" {
  name        = "Ubuntu 22.04 LTS 64-bit"
  most_recent = true
  visibility  = "public"

  depends_on = [selectel_iam_serviceuser_v1.terraform]
}

resource "openstack_blockstorage_volume_v3" "boot" {
  name                 = "terraform-practice-boot"
  size                 = 20
  image_id             = data.openstack_images_image_v2.ubuntu.id
  volume_type          = "fast.${var.availability_zone}"
  availability_zone    = var.availability_zone
  enable_online_resize = true

  lifecycle {
    ignore_changes = [image_id]
  }
}

resource "openstack_compute_instance_v2" "practice" {
  name              = "terraform-practice"
  flavor_id         = openstack_compute_flavor_v2.practice.id
  key_pair          = selectel_vpc_keypair_v2.practice.name
  availability_zone = var.availability_zone
  user_data = templatefile("${path.module}/cloud-init.yaml.tftpl", {
    repository_url    = var.repository_url
    repository_branch = var.repository_branch
  })

  network {
    port = openstack_networking_port_v2.practice.id
  }

  block_device {
    uuid                  = openstack_blockstorage_volume_v3.boot.id
    source_type           = "volume"
    destination_type      = "volume"
    boot_index            = 0
    delete_on_termination = true
  }

  vendor_options {
    ignore_resize_confirmation = true
  }
}

resource "openstack_networking_floatingip_v2" "practice" {
  pool = "external-network"
}

resource "openstack_networking_floatingip_associate_v2" "practice" {
  port_id     = openstack_networking_port_v2.practice.id
  floating_ip = openstack_networking_floatingip_v2.practice.address
}
