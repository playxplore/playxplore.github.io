// "How AWS, Azure and Google Cloud work" in plain words and for an interview, without the harbour. js/lib/clear.js puts this into the levels.
export const CLEAR = {
  theme: ['harbour', 'harbor', 'ship', 'crane', 'quay', 'cargo'],      // the words of the story. They must not be needed in here: tools/check_course.mjs
  names: true, into: '.cl-intro',
  titles: ['What is it?', 'Why do we need it?', 'How does it work?'],
  whatcloud: {
    what: '**Cloud computing** means renting computing over the internet: computers, storage, networks and software. They stand in the data centers of a **cloud provider**, such as AWS, Microsoft Azure or Google Cloud.',
    why: 'Your own servers cost money before the first user arrives, and they take weeks to get. You also have to buy enough for your busiest day. In the cloud, you add computers when you need them, and give them back afterwards.',
    how: 'You ask for what you need, on a web page or with a command. A few moments later it runs. The provider measures what you use, and sends you a bill.',
    asked: [
      { q: 'What is cloud computing, and why do companies use it?', a: ['You rent computing, storage and software over the internet, on demand, and pay for what you use. The provider runs the data centers.', 'I don’t buy servers for the busiest day of the year. I add capacity when the load goes up and remove it afterwards, that’s called elasticity. Starting is also faster: a server is there in minutes, not in weeks.', 'The limit: I depend on the provider, and a bill can grow without anybody noticing. So I set a budget first.'], words: ['on demand', 'pay as you go', 'elasticity', 'data center'] },
      { q: 'Is the cloud always cheaper than your own servers?', a: ['No, it depends on the load. If it changes a lot, renting is usually cheaper, because my own servers would do nothing most of the time.', 'If the load is high and always the same, my own machines can be cheaper, or a commitment for one or three years with the provider.', 'I also count what people forget: power, repairs and the time of the team on one side, and data that leaves the cloud on the other.'], words: ['load', 'utilization', 'commitment', 'CapEx', 'OpEx'] },
    ],
  },
  servicemodels: {
    what: 'Three ways to rent computing. **IaaS** (Infrastructure as a Service) gives you machines, **PaaS** (Platform as a Service) runs your app, and **SaaS** (Software as a Service) is a finished program.',
    why: 'Looking after servers takes time: updates, repairs, backups. The more the provider does, the less work you have. But you can also change less. So every program needs its own answer.',
    how: 'Think of layers, from the building up to your data. The provider takes care of the lower ones, you of the upper ones. IaaS, PaaS and SaaS put the line in different places. That’s the **shared responsibility model**.',
    asked: [
      { q: 'What’s the difference between IaaS, PaaS and SaaS?', a: ['With IaaS I rent machines, storage and networks, for example EC2 or Compute Engine. I look after the operating system and everything above it.', 'With PaaS I only bring my app and my data, for example Azure App Service. The provider runs the system and the runtime.', 'SaaS is a finished program, such as Microsoft 365. I choose the one that gives me as much help as possible, and only as much control as I really need.'], words: ['IaaS', 'PaaS', 'SaaS', 'control'] },
      { q: 'What does the shared responsibility model mean?', a: ['The provider is responsible for the security of the cloud: buildings, hardware and the services. I’m responsible for my security in the cloud: data, users and settings.', 'Where the line is depends on the service. On a virtual machine I also update the operating system. With a managed database, the provider does that.', 'Data and access always stay with me, also with SaaS.'], words: ['shared responsibility', 'settings', 'operating system', 'managed service'] },
    ],
  },
  regions: {
    what: "A **region** is a place in the world where a provider runs data centers. It has several **availability zones**: groups of data centers with their own power, cooling and network.",
    why: "A region close to your users makes the app faster, and some laws say in which countries data may lie. Several zones protect you: when one data center fails, the app goes on in another one.",
    how: "You choose the region when you create something. Then you spread your servers over two or three zones. For disasters, you can keep a copy in a second region.",
    asked: [
      { q: "What’s the difference between a region and an availability zone?", a: ["A region is a place in the world. It has several availability zones with their own power, cooling and network, connected by fast lines.", "I use several zones so that the app survives when a data center fails. I use several regions for users far away, for laws about data, or for disasters.", "A second region costs more, and the data has to be kept in step."], words: ["region", "availability zone", "latency", "disaster"] },
      { q: "How do you choose a region?", a: ["First the law: where may the data be? Then the distance to the users, because every kilometre costs time.", "After that I check whether the services I need exist there, and what they cost. Both can be different from region to region."], words: ["data residency", "latency", "services", "price"] },
    ],
  },
  accounts: {
    what: "Everything you create in the cloud belongs to a box: an **account** on AWS, a **subscription** on Azure, a **project** on Google Cloud. An organization above them connects the boxes of a company.",
    why: "The box is a border for access, costs, limits and mistakes. If a test goes wrong in its own box, the real app isn’t touched. And everybody can see which team spends how much.",
    how: "Companies create at least one box for development and one for production. Groups above them put the boxes in order. Rules that are set at the top are inherited by everything below.",
    asked: [
      { q: "How do you separate development and production in the cloud?", a: ["Each gets its own account on AWS, its own subscription on Azure, or its own project on Google Cloud.", "So access, limits and costs are separate, and a mistake in development can’t hurt production.", "An organization on top sets the rules that count for all of them."], words: ["account", "subscription", "project", "organization"] },
      { q: "What’s a resource group on Azure?", a: ["It’s a box in a subscription for resources that belong together, for example everything of one app.", "I can give access to the whole group and see its costs. If I delete the group, everything in it is deleted, too. That’s practical for tests, and dangerous for anything else."], words: ["resource group", "subscription", "lifecycle"] },
    ],
  },
  costalarm: {
    what: "All three clouds give new accounts **credits** or free services to try. A **budget** is an amount for a month: the provider sends you a mail when a part of it is used up.",
    why: "In the cloud, a mistake costs money quietly. A forgotten machine or gateway goes on running, and you only see it on the bill. With a budget, you notice it after a day, not after a month.",
    how: "On the first day, you protect the main login with a second step (**MFA**) and set a budget with warnings. After every test, you delete what you’ve created. The budget itself doesn’t switch anything off.",
    asked: [
      { q: "How do you keep a cloud bill under control?", a: ["On the first day, I set a budget with alerts, for example at 50 and 80 percent. I know that it only warns and doesn’t stop anything.", "Everything gets a tag, so I can see which team or app spends the money. Then I look at the costs regularly.", "Typical surprises are disks of stopped machines, NAT gateways, load balancers without users, and data that leaves the cloud."], words: ["budget", "alert", "tag", "egress"] },
      { q: "What do you do first in a new cloud account?", a: ["I switch on MFA for the main login, and then I don’t use it for daily work any more.", "I create a user with fewer permissions, and set a budget with a warning. Only then do I start something.", "After every test, I delete what I don’t need."], words: ["MFA", "root user", "budget", "least privilege"] },
    ],
  },
  threeways: {
    what: "There are three ways to use a cloud. The **console** is a web page with buttons. The **CLI** is a program for typed commands. An **SDK** lets your own program do it.",
    why: "Clicking is easy, but nobody can repeat fifty clicks without a mistake. A command can be saved, shared and run again. And a program can react by itself, without a person.",
    how: "All three send a request to the same **API**. It checks who you are and what you may do. Then it does the work and answers. **Cloud Shell** gives you a terminal in the browser with everything installed.",
    asked: [
      { q: "When do you use the console, and when the CLI?", a: ["I use the console to look around, to read charts, and to do something for the first time.", "For everything that repeats, I use the CLI or a script. For a whole setup, I use infrastructure as code, because then the changes can be reviewed.", "All of them call the same API, so the same permissions count, and the audit log sees everything."], words: ["console", "CLI", "API", "infrastructure as code"] },
      { q: "A command says that you’re not allowed to do something, but it works in the console. What could be the reason?", a: ["Both ask the same API, so the permissions are the same. Most likely, I’m logged in as somebody else.", "I check which user, which account or project, and which region the CLI uses. For example with aws sts get-caller-identity, az account show, or gcloud config list."], words: ["identity", "project", "region", "credentials"] },
    ],
  },
  iamroles: {
    what: "**IAM** answers two questions for every request. **Authentication**: who are you? **Authorization**: what may you do? A **role** is a set of permissions with a name.",
    why: "Many people work in one cloud account. Without clear roles, everybody can delete everything, and one stolen password is enough for a disaster.",
    how: "People log in with a password and **MFA**. You put people with the same job into a **group**, and the group gets the role. When somebody changes the job, you change the group.",
    asked: [
      { q: "What’s the difference between authentication and authorization?", a: ["Authentication asks who you are, for example with a password and MFA. Authorization asks what you may do, for example with roles and policies.", "If I can’t log in, it’s authentication. If I’m logged in and get “access denied”, it’s authorization."], words: ["authentication", "authorization", "MFA", "role"] },
      { q: "How would you give a new team access to the cloud?", a: ["People log in with their normal company login, through single sign-on, and with MFA.", "I create a group for the team and give the group a role that fits the job. I don’t give permissions to single people.", "When somebody leaves the team, I take them out of the group, and when somebody leaves the company, the login is switched off."], words: ["single sign-on", "group", "role", "MFA"] },
    ],
  },
  leastpriv: {
    what: "A **policy** says which action is allowed on which resource. **Least privilege** means that everybody gets only what the job needs, and nothing more.",
    why: "Logins get stolen, and programs have mistakes. Then the only question is how much damage is possible. With small permissions, it stays small.",
    how: "At the beginning, everything is forbidden. A rule with **Allow** opens one thing. A rule with **Deny** closes it, and it always wins. You begin with little, and add what’s missing.",
    asked: [
      { q: "What does least privilege mean, and how do you do it?", a: ["Every person and every program gets only the permissions that the job needs, and only where it needs them.", "I start with a small ready-made role and add what’s missing. I avoid the star in policies.", "From time to time, I look at which permissions were really used, for example with IAM Access Analyzer, and I take away the rest."], words: ["least privilege", "policy", "scope", "wildcard"] },
      { q: "On AWS, one policy allows an action, and another one denies it. What happens?", a: ["It’s denied. An explicit deny always wins, however many policies allow it.", "If no policy says anything, it’s also denied. That’s the implicit deny."], words: ["explicit deny", "implicit deny", "allow"] },
    ],
  },
  machineid: {
    what: "Programs also need an identity. AWS calls it an **IAM role**, Azure a **managed identity**, and Google Cloud a **service account**. With it, a program gets **temporary credentials**.",
    why: "A saved **access key** can be copied, and works until somebody deletes it. Keys in public code are found by strangers within minutes. An identity has no key that you could lose.",
    how: "You attach the identity to the machine or the function, and give it a small role. The cloud hands out credentials that end by themselves. The program picks up new ones without your help.",
    asked: [
      { q: "How does your application get access to a bucket or a database?", a: ["I don’t save a key. The machine or the function gets an identity: an IAM role on AWS, a managed identity on Azure, or a service account on Google Cloud.", "The identity has a role with only the permissions it needs. The SDK gets temporary credentials by itself, and they end after a short time.", "If a service only accepts a password, I keep it in a secret store."], words: ["IAM role", "managed identity", "service account", "temporary credentials", "secret store"] },
      { q: "Somebody has put an access key into a public repository. What do you do?", a: ["First, I make the key invalid, because deleting the line isn’t enough. It’s still in the history.", "Then I check in the audit log what was done with it, and delete everything that a stranger has created.", "After that, I replace the key with an identity, and switch on a scan for secrets in the repository."], words: ["revoke", "audit log", "temporary credentials", "secret scanning"] },
    ],
  },
  virtualmachines: {
    what: "A **virtual machine** (VM) is a computer that you rent in the cloud. You choose an **image** with the operating system, a **size** with vCPUs and memory, and a **disk**.",
    why: "You can run nearly every program on it, also old ones, and you have full control. For that, you look after the operating system yourself.",
    how: "You start it with a command or a click, and get in with **SSH** and a private key. While it runs, you pay by the second. When it’s stopped, you still pay for the disk.",
    asked: [
      { q: "What do you choose when you create a virtual machine?", a: ["The region and the zone, the image with the operating system, the size with vCPUs and memory, and the disk.", "Then the network with its firewall rules, and how I get in. The machine also gets an identity with a small role.", "I start with a small size, measure how busy it is, and change it later."], words: ["image", "instance type", "disk", "firewall rule"] },
      { q: "You can’t connect to a virtual machine with SSH. How do you look for the mistake?", a: ["First, I read the error. “Timed out” is about the network, “permission denied” is about the login.", "With a timeout, I check whether the machine runs, whether I use the public address, and whether port 22 is open for my address.", "With “permission denied”, I check the user name and whether I use the right private key."], words: ["timeout", "port 22", "private key", "public IP address"] },
    ],
  },
  scaling: {
    what: "A **load balancer** spreads the requests over several machines, and only over healthy ones. **Autoscaling** changes the number of machines while it goes on.",
    why: "One machine can break, and it’s too small on some days and too big on others. With both helpers, the app stays reachable, and you don’t pay for machines that have nothing to do.",
    how: "The load balancer asks each machine regularly whether it’s healthy. Autoscaling measures, for example the processors, and stays between a **minimum** and a **maximum**. The machines stand in several zones.",
    asked: [
      { q: "How do you make a web app ready for a sudden crowd?", a: ["I put several machines in at least two zones behind a load balancer with health checks.", "Autoscaling adds machines when the processors get busy, for example at 60 percent. So there’s a reserve until the new ones are ready.", "The app is stateless, so that any machine can answer. If I know the time of the crowd, I plan the machines before."], words: ["load balancer", "health check", "autoscaling", "stateless"] },
      { q: "What’s the difference between scaling up and scaling out?", a: ["Scaling up means a bigger machine. It’s simple, but it needs a restart, and there’s a biggest size.", "Scaling out means more machines. It has hardly any limit, and one of them may fail. But the program has to be stateless.", "Web servers usually scale out, and databases often scale up first."], words: ["vertical scaling", "horizontal scaling", "stateless"] },
    ],
  },
  containers: {
    what: "A **container** is a running program with everything it needs. It’s started from an **image**, a finished package that’s built from a **Dockerfile**.",
    why: "A program needs the right version of its language and its packages. On another computer, they’re missing. The image brings them along, so the program runs the same everywhere.",
    how: "You write a Dockerfile, build the image, and push it to a **registry** with a **tag**. Then a service such as Fargate, Container Apps or Cloud Run starts as many containers from it as you need.",
    asked: [
      { q: "What’s the difference between a container and a virtual machine?", a: ["A virtual machine brings a whole operating system. A container shares the core of the operating system, and only brings the program with what it needs.", "So a container is smaller and often starts in seconds. A virtual machine keeps programs further apart, and gives me full control."], words: ["operating system", "image", "isolation"] },
      { q: "How do you bring a program online with a container?", a: ["I write a Dockerfile, build the image, and push it to a registry with a version as its tag.", "Then I run it with a service that looks after the servers, for example Fargate, Azure Container Apps or Cloud Run. I check that the port is right.", "If the new version has a mistake, I go back to the old image, because it’s still in the registry."], words: ["Dockerfile", "image", "registry", "tag", "rollback"] },
    ],
  },
  kubernetes: {
    what: "**Kubernetes** runs containers on many machines, the **nodes**. In a **Deployment**, you write down which image you want and how many **pods** of it.",
    why: "With many containers on many machines, nobody can restart everything by hand. Pods crash, machines die, and new versions come every day.",
    how: "Kubernetes compares again and again: what’s wanted, and what’s there? It repairs the difference by itself. A **Service** gives all pods one address, and a **readiness probe** keeps visitors away from pods that aren’t ready.",
    asked: [
      { q: "What does Kubernetes do, in simple words?", a: ["I describe the state I want, for example four copies of an image. Kubernetes compares it with the real state all the time, and repairs the difference.", "It puts pods on nodes, starts new ones when they crash, and replaces them step by step for a new version.", "For a single small app, it’s usually too much. Then I’d use a service that runs containers without a cluster."], words: ["desired state", "Deployment", "pod", "node"] },
      { q: "A pod doesn’t start. What do you do?", a: ["I look at the status with kubectl get pods, and at the events with kubectl describe pod.", "Pending usually means that no node has enough room. ImagePullBackOff means that the image can’t be fetched. With CrashLoopBackOff, I read the logs with kubectl logs."], words: ["Pending", "ImagePullBackOff", "CrashLoopBackOff", "kubectl"] },
    ],
  },
  functions: {
    what: "A **serverless function** is a small piece of code in the cloud. It runs when an **event** arrives, for example a new file, a request or a time of day.",
    why: "Much work is rare and short. A server for it would wait all day and cost money. A function costs nothing while nobody calls it, and when a thousand events come at once, it runs a thousand times.",
    how: "You upload the code and connect it with an event. You choose the memory and a **timeout**. You pay for each call, and for the time multiplied by the memory. After a pause, the first call is slower: a **cold start**.",
    asked: [
      { q: "When would you use a serverless function, and when not?", a: ["I use it for short work after an event: resizing a photo, answering a small request, or cleaning up at night. It scales by itself, and costs nothing when nobody calls it.", "I don’t use it for long computations, because functions have a time limit. With very many calls all day, a container can be cheaper.", "If a person is waiting, I also think of cold starts."], words: ["event", "timeout", "cold start", "pay per use"] },
      { q: "A function is called a million times, although only one file was uploaded. What happened?", a: ["Probably it writes its result into the same bucket that starts it. So each result starts it again, an endless loop.", "I stop it by setting the number of parallel runs to zero. Then I let it write into a different bucket, and set a limit and a cost alarm."], words: ["recursive loop", "concurrency limit", "trigger"] },
    ],
  },
  whichcompute: {
    what: "**Compute** means all services on which programs run. There are virtual machines, Kubernetes, containers without servers, app platforms, batch jobs and functions.",
    why: "If you take too much, you look after servers instead of working on your program. If you take too little, the program doesn’t run there. The choice decides about costs and work for years.",
    how: "You ask four questions: Does it need its own operating system? Are there many services? Does it only work after an event? Is it a long computation? Then you take the place with the least care.",
    asked: [
      { q: "How do you choose between a virtual machine, a container and a function?", a: ["I take the service that needs the least care and still does the job.", "For short work after an event, I use a function. For a web app, I use a container on a service without servers. A virtual machine is for programs that need their own operating system.", "I’d take Kubernetes when many teams run many services."], words: ["managed service", "event", "operating system", "operations"] },
      { q: "When would you not use Kubernetes?", a: ["For one or a few apps in a small team. The cluster costs money all the time, and somebody has to know it and keep it up to date.", "I’d start with a managed container service. Because the app is in a container, it can move to Kubernetes later."], words: ["operations", "control plane", "managed service"] },
    ],
  },
  vpc: {
    what: "A **virtual network** is your own closed network in the cloud. AWS and Google Cloud call it **VPC**, Azure calls it **VNet**. **Subnets** divide it into parts.",
    why: "A database shouldn’t be reachable from the internet. With a network of your own, you decide who can reach whom, and which way leads outside.",
    how: "You choose a range of addresses, for example 10.0.0.0/16, and give each subnet a part of it. A **route table** says where the packets go. A route to an internet gateway makes a subnet public. A **NAT gateway** only lets machines go out.",
    asked: [
      { q: "What’s the difference between a public and a private subnet?", a: ["The route. A public subnet has a route to an internet gateway, and a private one doesn’t.", "Load balancers lie in public subnets. App servers and databases lie in private ones.", "If a private machine needs updates, its route leads to a NAT gateway. Then it can go out, but nobody can come in."], words: ["route table", "internet gateway", "NAT gateway"] },
      { q: "What’s special about networks on Google Cloud, compared with AWS?", a: ["On Google Cloud, a VPC network is global, and its subnets are regional. So machines in two regions can be in the same network.", "On AWS, a VPC belongs to one region, and each subnet to one availability zone."], words: ["global VPC", "region", "availability zone"] },
    ],
  },
  firewalls: {
    what: "A **firewall rule** decides which traffic may reach a machine. It looks at the **source**, the **port** and the direction, and then allows or denies it.",
    why: "Machines on the internet are attacked all day long by programs that try every door. Every open port is a door. So you only open what’s really needed.",
    how: "At first, nothing may come in. You allow port 443 for everybody, and port 22 only for yourself. The firewall is **stateful**: the answer to an allowed request may go out by itself.",
    asked: [
      { q: "What’s the difference between a security group and a network ACL on AWS?", a: ["A security group protects a machine, more exactly its network interface. It’s stateful, and it only has rules that allow.", "A network ACL protects a whole subnet. It’s stateless, so I need rules for both directions. It can also deny, and the lowest number counts first."], words: ["stateful", "stateless", "subnet"] },
      { q: "How would you protect a database with firewall rules?", a: ["It lies in a private subnet, so there’s no way to it from the internet.", "Its rule only allows the port of the database, for example 5432, and only from the group of the app servers.", "I use the group as the source, not single addresses. So new servers from autoscaling can connect at once."], words: ["private subnet", "security group", "least privilege"] },
    ],
  },
  dnscdn: {
    what: "**DNS** turns a name into an address. A **certificate** makes HTTPS possible. A **CDN** keeps copies of your files close to the visitors.",
    why: "Nobody remembers 203.0.113.10. Without HTTPS, others can read along. And from Sydney to Frankfurt, every request takes a long time, even with the fastest server.",
    how: "You write **records** into DNS: A for an address, CNAME for another name. The cloud issues and renews the certificate. The CDN fetches a file once and keeps it as long as the **TTL** says.",
    asked: [
      { q: "What happens when you type an address into the browser?", a: ["DNS turns the name into an IP address. The browser connects to it, on port 443 for HTTPS.", "The server shows its certificate, and both agree on a secret key. Then the browser sends an HTTP request.", "The answer often comes from a CDN or through a load balancer. Then the browser fetches the pictures, styles and scripts, and draws the page."], words: ["DNS", "TLS", "HTTP", "CDN"] },
      { q: "What does a CDN do, and what do you have to look out for?", a: ["It keeps copies of files in many cities. Visitors get them from nearby, and my server has less work.", "The TTL decides how long a copy lives. When something changes, I clear the cache or give the file a new name.", "I never cache personal pages for everybody."], words: ["edge location", "TTL", "cache invalidation"] },
    ],
  },
  joinnets: {
    what: "Networks can be connected without opening them to the world: with a **VPN**, a **dedicated line**, **peering** or a **private endpoint**.",
    why: "The office needs the servers in the cloud, and the app needs its bucket. If all that went over public addresses, every one of them would be a door for strangers.",
    how: "A **VPN** encrypts the data on its way through the internet. A dedicated line is a cable of your own. **Peering** connects two networks. A **private endpoint** gives a service an address in your network.",
    asked: [
      { q: "How do you connect an office with the cloud?", a: ["Usually, I start with a site-to-site VPN. It’s encrypted, uses the existing internet connection, and is ready quickly.", "If there’s a lot of data, or if the speed always has to be the same, I use a dedicated line such as Direct Connect, ExpressRoute or Cloud Interconnect.", "The address ranges of the office and the cloud mustn’t overlap."], words: ["VPN", "Direct Connect", "ExpressRoute", "Cloud Interconnect"] },
      { q: "What does it mean that peering isn’t transitive?", a: ["If A is peered with B, and B with C, A still can’t reach C.", "For a few networks, I add the missing peering. For many, I use a hub, such as a Transit Gateway on AWS."], words: ["peering", "transitive", "hub and spoke"] },
    ],
  },
  buckets: {
    what: "**Object storage** keeps files as **objects** in **buckets**. On AWS, it’s S3, on Azure Blob Storage, on Google Cloud Cloud Storage.",
    why: "A normal disk gets full and belongs to one machine. A bucket never gets full, it’s cheap, and every program with the right can reach it over HTTPS.",
    how: "You upload an object under a name. The bucket is private at first, and an app reads it with a role. A **signed URL** opens one object for a limited time. **Versioning** keeps old versions.",
    asked: [
      { q: "How do you share a private file for a short time?", a: ["With a signed URL that expires. The bucket stays private.", "The link says which object it is and until when it’s valid, and it has a signature. Nobody can change it.", "I also switch on the setting that blocks public access for the whole account, because open buckets are a classic data leak."], words: ["signed URL", "Block Public Access"] },
      { q: "S3 has eleven nines of durability. Do you still need a backup?", a: ["Yes. Durability protects me against broken hardware, but not against mistakes or attackers.", "If somebody deletes or overwrites an object, it’s gone. So I switch on versioning, and keep important data in a second account, too."], words: ["durability", "versioning", "replication"] },
    ],
  },
  storageclass: {
    what: "A **storage class** decides what an object costs. Cheap classes cost less for storing, but more for reading. A **lifecycle rule** moves objects by their age.",
    why: "Most files are read a lot at first, and hardly ever again after some months. In the wrong class, you pay the full price for them for years.",
    how: "You write rules such as: after 30 days into a cheaper class, after a year into the **archive**, and delete after seven years. Look out for the price for reading, the shortest time, and how long you have to wait.",
    asked: [
      { q: "How do you save money on storage?", a: ["First, I look at how often the files are read, and how long they have to be kept.", "Then I write lifecycle rules: after 30 days into a cheaper class, later into the archive, and deleted at the end.", "I check the price for reading and the minimum storage duration. Otherwise, it can get more expensive than before."], words: ["storage class", "lifecycle rule", "minimum storage duration"] },
      { q: "When wouldn’t you use an archive class?", a: ["When somebody needs the data quickly. On AWS and Azure, restoring from the archive can take hours.", "And when the files are read often, or deleted soon. Then the price for reading or the shortest time makes it expensive."], words: ["retrieval time", "retrieval cost"] },
    ],
  },
  disks: {
    what: "**Block storage** is a disk for one machine. **File storage** is a folder for many machines. A **snapshot** is a copy of a disk at one moment.",
    why: "A bucket can only take whole files, over HTTPS. A database has to change small parts, thousands of times a second. And some programs only work with normal folders.",
    how: "You order a disk with a size and a speed (**IOPS**), and attach it to a machine. It lives on when the machine stops. **Local disks** don’t. Snapshots are made by a plan, and only store what has changed.",
    asked: [
      { q: "Object, block or file storage: when do you use which?", a: ["Objects for photos, backups and everything that’s read over the web. They’re the cheapest, but I can’t change a part of one.", "Block storage for the disk of a machine or a database.", "File storage when many machines need the same folder."], words: ["object storage", "block storage", "file storage"] },
      { q: "A database is slow, but the processor has nothing to do. Where do you look?", a: ["At the disk. I look at the IOPS and the throughput, and whether they’re at their limit.", "If so, I order more IOPS or a faster type of disk. But first, I check whether a missing index makes the database read too much."], words: ["IOPS", "throughput", "index"] },
    ],
  },
  manageddb: {
    what: "A **managed SQL database** is a database such as PostgreSQL that the cloud runs for you: RDS on AWS, Azure SQL Database, Cloud SQL on Google Cloud.",
    why: "Backups, updates and a copy that takes over are a lot of work, and mistakes there are expensive. The provider does it, so you can take care of your tables.",
    how: "You choose the size and switch on a **standby** in another zone. If the main database fails, the standby takes over. **Read replicas** answer reading queries. Backups let you go back to any moment of the last days.",
    asked: [
      { q: "What’s the difference between a standby and a read replica?", a: ["A standby in another zone is for availability. It’s always up to date, and takes over when the main database fails.", "A read replica is for speed. It answers reading queries, and it may be a little behind.", "One doesn’t replace the other. And neither of them replaces a backup, because both copy a wrong DELETE, too."], words: ["standby", "read replica", "replication lag", "backup"] },
      { q: "When would you still run a database on a virtual machine yourself?", a: ["When I need something that the managed service doesn’t offer: a special extension, an old version, or full access to the operating system.", "Then I have to do backups, updates and failover myself. So I’d only do it for a very good reason."], words: ["managed service", "operating system"] },
    ],
  },
  nosql: {
    what: "**NoSQL** databases such as DynamoDB, Cosmos DB or Firestore spread data over many machines. A **cache** such as Redis keeps frequent answers in memory.",
    why: "One database machine can only take a certain number of writes. And it’s a waste to compute the same answer a thousand times a second.",
    how: "The **partition key** decides where an item lies. A good key has many different values. If too much hits one value, you get a **hot partition**. The cache keeps answers for a short time, and then asks again.",
    asked: [
      { q: "When do you choose NoSQL?", a: ["When I know the questions in advance, need very many reads and writes, and can live without joins.", "The most important decision is the partition key. If too many requests hit the same key, one partition gets all the load.", "For everything else, I begin with SQL."], words: ["partition key", "hot partition", "join"] },
      { q: "How does a cache help, and what can go wrong?", a: ["The app asks the cache first. If the answer is there, the database has nothing to do.", "The data can be a little old, so I set a TTL that fits. And if the cache is suddenly empty, the whole load hits the database.", "So I never keep important data only in a cache."], words: ["cache hit", "TTL", "cache stampede"] },
    ],
  },
  warehouse: {
    what: "A **data warehouse** such as BigQuery, Redshift or Microsoft Fabric answers big questions about billions of rows. A **pipeline** brings the data there.",
    why: "A big question in the app’s database would slow it down for all customers. And it’s stored by rows, so it would have to read everything.",
    how: "The warehouse stores the data **by columns**, and only reads the ones that the query names. **Partitions**, for example by day, make it even less. The raw files lie in a **data lake**.",
    asked: [
      { q: "Why not ask big questions in the app’s database?", a: ["They’d slow it down for the users.", "A warehouse stores the data by columns and reads only the ones it needs.", "With BigQuery, I usually pay for the data that a query reads. So I choose columns, use partitions, and never write SELECT * on a big table."], words: ["OLTP", "OLAP", "column storage", "partition"] },
      { q: "What’s the difference between ETL and ELT?", a: ["With ETL, the data is cleaned before it’s loaded into the warehouse. With ELT, it’s loaded first, and cleaned there with SQL.", "In the cloud, ELT is often used, because the warehouse is strong enough, and the raw data is kept."], words: ["ETL", "ELT", "data lake"] },
    ],
  },
  queues: {
    what: "A **queue** keeps messages until a program has time for them. With **pub/sub**, every subscriber gets its own copy of each message.",
    why: "If one program calls the next one directly, both have to be fast and awake at the same moment. In a rush, work gets lost. A queue lets it wait.",
    how: "The shop writes the order into the queue and answers the customer at once. Workers fetch the messages and delete them when they’re done. What always fails goes into a **dead-letter queue**.",
    asked: [
      { q: "Why do you put a queue between two services?", a: ["Then the first one doesn’t have to wait for the second one. If the second one is slow or down, nothing gets lost.", "In a rush, the queue grows, and the workers take the messages at their own speed. I can add workers by the length of the queue.", "Because messages can arrive twice, I make the work idempotent."], words: ["decoupling", "buffer", "idempotent"] },
      { q: "What’s the difference between a queue and pub/sub?", a: ["In a queue, each message is done by one of the workers.", "With pub/sub, each subscription gets its own copy. So I can add a new receiver without changing the sender."], words: ["queue", "topic", "subscription"] },
    ],
  },
  gateways: {
    what: "An **API gateway** is one address in front of many programs. A **workflow** runs several steps in a fixed order, and remembers where it is.",
    why: "Otherwise, every program would have to check tokens and limit requests itself. And if an order stops in the middle, the customer has paid and gets nothing.",
    how: "The gateway checks the token, chooses the program by the path, and refuses with **429** if somebody asks too often. The workflow tries again after a mistake, and undoes steps if something fails for good.",
    asked: [
      { q: "What does an API gateway do?", a: ["It’s the common entry to many services. It checks who’s asking, sends each request to the right service, and limits how often a client may ask.", "So the services behind it can be simple, and I can change them without changing the address."], words: ["authentication", "routing", "rate limiting"] },
      { q: "An order has five steps, and the fourth one fails. What do you do?", a: ["First, I try again, with longer and longer pauses. Many mistakes are only short.", "If it fails for good, I undo the steps before: give the money back and the goods free. That’s a saga with compensation.", "A workflow service such as Step Functions remembers which steps are done."], words: ["retry", "exponential backoff", "saga", "compensation"] },
    ],
  },
  monitoring: {
    what: "**Monitoring** means that your app reports how it is. **Metrics** are numbers over time, **logs** are lines of text, and **traces** show the way of one request.",
    why: "You can’t walk up to a computer in the cloud and listen to its fan. Without monitoring, you hear about a problem from angry customers.",
    how: "An **alert** watches a metric that customers feel, such as the answer time, and calls you when it’s bad for several minutes. Then a trace shows where the time goes, and the logs show why. The **audit log** shows who changed something.",
    asked: [
      { q: "How do you find out why an app is slow?", a: ["The metrics tell me since when, and which part. A trace shows me where the time goes in a single request, and the logs of that part show the reason.", "If something was changed at that time, I look into the audit log.", "My alerts watch what users feel, not every number."], words: ["metrics", "trace", "logs", "audit log"] },
      { q: "What makes a good alert?", a: ["It watches something that users feel, such as latency or errors, and it waits for several bad values.", "When it rings, somebody has to do something. If there’s never anything to do, I change it or delete it. Otherwise, people stop looking."], words: ["golden signals", "alert fatigue", "SLO"] },
    ],
  },
  infracode: {
    what: "With **infrastructure as code**, you write down in files what should exist: servers, networks, databases. A tool such as Terraform creates it.",
    why: "What you click together by hand can’t be repeated, and nobody knows afterwards who changed what. With files in Git, you can review every change and do it again.",
    how: "You write the result you want. **Plan** compares it with the reality and shows what would be created, changed or deleted. **Apply** does it. The tool remembers everything in its **state file**.",
    asked: [
      { q: "What are the advantages of infrastructure as code?", a: ["The setup is in Git, so changes can be reviewed and repeated.", "I read the plan before I apply it, because it says what gets deleted.", "Two dangers: somebody changes things by hand, that’s called drift. And the state file can contain secrets."], words: ["plan", "drift", "state file"] },
      { q: "The plan says that the database must be replaced. What do you do?", a: ["I stop. Replace means: delete it and make a new, empty one.", "I look which change forces it. Maybe somebody only renamed it in the code, then a moved block helps. If it really has to be new, I plan it with a snapshot and a restore.", "And I protect important databases against deletion."], words: ["forces replacement", "moved block", "deletion protection"] },
    ],
  },
  cicd: {
    what: "**CI/CD** is the automatic way from a change to the customer: test, build, release. **Safe releases** let only a few users have the new version first.",
    why: "By hand, somebody forgets a step. And tests never find everything. So the most important thing is to notice a mistake early, and to get back quickly.",
    how: "Every change is tested and built into an image. A **canary release** gives it to a few percent of the users, and compares errors and speed with the old version. If it’s worse, the traffic goes back by itself.",
    asked: [
      { q: "How do you release a new version without risk?", a: ["Tests run first, by themselves. Then I use a canary release: a few percent of the users get the new version, and I watch errors and speed.", "If something is wrong, the traffic goes back to the old one, automatically.", "Changes to the database have to fit both versions."], words: ["canary release", "rollback", "expand and contract"] },
      { q: "What’s the difference between blue-green and canary?", a: ["With blue-green, there are two complete environments, and I switch all users over at once. Going back is just as quick, but for a while, I pay for both.", "With canary, only a few users get the new version first. So a mistake reaches fewer people, but the release takes longer."], words: ["blue-green deployment", "canary release"] },
    ],
  },
  recovery: {
    what: "**Disaster recovery** is the plan for the day when something big breaks. **RPO** says how much data you may lose, **RTO** how long you may be offline.",
    why: "A whole region can fail, somebody can delete the wrong thing, or attackers encrypt everything. Without a plan, a company can be gone after that.",
    how: "You agree on RPO and RTO, and choose the cheapest plan that fulfils them: from **backup and restore** to **multi-site**. Then you write a **runbook** and practice it.",
    asked: [
      { q: "What do RPO and RTO mean?", a: ["RPO is how much data we may lose, measured in time. RTO is how long we may be offline.", "With daily backups, the RPO is up to 24 hours. A second region that runs all the time is fast but expensive.", "And a backup only counts if we’ve tried to restore it."], words: ["RPO", "RTO", "restore test"] },
      { q: "Which strategies for disaster recovery do you know?", a: ["From cheap to expensive: backup and restore, pilot light, warm standby and multi-site.", "With pilot light, only the database runs in the second region. With warm standby, there’s a small copy of everything. With multi-site, both regions work all the time.", "I choose the cheapest one that fulfils RPO and RTO."], words: ["pilot light", "warm standby", "multi-site"] },
    ],
  },
  troubleshoot: {
    what: "**Troubleshooting** means finding out step by step why something doesn’t work, instead of trying everything.",
    why: "In the cloud, a mistake can be in many places: name, network, rights, program, limits. If you look in the wrong place, you lose hours.",
    how: "The message shows you the layer. A **timeout** points to the network, **refused** to the program, **access denied** to the roles. Then you look at the logs, change one thing, and try again.",
    asked: [
      { q: "A server doesn’t answer. What do you do?", a: ["I go through it in order. Does it run, and in the region I’m looking at?", "A timeout points to the network: route, firewall, address. Access denied points to IAM. Refused means that the machine answers, but the program isn’t listening.", "Then I look at the logs and the limits. And I ask what was changed last."], words: ["timeout", "connection refused", "access denied", "audit log"] },
      { q: "What’s the difference between 502, 503 and 504 at a load balancer?", a: ["502: the program behind it gave no proper answer, for example because it crashed.", "503: there’s no machine that could take the request.", "504: the program took too long to answer."], words: ["bad gateway", "health check", "timeout"] },
    ],
  },
  encryption: {
    what: "**Encryption** makes data unreadable for everybody without the key. **At rest** protects saved data, **in transit** protects data on its way.",
    why: "Your data lies on disks that you’ll never see, and somebody could get a copy. And if a password is in the code, everybody with the code has it, too.",
    how: "The data is encrypted with a data key, and that one with a main key in a **key service** (KMS). It controls and records who uses it. Passwords go into a **secret store**, and get changed regularly.",
    asked: [
      { q: "Encryption at rest and in transit: what’s the difference?", a: ["At rest protects saved data, in transit protects data on its way, with TLS.", "The keys are in a key service that controls and records who uses them.", "Passwords go into a secret store, and they get changed regularly."], words: ["encryption at rest", "encryption in transit", "KMS", "secret store"] },
      { q: "An access key is in a public repository. What do you do?", a: ["I switch the old key off at once and make a new one. Deleting the file isn’t enough.", "Then I look at the audit log, whether somebody has used it.", "After that, I clean the history, switch on secret scanning, and replace the key by a role, if possible."], words: ["rotation", "audit log", "secret scanning", "role"] },
    ],
  },
  threats: {
    what: "**Threat protection** means several layers against attacks. **Compliance** means that you follow rules and can prove it.",
    why: "Everything that’s on the internet gets attacked, usually by robots. One stolen password or one old program is enough.",
    how: "With **Zero Trust**, every request is checked, even from inside. Behind each layer, there’s another one: DDoS protection, **WAF**, network, identity, data. And a detection service looks for strange behavior.",
    asked: [
      { q: "What does Zero Trust mean?", a: ["Nobody is trusted only because they’re inside the network. Every request is checked: who, from which device, for what.", "We plan as if somebody had already broken in, so we use small permissions and several layers."], words: ["least privilege", "defense in depth", "MFA"] },
      { q: "What’s the difference between a security group and a WAF?", a: ["A security group looks at addresses and ports. A WAF reads the web request itself, and finds SQL injection, for example.", "I use both. And a new WAF rule only counts at first, so that real customers don’t get blocked."], words: ["security group", "WAF", "SQL injection"] },
    ],
  },
  governance: {
    what: "**Governance** means rules for a whole company: what’s allowed, who pays, and who checks it.",
    why: "With many teams, somebody makes a bucket public every week, or forgets a big machine. Nobody can check three hundred projects by hand.",
    how: "**Guardrails** stand at the top of the organization and count for all accounts below. A new rule only reports at first, and blocks later. **Tags** show whose something is, and what it costs.",
    asked: [
      { q: "How do you stop teams from creating expensive or unsafe things?", a: ["With rules for the whole organization: only certain regions, no public buckets, a tag on everything.", "They’re set at the top and count for all accounts below.", "I first let a rule only report, and block later, so nothing suddenly stops."], words: ["guardrails", "service control policy", "audit, then deny"] },
      { q: "Does a service control policy give permissions?", a: ["No. It only sets a limit. The role still has to allow the action.", "So something is only possible if the role allows it and no guardrail forbids it. That also counts for administrators of the member accounts."], words: ["service control policy", "IAM role", "member account"] },
    ],
  },
  payless: {
    what: "**Paying less** means that you only pay for what you need, and choose the right kind of price for it.",
    why: "In the cloud, everybody can order something with a click. So over time, things pile up that nobody uses, and the bill grows by itself.",
    how: "First clean up and find the right size. Then switch off what’s only used by day. A **commitment** for one or three years makes the constant part cheaper. **Spot machines** do the work that can be interrupted.",
    asked: [
      { q: "When do you use spot machines?", a: ["For work that can be interrupted and repeated, such as batch jobs or tests.", "They’re much cheaper, but the provider can take them back at short notice.", "For the load that’s always there, I use a commitment for one or three years, and on demand for the rest."], words: ["spot", "commitment", "on demand"] },
      { q: "The cloud bill is too high. What do you do?", a: ["I first look where the money goes, with tags and the cost report.", "Then I delete what nobody uses, take smaller sizes, and switch test machines off at night.", "Only after that do I sign a commitment for the part that’s always there. And I set a budget alert."], words: ["right-sizing", "tags", "commitment", "budget alert"] },
    ],
  },
  migrate: {
    what: "**Migration** means bringing existing programs and data into the cloud. For that, there are seven ways, the **seven Rs**.",
    why: "Not every program is worth the same work. If you rebuild everything, it takes years. If you only move everything, you gain little.",
    how: "You make a list, and choose a way for each program: **rehost** moves it as it is, **replatform** changes a part, **refactor** builds it again. You begin with a small one, and always keep a way back.",
    asked: [
      { q: "Which ways are there to move a program to the cloud?", a: ["Often they’re called the seven Rs. The most common ones: rehost moves it as it is, replatform changes a part, such as a managed database, and refactor rebuilds it.", "Some programs are switched off, some stay where they are.", "I begin with a small one that isn’t critical."], words: ["rehost", "replatform", "refactor", "retire"] },
      { q: "How do you move a database without a long break?", a: ["I copy it first, and then keep the copy up to date all the time.", "When both are the same, I stop the writes for a moment and switch over.", "The old one stays for a while, so I can go back."], words: ["continuous replication", "cutover", "rollback"] },
    ],
  },
  cloudai: {
    what: "**AI services** are ready-made AI in the cloud: from finished services for one task, to big models behind an API, to tools for training your own.",
    why: "Training a big model costs millions. You can use one for a few cents, and with it build something useful in days.",
    how: "You begin with the easiest way. A **finished service** reads or translates. A **model behind an API** gets instructions. With **RAG**, it also gets your documents. You only **train** for your own patterns.",
    asked: [
      { q: "Do you need your own model for an AI feature?", a: ["Usually not. I begin with a ready-made model behind an API and good instructions.", "If it needs our knowledge, I add search over our documents.", "Training is worth it for special tasks with enough good data."], words: ["foundation model", "RAG", "fine-tuning"] },
      { q: "What do you have to look after with AI in a company?", a: ["Which data leaves the company, in which region it’s processed, and whether it’s used for training.", "The model may only get documents that this person is allowed to see.", "I measure the quality with examples, and I watch the cost per token."], words: ["data residency", "access control", "evaluation", "token"] },
    ],
  },
  whichcloud: {
    what: "**AWS, Azure and Google Cloud** can do nearly the same. They mostly differ in names, prices, and in what they fit together with.",
    why: "A company stays with its cloud for years. If the choice doesn’t fit the team, the contracts or the law, every project gets slower.",
    how: "You ask four questions: where the data has to stay, what the team knows, which contracts and programs there are, and where the data is now. **Several clouds at once** only make sense with a clear reason.",
    asked: [
      { q: "Which cloud would you choose?", a: ["All three can run nearly everything. I ask what the team already knows, which software and contracts the company has, where the data must be, and what it costs.", "Several clouds at once sound safe, but everything gets more complicated."], words: ["multi-cloud", "lock-in", "data residency"] },
      { q: "How do you avoid vendor lock-in?", a: ["I keep the important parts movable: containers, a common database like PostgreSQL, and infrastructure as code.", "But I don’t avoid every special service. If it saves months of work, it’s worth it, as long as I know how to get the data out."], words: ["containers", "PostgreSQL", "Terraform", "egress"] },
    ],
  },
};
