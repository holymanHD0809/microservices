variable "namespace" {
  type    = string
  default = "default"
}

resource "kubernetes_namespace" "services" {
  metadata {
    name = var.namespace
  }
}


