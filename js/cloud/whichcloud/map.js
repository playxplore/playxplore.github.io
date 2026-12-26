// The map of all services: [group, what it is, other words people look for, AWS, Azure, Google Cloud, level]. Names checked in December 2026
const S = (g, list) => list.map((x) => [g, ...x]);
export const MAP = [
  ...S('Compute', [
    ['Virtual machines', 'server vm computer', 'EC2', 'Virtual Machines', 'Compute Engine', 'virtualmachines'],
    ['Autoscaling', 'grow more servers', 'EC2 Auto Scaling', 'Virtual Machine Scale Sets', 'Managed instance groups', 'scaling'],
    ['Load balancer', 'share traffic', 'Elastic Load Balancing', 'Load Balancer, Application Gateway', 'Cloud Load Balancing', 'scaling'],
    ['Containers without servers', 'docker', 'Fargate', 'Container Apps', 'Cloud Run', 'containers'],
    ['Container registry', 'docker images', 'ECR', 'Container Registry', 'Artifact Registry', 'containers'],
    ['Kubernetes', 'k8s cluster', 'EKS', 'AKS', 'GKE', 'kubernetes'],
    ['Functions', 'serverless code', 'Lambda', 'Functions', 'Cloud Run functions', 'functions'],
    ['Host a web app', 'paas website', 'Elastic Beanstalk', 'App Service', 'App Engine, Cloud Run', 'whichcompute'],
    ['Batch jobs', 'nightly calculations', 'Batch', 'Batch', 'Batch', 'whichcompute']]),
  ...S('Network', [
    ['Private network', 'vpc subnet', 'VPC', 'Virtual Network', 'VPC', 'vpc'],
    ['DNS', 'domain name', 'Route 53', 'DNS', 'Cloud DNS', 'dnscdn'],
    ['CDN', 'copies near the user fast', 'CloudFront', 'Front Door', 'Cloud CDN', 'dnscdn'],
    ['VPN', 'tunnel office', 'Site-to-Site VPN', 'VPN Gateway', 'Cloud VPN', 'joinnets'],
    ['Your own line to the cloud', 'cable office', 'Direct Connect', 'ExpressRoute', 'Cloud Interconnect', 'joinnets'],
    ['Private endpoint', 'without the internet', 'PrivateLink', 'Private Link', 'Private Service Connect', 'joinnets']]),
  ...S('Storage', [
    ['Object storage', 'bucket files photos', 'S3', 'Blob Storage', 'Cloud Storage', 'buckets'],
    ['Disks for machines', 'block storage', 'EBS', 'Managed Disks', 'Persistent Disk, Hyperdisk', 'disks'],
    ['Shared folders', 'nfs files', 'EFS, FSx', 'Files', 'Filestore', 'disks'],
    ['Archive', 'cold storage old files', 'S3 Glacier', 'Blob Storage, archive tier', 'Cloud Storage, Archive class', 'storageclass'],
    ['Backups', 'restore', 'AWS Backup', 'Backup', 'Backup and DR Service', 'recovery']]),
  ...S('Data', [
    ['SQL database', 'mysql postgres relational', 'RDS, Aurora', 'SQL Database, Database for PostgreSQL', 'Cloud SQL, AlloyDB', 'manageddb'],
    ['SQL around the world', 'global database', 'Aurora DSQL', 'Cosmos DB', 'Spanner', 'manageddb'],
    ['NoSQL database', 'key value document', 'DynamoDB', 'Cosmos DB', 'Firestore, Bigtable', 'nosql'],
    ['Cache', 'redis fast memory', 'ElastiCache', 'Managed Redis', 'Memorystore', 'nosql'],
    ['Data warehouse', 'analytics big questions', 'Redshift, Athena', 'Synapse Analytics', 'BigQuery', 'warehouse'],
    ['Data pipelines', 'etl', 'Glue', 'Data Factory', 'Dataflow, Data Fusion', 'warehouse'],
    ['Data streams', 'kafka events per second', 'Kinesis', 'Event Hubs, Stream Analytics', 'Pub/Sub, Dataflow', 'warehouse']]),
  ...S('Connect', [
    ['Queue', 'wait messages', 'SQS', 'Service Bus, Queue Storage', 'Cloud Tasks, Pub/Sub', 'queues'],
    ['Pub/sub', 'tell everybody notification', 'SNS', 'Service Bus topics', 'Pub/Sub', 'queues'],
    ['Events', 'react when something happens', 'EventBridge', 'Event Grid', 'Eventarc', 'queues'],
    ['API gateway', 'front door api', 'API Gateway', 'API Management', 'API Gateway, Apigee', 'gateways'],
    ['Workflows', 'steps in order', 'Step Functions', 'Logic Apps', 'Workflows', 'gateways']]),
  ...S('Identity and security', [
    ['Users, roles and rights', 'iam permissions login', 'IAM, IAM Identity Center', 'Entra ID, Azure RBAC', 'IAM, Cloud Identity', 'iamroles'],
    ['Keys for encryption', 'kms', 'KMS', 'Key Vault', 'Cloud KMS', 'encryption'],
    ['Passwords for programs', 'secrets', 'Secrets Manager', 'Key Vault', 'Secret Manager', 'encryption'],
    ['Firewall for web pages', 'waf attack', 'WAF', 'Web Application Firewall', 'Cloud Armor', 'threats'],
    ['Threat detection', 'security overview', 'GuardDuty, Security Hub', 'Defender for Cloud', 'Security Command Center', 'threats'],
    ['Rules for the whole company', 'governance policy', 'Organizations, SCPs', 'Azure Policy', 'Organization Policy', 'governance']]),
  ...S('Operate', [
    ['Metrics and alerts', 'monitoring slow', 'CloudWatch', 'Monitor', 'Cloud Monitoring', 'monitoring'],
    ['Logs', 'log lines', 'CloudWatch Logs', 'Monitor Logs', 'Cloud Logging', 'monitoring'],
    ['Traces', 'where the time goes', 'X-Ray', 'Application Insights', 'Cloud Trace', 'monitoring'],
    ['Who changed what', 'audit log', 'CloudTrail', 'Activity log', 'Cloud Audit Logs', 'monitoring'],
    ['Infrastructure as code', 'terraform template', 'CloudFormation, CDK', 'Bicep, ARM templates', 'Infrastructure Manager', 'infracode'],
    ['Build and release', 'ci/cd pipeline', 'CodeBuild, CodePipeline', 'Azure DevOps', 'Cloud Build, Cloud Deploy', 'cicd'],
    ['Costs and budgets', 'bill money', 'Cost Explorer, Budgets', 'Cost Management', 'Cloud Billing', 'costalarm'],
    ['Move servers', 'migration', 'AWS Transform (MGN)', 'Azure Migrate', 'Migrate to Virtual Machines', 'migrate']]),
  ...S('AI', [
    ['Big models behind an API', 'llm chat generative', 'Bedrock', 'Microsoft Foundry', 'Gemini platform', 'cloudai'],
    ['Train your own models', 'machine learning', 'SageMaker AI', 'Azure Machine Learning', 'Gemini platform', 'cloudai'],
    ['Speech to text', 'voice transcribe', 'Transcribe', 'Speech to Text', 'Speech-to-Text', 'cloudai'],
    ['Translate', 'languages', 'Translate', 'Translator', 'Translation AI', 'cloudai'],
    ['Read documents', 'ocr invoices receipts', 'Textract', 'Document Intelligence', 'Document AI', 'cloudai']]),
  ...S('Special', [
    ['Devices and sensors', 'iot', 'IoT Core', 'IoT Hub', 'none of its own, partners', ''],
    ['Desktops in the cloud', 'virtual desktop windows', 'WorkSpaces', 'Azure Virtual Desktop', 'none of its own, partners', ''],
    ['Call centre', 'contact center phone', 'Amazon Connect', 'Dynamics 365 Contact Center', 'Contact Center as a Service', ''],
    ['Send emails', 'mail newsletter', 'SES', 'Communication Services', 'none of its own, partners', '']]),
];
export const find = (q) => { const w = q.toLowerCase().split(/\s+/).filter(Boolean); if (!w.length) return []; return MAP.map((r) => { const hay = r.slice(0, 6).join(' ').toLowerCase(), name = r[1].toLowerCase(), own = r.slice(3, 6).join(' ').toLowerCase(); return [w.every((x) => hay.includes(x)) ? (w.some((x) => own.split(/[\s,]+/).includes(x)) ? 3 : 0) + (w.some((x) => name.includes(x)) ? 2 : 0) + 1 : 0, r]; }).filter(([n]) => n).sort((a, b) => b[0] - a[0]).map(([, r]) => r); };
