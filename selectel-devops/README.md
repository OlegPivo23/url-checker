# Минимальная практика Terraform + Selectel

Конфигурация создаёт новый проект Selectel, проектного сервисного пользователя,
SSH-ключ, сеть, роутер, security group, небольшую VM (2 vCPU, 2 GB RAM), загрузочный
диск и публичный IP. Через cloud-init сервер устанавливает Docker, клонирует публичный
Git-репозиторий и запускает `docker compose up --build -d`.

## Перед запуском

1. Опубликуйте нужную ветку и все изменения в GitHub. Локальные незакоммиченные
   файлы сервер получить не сможет.
2. В Selectel создайте сервисного пользователя с ролями `member` на уровне аккаунта
   и `iam.admin`.
3. Создайте SSH-ключ, если его ещё нет:

   ```powershell
   ssh-keygen -t ed25519 -C "selectel-practice"
   ```

4. Скопируйте пример и заполните значения:

   ```powershell
   Copy-Item terraform.tfvars.example terraform.tfvars
   ```

   `terraform.tfvars` содержит секреты и исключён из Git.

## Запуск

```powershell
terraform init
terraform fmt -check
terraform validate
terraform plan
terraform apply
```

Если `terraform init` сообщает `Invalid provider registry host`, используйте
рекомендованное Selectel зеркало только для текущего терминала:

```powershell
$env:TF_CLI_CONFIG_FILE = "$PWD\terraform.rc.example"
terraform init
```

После создания:

```powershell
terraform output application_url
terraform output ssh_command
```

Cloud-init и сборка контейнеров занимают несколько минут. Прогресс на сервере:

```bash
sudo tail -f /var/log/cloud-init-output.log
```

## Удаление платных ресурсов

```powershell
terraform destroy
```

Команда удалит ресурсы, которыми управляет этот state, включая весь учебный проект.
