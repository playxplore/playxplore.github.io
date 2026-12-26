# Plan: How AWS, Azure and Google Cloud work

Name: **How AWS, Azure and Google Cloud work**. Look: container harbour in the evening (chosen by Ghanshyam on 26 December 2026).

## Goal

Somebody who has never opened a cloud console can, at the end:

- explain every important cloud service in a job interview, with its name on all three clouds
- open a free account safely, put a small web app online, and delete it again without a surprise on the bill
- find out why something doesn't work: a permission, a firewall, a wrong region, a limit

It starts at zero. A little command line helps, but level 6 explains what's needed.

## One course for all three clouds

AWS, Azure and Google Cloud solve the same problems with different names. So every level teaches **the concept once**, and then shows it on all three. A switch at the top (AWS, Azure, Google Cloud) changes the commands, the names and the drawings of the whole course. People follow one cloud and can compare at any time.

Where the three really differ, the level says so. Example: a VPC on Google Cloud is global, on AWS and Azure it belongs to one region.

## A practice cloud in the page

Reading about the cloud isn't enough, and a real account costs money after a mistake. So the course gets a small **practice cloud** that runs in the browser:

- a terminal that understands the real commands of `aws`, `az` and `gcloud` that the course teaches
- a console with the things you've created, a map of regions and networks, and a bill that goes up while things run
- real error messages, such as access denied or a connection that times out

**It's a simulation, and every page says so.** It creates nothing real, and its prices are examples with a date. The commands, their options and their answers are checked in the official documentation for each level.

Most levels end with **"Now for real"**: the same steps in a free account, what it costs, and how to delete everything again. Nobody needs an account to finish the course.

**What we can't check ourselves:** Claude can't open cloud accounts. Before the course goes live, one of us should do the "Now for real" steps once on each cloud.

## Free accounts (looked up on 26 December 2026, to be checked again before going live)

| | New accounts get | Good to know |
|---|---|---|
| AWS | 100 dollars, and up to 100 more for trying out services | The free plan ends after 6 months or when the credit is used up. It doesn't charge anything unless you switch to the paid plan |
| Azure | 200 dollars for 30 days, some services free for 12 months, others always | After 30 days, or without credit, services are switched off until you change to pay-as-you-go |
| Google Cloud | 300 dollars for 90 days, and a free tier that stays | The trial account closes if you don't upgrade |

## Levels

40 levels in nine parts, then the final boss.

| # | id | Level | The concept in one sentence | On AWS · Azure · Google Cloud | Game |
|---|---|---|---|---|---|
| | | **Start safely** | | | |
| 1 | whatcloud | What is the cloud? | You rent computers, storage and software over the internet, and pay for what you use instead of buying machines | all three | A shop gets ten times more visitors: buy servers or rent them, and watch the money |
| 2 | servicemodels | IaaS, PaaS and SaaS | The more the provider takes care of, the less you can change, and some things always stay your job: that's the shared responsibility model | EC2, Elastic Beanstalk · Virtual Machines, App Service · Compute Engine, App Engine | Something breaks: who has to repair it, you or the provider? |
| 3 | regions | Regions and availability zones | A region is a place in the world, and its availability zones have their own power, cooling and network, so one can fail alone | Regions and AZs on all three, edge locations | Place an app so that it's fast for its users and survives the loss of a zone |
| 4 | accounts | Accounts, projects and subscriptions | Everything you create belongs to a container that has an owner and a bill | Account, Organizations · Subscription, resource group, management group · Project, folder, organization | Sort the resources of a company until each team sees only its own |
| 5 | costalarm | Free accounts and budgets | A budget warns you, but it doesn't stop the spending by itself | AWS Budgets · Microsoft Cost Management · Cloud Billing budgets | A forgotten machine runs over the weekend: find everything that costs money |
| 6 | threeways | Console, CLI and Cloud Shell | The console, the command line and the SDKs all call the same API | `aws`, CloudShell · `az`, Azure Cloud Shell · `gcloud`, Cloud Shell | Do the same task with clicks and with one command |
| | | **Who may do what** | | | |
| 7 | iamroles | IAM: users, groups and roles | Authentication asks who you are, authorization asks what you may do, and a role is a set of permissions | IAM, IAM Identity Center · Microsoft Entra ID, Azure RBAC · IAM, Cloud Identity | Give five people exactly the access they need |
| 8 | leastpriv | Policies and least privilege | Everything is forbidden until a policy allows it, and nobody should get more than the job needs | IAM policy · role assignment with a scope · IAM policy binding | Read the policy, and make it smaller until only the right requests pass |
| 9 | machineid | Identities for programs | A program gets an identity with short-lived credentials instead of a saved key | IAM role · managed identity · service account | An access key is in the code: replace it without stopping the app |
| | | **Run your programs** | | | |
| 10 | virtualmachines | Virtual machines | A virtual machine is a rented computer with an image, a size and a disk, and it costs money while it runs | EC2 · Virtual Machines · Compute Engine | Start a web server, connect with SSH, and clean up |
| 11 | scaling | Load balancers and autoscaling | A load balancer spreads the requests over healthy machines, and autoscaling adds or removes machines | Elastic Load Balancing, EC2 Auto Scaling · Azure Load Balancer, Application Gateway, Virtual Machine Scale Sets · Cloud Load Balancing, managed instance groups | Set the rules, then the visitors come |
| 12 | containers | Containers | An image packs a program with everything it needs, so it runs the same everywhere | ECR, ECS with Fargate · Container Registry, Container Apps · Artifact Registry, Cloud Run | Build the image, push it, and run it without a server |
| 13 | kubernetes | Kubernetes | You describe the state you want, and Kubernetes keeps bringing the cluster back to it | EKS · AKS · GKE | Pods crash and nodes disappear: write the description that survives it |
| 14 | functions | Serverless functions | A function runs when an event arrives, scales by itself, and costs nothing while nobody calls it | Lambda · Azure Functions · Cloud Run functions | Connect events and functions until every photo gets a small copy |
| 15 | whichcompute | Choosing a compute service | Choose the service that needs the least care and still does what the program needs | everything from levels 10 to 14, plus Elastic Beanstalk · App Service · App Engine, and batch jobs | Six programs, six places: every choice shows its cost and its work |
| | | **Networks** | | | |
| 16 | vpc | Virtual networks and subnets | A virtual network is your own private part of the cloud, and a route decides whether a subnet can reach the internet | VPC · Virtual Network · VPC, with NAT gateways on all three | Draw the routes: the web server is public, the database never |
| 17 | firewalls | Firewall rules | A rule says which traffic may pass, from where and to which port | Security groups, network ACLs · network security groups · VPC firewall rules | Packets arrive: open what's needed, and nothing else |
| 18 | dnscdn | DNS, HTTPS and CDN | DNS turns a name into an address, a certificate makes HTTPS possible, and a CDN keeps copies close to the visitors | Route 53, Certificate Manager, CloudFront · Azure DNS, Front Door · Cloud DNS, Certificate Manager, Cloud CDN | Bring a page to visitors on four continents |
| 19 | joinnets | VPN, peering and private endpoints | Networks can be connected without sending the traffic over the open internet | Site-to-Site VPN, Direct Connect, PrivateLink, Transit Gateway · VPN Gateway, ExpressRoute, Private Link · Cloud VPN, Cloud Interconnect, Private Service Connect | Connect an office, two networks and a database |
| | | **Data** | | | |
| 20 | buckets | Object storage | Files lie as objects in a bucket, each with its own key, and they're private until you share them | S3 · Blob Storage · Cloud Storage | A bucket is open to the whole world: close it, and share one file for an hour |
| 21 | storageclass | Storage classes and lifecycle rules | Data that's rarely read can lie cheaper, but reading it costs more or takes longer | S3 storage classes, Glacier · access tiers · Standard, Nearline, Coldline, Archive | Write the rules that move ten years of files |
| 22 | disks | Disks and shared files | Block storage belongs to a machine, file storage is shared by many, and a snapshot is a copy of a disk at one moment | EBS, EFS · Managed Disks, Azure Files · Persistent Disk and Hyperdisk, Filestore | Give each program the right storage, then save a broken disk |
| 23 | manageddb | Managed SQL databases | The provider takes care of backups, updates and failover, and you take care of tables and queries | RDS, Aurora · Azure SQL Database, Azure Database for PostgreSQL · Cloud SQL, AlloyDB, Spanner | The database fails at noon: standby or read replica? |
| 24 | nosql | NoSQL databases and caches | NoSQL spreads the data by a key, and a cache keeps the answers that are needed all the time | DynamoDB, ElastiCache · Cosmos DB, Azure Managed Redis · Firestore, Bigtable, Memorystore | Choose the partition key before one server gets all the work |
| 25 | warehouse | Data warehouses and pipelines | A warehouse answers questions about huge amounts of data, and a pipeline brings the data there | Redshift, Athena, Glue, Kinesis · Synapse, Data Factory, Event Hubs · BigQuery, Dataflow, Pub/Sub | Ask a question about a billion rows without reading all of them |
| | | **Connect services** | | | |
| 26 | queues | Queues, pub/sub and events | A queue keeps work until somebody has time for it, and pub/sub tells everybody who wants to know | SQS, SNS, EventBridge · Service Bus, Event Grid · Cloud Tasks, Pub/Sub, Eventarc | Orders arrive faster than the invoices can be written |
| 27 | gateways | API gateways and workflows | A gateway is the front door of your services, and a workflow keeps many steps in order, also after an error | API Gateway, Step Functions · API Management, Logic Apps · API Gateway, Workflows | Build the way of an order, then the payment fails in the middle |
| | | **Keep it running** | | | |
| 28 | monitoring | Monitoring, logs and alerts | Metrics show that something is wrong, logs and traces show why, and the audit log shows who did it | CloudWatch, X-Ray, CloudTrail · Azure Monitor, Application Insights, Activity log · Cloud Monitoring, Cloud Logging, Cloud Audit Logs | The app is slow since 14:10: find the cause |
| 29 | infracode | Infrastructure as code | You write down what you want to have, and a tool creates, changes or deletes it, the same way every time | CloudFormation, CDK · Bicep, ARM templates · Terraform, which works on all three | Read the plan before you press apply: one line deletes a database |
| 30 | cicd | CI/CD and safe releases | Every change is built and tested by itself, and goes to a few users first | CodeBuild, CodePipeline · Azure DevOps, GitHub Actions · Cloud Build, Cloud Deploy | A bad version is on its way: stop it before everybody has it |
| 31 | recovery | Backups and disaster recovery | RPO says how much data you may lose, RTO says how long you may be offline, and both cost money | AWS Backup, Elastic Disaster Recovery · Azure Backup, Site Recovery · Backup and DR Service | A whole region is gone: does your plan hold? |
| 32 | troubleshoot | Troubleshooting | Go through it in order: identity, network, region, limits, then the program itself | access denied, timeouts, quotas, health pages on all three | Six broken setups, and you have to repair them |
| | | **Safe and affordable** | | | |
| 33 | encryption | Encryption and secrets | Data is encrypted on the way and where it lies, and passwords belong in a secret store | KMS, Secrets Manager · Key Vault · Cloud KMS, Secret Manager | Take five secrets out of a project and give each one a place |
| 34 | threats | Threat protection and compliance | Zero Trust means that every request is checked, and several layers protect better than one | WAF, Shield, GuardDuty, Security Hub, Artifact · Azure WAF, DDoS Protection, Defender for Cloud, Purview · Cloud Armor, Security Command Center | An attack in four steps: which layer stops which step? |
| 35 | governance | Governance: guardrails for a company | Rules for the whole organization stop mistakes before they happen, and tags show what belongs to whom | service control policies, Config, Control Tower · Azure Policy, resource locks · Organization Policy, labels | Three hundred projects without names: bring order into them |
| 36 | payless | Paying less | The right size, a promise for one or three years, spare capacity, and switching things off | Savings Plans, Reserved Instances, Spot · reservations, Spot VMs · committed use discounts, Spot VMs | Halve the bill without breaking anything |
| 37 | migrate | Moving to the cloud | You can move a program as it is, change a part, or build it again, and each way has its price | Migration Hub, DMS · Azure Migrate, Data Box · Migration Center, Database Migration Service, plus the Well-Architected frameworks | A company with eight old programs: choose the way for each |
| | | **Choose and explain** | | | |
| 38 | cloudai | AI services | You can call a ready-made model, change one, or train your own | Bedrock, SageMaker AI · Microsoft Foundry, Azure Machine Learning · Google's Gemini platform and its Model Garden | Three tasks: which needs an API, which needs training? |
| 39 | whichcloud | AWS, Azure or Google Cloud? | They can do nearly the same, so what counts is what a team knows, already uses and pays | the map of all services, to search, with the small ones too: IoT, virtual desktops, call centres, email | Four companies, four reasons |
| 40 | cloudtalk | The interview | Eight questions from easy to hard, new ones each time. The last one is a design question | all three | Practice interview |
| | boss | The final boss | Put a bakery's shop online in five steps: rights, network, services, the plan, the first visitor. Then comes the busiest day, and a zone fails | all three | Everything together. The busiest day is really computed |

## One interview question for each level

The short version of the answer. Every number and limit is checked in the official documentation when the level is built.

1. **What is cloud computing, and why do companies use it?** You rent computing over the internet and pay for what you use. I don't buy servers for the busiest day, I add capacity when I need it. It's also faster to start. The limit: a steady, big load can be cheaper on your own machines.
2. **What does the shared responsibility model mean?** The provider protects the buildings, the hardware and the services. I'm responsible for my data, my users and my settings. With a virtual machine, I also update the operating system. With a managed service, the provider does that.
3. **What's the difference between a region and an availability zone?** A region is a place, and it has several zones with their own power, cooling and network. I use several zones to survive the loss of a data centre. I use several regions for faraway users, for laws about data, or for disasters. More regions cost more and make the data harder to keep in step.
4. **How do you separate development and production?** With an account, a subscription or a project for each. So access, limits and costs are separate, and a mistake in one can't hurt the other. An organization on top sets the common rules.
5. **How do you keep a cloud bill under control?** I set a budget with alerts on the first day, give everything a tag, and look at the costs regularly. A budget only warns, so I also delete what I don't need. Typical surprises are forgotten disks, NAT gateways and data that leaves the cloud.
6. **When do you use the console, and when the CLI?** The console is good for looking around and trying something once. For everything that has to be repeated, I use the CLI or, better, infrastructure as code. All of them call the same API, so the same permissions count.
7. **What's the difference between authentication and authorization?** Authentication checks who somebody is, for example with a password and MFA. Authorization checks what this person may do. I give permissions to groups or roles, not to single people, because people change their jobs.
8. **What is least privilege?** Everybody gets only the permissions their job needs. I start with none and add what's missing. On AWS, an explicit deny always wins over an allow. The price is more work at the beginning, but a stolen login does less damage.
9. **How does a program get access to a bucket without a saved key?** It gets an identity: an IAM role on AWS, a managed identity on Azure, a service account on Google Cloud. The platform gives it credentials that are only valid for a short time. So there's no key in the code that somebody could steal.
10. **What do you choose when you start a virtual machine?** An image, a size, a disk, a network and who may connect. Then I check the price per hour. When it's stopped, the disk still costs money. On Azure, the machine also has to be deallocated.
11. **What's the difference between scaling up and scaling out?** Up means a bigger machine, out means more machines. Out has no hard end and survives the loss of a machine. For that, the machines may not keep anything important, such as sessions. A load balancer checks their health and only sends requests to healthy ones.
12. **What's the difference between a container and a virtual machine?** A virtual machine has its own operating system, a container shares the kernel of its host. So containers are smaller and start faster. They're separated less strictly. For a web app, I'd use a service that runs containers without servers.
13. **What does Kubernetes do, and when don't you need it?** It keeps the containers I describe running: it restarts them, spreads them over nodes, and rolls out new versions. It's worth it for many services and teams. For one or two services, a simpler container service is less work.
14. **What are the limits of serverless functions?** They have a maximum running time, so long jobs don't fit. The first call after a pause can be slow, that's called a cold start. They keep no state between calls. They're good for events and uneven load, and can get expensive under steady load.
15. **How do you choose a compute service?** I begin with the one that needs the least care. Short jobs that follow an event: a function. A web app in a container: a serverless container service. Many connected services: Kubernetes. Special software or a special operating system: a virtual machine.
16. **What makes a subnet public?** Its way to the internet. On AWS, that's a route to an internet gateway. The database is in a private subnet, and only the app can reach it. If private machines need updates, they go out through a NAT gateway, and nobody can come in through it.
17. **What's the difference between a security group and a network ACL?** A security group belongs to a machine and is stateful: the answer to an allowed request may always go back. A network ACL belongs to the subnet and is stateless, so both directions need a rule. It can also deny.
18. **What happens when you open a web page that uses a CDN?** DNS turns the name into the address of a place near me. If the file is there, it comes at once. If not, the CDN gets it from the origin and keeps a copy. After a change, I have to wait for the TTL, or clear the cache.
19. **How do you connect an office with a cloud network?** A VPN is quick and cheap, and goes encrypted over the internet. A dedicated line has a steady speed, but it costs more and takes weeks. For one single service, a private endpoint is often enough.
20. **How do you share a private file for a short time?** With a signed URL that expires. The bucket stays private. I also switch on the setting that blocks public access for the whole account, because open buckets are a classic data leak.
21. **How do you save money on storage?** With lifecycle rules: after 30 days into a cheaper class, later into the archive, and deleted at the end. I check the price for reading and the shortest time a file has to stay, or it gets more expensive than before.
22. **Object, block or file storage?** Objects for photos, backups and everything that's read over the web. Block storage for the disk of a machine or a database. File storage when many machines need the same folder. Objects are the cheapest, but you can't change a part of one.
23. **What's the difference between a standby and a read replica?** A standby in another zone is for availability: if the main database fails, it takes over. A read replica is for speed: it answers reading queries, and it may be a little behind. One doesn't replace the other.
24. **When do you choose NoSQL?** When I know the questions in advance, need very many reads and writes, and can live without joins. The most important decision is the partition key. If too many requests hit the same key, one part gets all the load. For everything else, I begin with SQL.
25. **Why not ask big questions in the app's database?** They'd slow it down for the users. A warehouse stores the data by columns and reads only the ones it needs. With BigQuery, I pay for the data a query reads, so I choose columns and use partitions.
26. **Why do you put a queue between two services?** So one can fail or be slow without the other noticing. The messages wait. Because a message can arrive twice, the work has to be idempotent. Messages that fail again and again go into a dead-letter queue.
27. **What does an API gateway do?** It's the one entrance for many services: it checks who's calling, limits the number of requests, and sends each one to the right service. The disadvantage is one more part that adds a little time and can fail.
28. **How do you find out why an app is slow?** The metrics tell me since when, and which part. A trace shows me where the time goes in a single request, and the logs of that part show the reason. If something was changed at that time, I look into the audit log. My alerts watch what users feel, not every number.
29. **What are the advantages of infrastructure as code?** The setup is in Git, so changes can be reviewed and repeated. I read the plan before I apply it, because it says what gets deleted. Two dangers: somebody changes things by hand, that's called drift. And the state file can contain secrets.
30. **How do you release a new version without risk?** Tests run first, by themselves. Then I use a canary release: a few percent of the users get the new version, and I watch errors and speed. If something is wrong, the traffic goes back to the old one. Changes to the database have to fit both versions.
31. **What do RPO and RTO mean?** RPO is how much data we may lose, measured in time. RTO is how long we may be offline. With daily backups, the RPO is up to 24 hours. A second region that runs all the time is fast but expensive. And a backup only counts if we've tried to restore it.
32. **A server doesn't answer. What do you do?** I go through it in order. Does it run, and in the region I'm looking at? A timeout points to the network: route, firewall, address. "Access denied" points to IAM. "Refused" means that the machine answers but the program isn't listening. Then I look at the logs and the limits.
33. **Encryption at rest and in transit: what's the difference?** At rest protects saved data, in transit protects data on its way, with TLS. The keys are in a key service that controls and records who uses them. Passwords go into a secret store, and they get changed regularly.
34. **What does Zero Trust mean?** Nobody is trusted only because they're inside the network. Every request is checked: who, from which device, for what. We plan as if somebody had already broken in, so we use small permissions and several layers.
35. **How do you stop teams from creating expensive or unsafe things?** With rules for the whole organization: only certain regions, no public buckets, a tag on everything. They're set at the top and count for all accounts below. I first let a rule only report, and block later, so nothing suddenly stops.
36. **When do you use spot machines?** For work that can be interrupted and repeated, such as batch jobs or tests. They're much cheaper, but the provider can take them back at short notice. For the load that's always there, I use a commitment for one or three years, and on demand for the rest.
37. **Which ways are there to move a program to the cloud?** Often they're called the seven Rs. The most common ones: rehost moves it as it is, replatform changes a part, such as a managed database, and refactor rebuilds it. Some programs are switched off, some stay where they are. I begin with a small one that isn't critical.
38. **Do you need your own model for an AI feature?** Usually not. I begin with a ready-made model behind an API and good instructions. If it needs our knowledge, I add search over our documents. Training is worth it for special tasks with enough good data.
39. **Which cloud would you choose?** All three can run nearly everything. I ask what the team already knows, which software and contracts the company has, where the data must be, and what it costs. Several clouds at once sound safe, but everything gets more complicated.
40. Practice interview: the questions from all levels, and at the end "How would you put a web shop online?"

## Is anything missing? The check against the official exams

The list was compared with the official topics of three exams for beginners and administrators (read on 26 December 2026). Passing them isn't the goal, but they show what the providers find important.

| Official topic | Levels |
|---|---|
| **AWS Cloud Practitioner (CLF-C02)** | |
| Cloud concepts, economics, migration, Well-Architected | 1, 2, 36, 37 |
| Security, shared responsibility, IAM, compliance | 2, 7, 8, 9, 33, 34 |
| Global infrastructure, compute, databases, networks, storage | 3, 10 to 25 |
| AI, analytics, integration, developer tools, other services | 25 to 30, 38, 39 |
| Prices, billing, support | 5, 35, 36, support plans in 32 |
| **Azure Fundamentals (AZ-900, skills of 20 July 2026)** | |
| Cloud concepts, service types, benefits | 1, 2, 3, 11 |
| Architecture, compute, network, storage, identity | 3, 4, 7 to 24, 34 |
| Costs, governance, tools, monitoring | 5, 6, 28, 29, 35, 36, Azure Arc in 39 |
| **Google Associate Cloud Engineer** | |
| Projects, billing, APIs, limits | 4, 5, 6, 32 |
| Planning and creating compute, data and networks | 10 to 27 |
| Operating: snapshots, versions, traffic, logs, backups | 11 to 13, 22, 28 to 31 |
| IAM and service accounts | 7, 8, 9 |

**Named only on the map in level 39:** IoT, virtual desktops, call centres, email, mobile backends, satellites and other special services. Almost nobody is asked about them.

**Not in this course:** SQL itself ("SQL basics"), what an API is ("How APIs and MCP work"), and how models work ("How a Transformer works"). The levels link there.

## Where it stands (26 December 2026)

All 40 levels, 39 films, the interview, the final boss and the poster are built. The course is hidden: only your own computer shows it on the home page. Still to do by a human: the "Now for real" steps once on each cloud, listening to the films, and a yes from Raunak.

## Order of the work

1. This list of levels gets a yes.
2. Three pictures of possible looks, one is chosen. No logos and no brand colours, because of GUIDE.md. Already taken or planned: moon base, sea chart, rainforest, ramen kitchen, Art Deco hotel, mountain railway, ice expedition, race track, newspaper, red desert, stepwell, baroque theatre.
3. The practice cloud, small at first, and one complete level with its game and film. Shown before the others are built.
4. All other levels, the interview, the final boss, the films and the poster.
5. All checks, and the "Now for real" steps once by a human.

## Sources

- AWS Certified Cloud Practitioner, exam guide: docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/
- Microsoft, study guide for exam AZ-900: learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-900
- Google Cloud, Associate Cloud Engineer exam guide: cloud.google.com/learn/certification/guides/cloud-engineer
- Names of the services on all three clouds: docs.cloud.google.com/docs/get-started/aws-azure-gcp-service-comparison (8 December 2026) and learn.microsoft.com/en-us/azure/architecture/aws-professional/. Names that aren't on these pages are checked when their level is built.
- Free accounts: aws.amazon.com/free, azure.microsoft.com/pricing/free-services, docs.cloud.google.com/free/docs/free-cloud-features
