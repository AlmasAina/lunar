# Deploying janlunarindustries.com on AWS

Architecture (cost-conscious, no always-on servers except the database):

```
Route 53 ──► Amplify Hosting (Next.js SSR on managed compute, ACM certificate, CDN)
                 │  IAM compute role
                 ├──► Amazon RDS PostgreSQL (db.t4g.micro to start)
                 ├──► S3 media bucket ◄── CloudFront (public/ prefix only)   browsers upload directly via presigned POST
                 ├──► Amazon Bedrock (chatbot)          ├──► Amazon SES (inquiry emails)
                 └──► CloudWatch Logs (Amplify SSR logs) + alarms, AWS Budgets
Secrets: Secrets Manager (DB) / Amplify secret env vars (SSM Parameter Store)
```

Amplify's SSR compute runs all API routes (quotes, uploads, chatbot, admin), so a separate Lambda/API Gateway is not needed.

## 1. Core infrastructure (one stack per environment)

```bash
aws cloudformation deploy --stack-name janlunar-prod --template-file infra/aws/janlunar-infrastructure.yaml --capabilities CAPABILITY_NAMED_IAM --parameter-overrides EnvName=prod BudgetEmail=you@janlunarindustries.com MonthlyBudgetUsd=50
```

Repeat with `EnvName=dev` (and a smaller budget) for the development environment. Read the outputs:

```bash
aws cloudformation describe-stacks --stack-name janlunar-prod --query "Stacks[0].Outputs"
```

Creates: encrypted private S3 bucket + CloudFront (only `public/*` readable; customer artwork under `private/*` is never public), RDS PostgreSQL 16 (encrypted, 7-day backups, snapshot on delete), DB password in Secrets Manager, Amplify compute IAM role (S3, Bedrock, SES), CPU/storage alarms to SNS email, monthly AWS Budget with 80 % actual / 100 % forecast alerts.

**Database network access:** Amplify SSR compute is not inside your VPC, so the instance is `PubliclyAccessible`. Lock its security group down (allow 5432 only from where you need, require SSL via `?sslmode=require`), keep the generated 32-char password, and rotate it periodically. For stricter isolation use RDS Proxy/Aurora with the Data API or host on ECS/App Runner in a VPC instead.

Get the DB password:

```bash
aws secretsmanager get-secret-value --secret-id janlunar/prod/db --query SecretString --output text
```

`DATABASE_URL=postgresql://janlunar:<password>@<DatabaseEndpoint>:5432/janlunar?schema=public&sslmode=require`

## 2. Amplify Hosting app

1. Amplify console → **Create app → GitHub** → select this repository.
2. Connect branch `main` → **production**; connect branch `develop` → **development** (separate env vars pointing at the dev stack/database). Enable PR previews if wanted (use a dev DB).
3. Build settings: the repo's [`amplify.yml`](../amplify.yml) is detected. It runs `npm ci`, **lint, typecheck, unit tests and `prisma migrate deploy`** before `next build`. If any step fails the build stops and the currently deployed version keeps serving — failures never take the live site down.
4. App settings → **IAM roles → Compute role**: choose the `AmplifyComputeRoleArn` output. (This gives the server S3/Bedrock/SES access without access keys.)
5. Environment variables (per branch). Mark secrets as *secret* (stored in SSM Parameter Store):

| Name | prod value |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://janlunarindustries.com` |
| `DATABASE_URL` | from step 1 (secret) |
| `AUTH_SECRET` | `openssl rand -base64 48` (secret) |
| `STORAGE_DRIVER` | `s3` |
| `APP_AWS_REGION` | e.g. `us-east-1` |
| `S3_BUCKET` / `S3_PUBLIC_URL` | `MediaBucketName` / `MediaCdnUrl` outputs (or `https://media.janlunarindustries.com`) |
| `SMTP_HOST` `SMTP_PORT` `SMTP_USER` `SMTP_PASSWORD` | SES SMTP credentials (secret) |
| `MAIL_FROM`, `ADMIN_NOTIFY_EMAIL` | verified SES sender, sales inbox |
| `AI_PROVIDER` / `BEDROCK_REGION` / `BEDROCK_MODEL_ID` | `bedrock` / region / a model ID enabled in *Bedrock → Model access* |

`AWS_*` names are reserved by Amplify — that is why the app uses `APP_AWS_*`. `amplify.yml` writes these variables into `.env.production` at build time so the SSR runtime and middleware can read them.

6. First deploy, then create the owner account once (from your machine against the prod DB, or a one-off CloudShell):

```bash
DATABASE_URL="<prod url>" npm run admin:create -- owner@janlunarindustries.com "Owner" "AStrongPassword123" SUPER_ADMIN
```

Optionally seed demo content on **dev** only: `DATABASE_URL="<dev url>" npm run db:seed`.

## 3. Domain, HTTPS and www → apex

1. Amplify → **Hosting → Custom domains → Add domain** `janlunarindustries.com`.
   - If DNS is in **Route 53**, Amplify creates the records and an **ACM certificate** automatically.
   - Otherwise add the CNAME/ANAME records Amplify shows at your registrar (certificate validation CNAME + `www` CNAME + apex ALIAS/ANAME).
2. Map subdomains: apex `janlunarindustries.com` → `main`, and `www` → `main`, then set **Redirect www to apex (301)**. The app also enforces this in middleware based on `NEXT_PUBLIC_SITE_URL`, and every page emits a canonical URL on the apex domain.
3. Optional media domain: create an ACM certificate in **us-east-1** for `media.janlunarindustries.com`, add it as an alternate domain on the CloudFront distribution, add a Route 53 alias, and set `S3_PUBLIC_URL` accordingly.
4. Deep links such as `/products/industrial-safety-shirt` and `/blogs/industrial-workwear-guide` are server-rendered, so direct opens and refreshes work.

## 4. Email (SES)

Verify the domain `janlunarindustries.com` in SES (add the DKIM CNAMEs; Route 53 can do it in one click), request production access (leave the sandbox), create SMTP credentials, and set the `SMTP_*` variables. New quotation/contact inquiries are emailed to `ADMIN_NOTIFY_EMAIL` (or the Sales email from Admin → Contact).

## 5. AI chatbot (Bedrock)

Enable model access for your chosen model in the Bedrock console (same region as `BEDROCK_REGION`), set `AI_PROVIDER=bedrock` and `BEDROCK_MODEL_ID`. Verify the model ID in the console — IDs and inference-profile prefixes (`us.`, `eu.`) differ by region. The compute role already allows `bedrock:InvokeModel`. Without Bedrock (`AI_PROVIDER=none`) the assistant still answers from the database. Per-IP rate limiting (`CHAT_RATE_LIMIT_PER_MINUTE`) and short prompts keep costs predictable; review usage in *Admin → AI Chatbot* and the Bedrock CloudWatch metrics.

## 6. Monitoring & cost

- **Logs:** Amplify → Monitoring → *Hosting compute logs* (CloudWatch Logs group `/aws/amplify/<appId>`). API errors are logged with `[api]`, `[chat]`, `[email]`, `[storage]` prefixes.
- **Alarms:** the stack's RDS CPU/storage alarms email the budget address. Add an Amplify 5xx alarm from the Monitoring tab.
- **Budgets:** monthly budget with 80 % actual / 100 % forecast alerts (stack parameter `MonthlyBudgetUsd`). Enable Cost Explorer and *Billing → Billing preferences → Free tier alerts*.
- **Cost levers:** RDS `db.t4g.micro` single-AZ (largest fixed cost; free tier eligible in year one), CloudFront `PriceClass_100`, images optimised and cached by Next.js, immutable cache headers on media, direct-to-S3 uploads (no compute time spent on large files), no NAT gateways, no idle servers.

## 7. CI/CD and environments

- GitHub Actions ([`.github/workflows/ci.yml`](../.github/workflows/ci.yml)) runs lint, typecheck, unit, integration and Playwright E2E tests on every push/PR against a PostgreSQL service container.
- Recommended flow: feature branch → PR (CI green) → merge to `develop` (auto-deploys **dev** on Amplify) → test → merge `develop` into `main` (auto-deploys **production**). Protect `main` with required CI checks.
- Database migrations run in the Amplify pre-build (`prisma migrate deploy`). Write migrations to be backward compatible (add columns first, remove later) so the old version keeps working if a later step fails.

## 8. Rollback

- **App:** Amplify → *Deployments* for the `main` branch → pick the last good job → **Redeploy this version**. Or `git revert` the bad commit and push.
- **Database:** migrations are additive by design. To undo data damage, restore an RDS automated backup to a point in time (*RDS → Automated backups → Restore to point in time*) as a new instance and switch `DATABASE_URL`.
- **Media:** enable S3 versioning on the bucket if you want object-level rollback (small extra storage cost).

## 9. Go-live checklist

- [ ] Replace placeholder contact details, address, history and certifications in Admin
- [ ] Upload real product photography and set alt text
- [ ] Set the owner's WhatsApp number (Admin → WhatsApp) and verify the button
- [ ] Change the seeded admin password / remove the seed admin
- [ ] SES out of sandbox; send a test inquiry and confirm the email arrives
- [ ] Bedrock model access granted; ask the chatbot a product question
- [ ] Submit `https://janlunarindustries.com/sitemap.xml` in Google Search Console (verification code field in Admin → SEO)
- [ ] Confirm `https://www.janlunarindustries.com` 301s to the apex domain
