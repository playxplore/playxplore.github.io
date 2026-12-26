// The practice cloud of the course "How AWS, Azure and Google Cloud work". It's a simulation that runs in the page: it creates nothing real.
// It understands the real commands that the course teaches. Their names and options are checked in the official documentation of the aws, az and gcloud tools. Its answers are shortened.
// A level starts it with practice(cloud), sends lines with run(line), and lets time pass with pass(hours).
export const CLOUDS = {
  aws: { name: 'AWS', full: 'Amazon Web Services', tool: 'aws', size: 't3.micro', region: 'us-east-1', vm: 'EC2 instance' },
  azure: { name: 'Azure', full: 'Microsoft Azure', tool: 'az', size: 'Standard_B1s', region: 'eastus', vm: 'virtual machine' },
  gcp: { name: 'Google Cloud', full: 'Google Cloud', tool: 'gcloud', size: 'e2-micro', region: 'us-central1', vm: 'VM instance' },
};
// an example price for the smallest computers, in dollars an hour. 0.0104 is the list price of t3.micro (us-east-1) and Standard_B1s (East US) with Linux, looked up on 26 December 2026
export const HOUR = 0.0104;

// one line into words, the way a shell does it: quotes keep words together, a backslash at the end of a line goes on in the next one
export function split(line) {
  const out = []; let w = null, q = '';
  for (const c of line.replace(/\\\s*\n/g, ' ')) {
    if (q) { if (c === q) q = ''; else w += c; } else if (c === '"' || c === "'") { q = c; w ??= ''; } else if (/\s/.test(c)) { if (w !== null) out.push(w); w = null; } else w = (w ?? '') + c;
  }
  if (q) throw new Error('A quotation mark is still open.'); if (w !== null) out.push(w); return out;
}
// ['aws', 'ec2', 'run-instances', '--image-id', 'ami-1'] becomes { words: [aws, ec2, run-instances], opts: { 'image-id': ['ami-1'] } }
const SHORT = { n: 'name', g: 'resource-group', o: 'output', q: 'quiet', y: 'yes', d: 'show-details' }, ALONE = ['quiet', 'yes', 'generate-ssh-keys', 'show-details'];
export function parse(line) {
  const words = [], opts = {}; let at = null;
  for (const w of split(line)) { const m = w.match(/^--?([a-z][\w-]*)(?:=(.*))?$/i); if (m) { const k = w.startsWith('--') ? m[1] : SHORT[m[1]] || m[1]; opts[k] = m[2] != null ? [m[2]] : []; at = m[2] != null || ALONE.includes(k) ? null : k; } else if (at) opts[at].push(w); else words.push(w); }
  return { words, opts };
}
const json = (x) => JSON.stringify(x, null, 2).split('\n'), hex = (n) => Array.from({ length: 17 }, (_, i) => ((n * 7919 + (i + 3) * 104729 + i * i * 31) % 16).toString(16)).join('');
const table = (heads, rows) => { const w = heads.map((t, i) => Math.max(t.length, ...rows.map((r) => r[i].length)) + 2); return [heads, ...rows].map((r) => r.map((t, i) => t.padEnd(w[i])).join('').trimEnd()); };

export function practice(cloud) {
  const vms = []; let made = 0, bill = 0, hours = 0;
  const alive = () => vms.filter((v) => v.on), fail = (...lines) => ({ lines, bad: true }), ok = (lines, done, vm) => ({ lines, done, vm });
  const need = (o, list, say) => { const miss = list.filter((k) => !o[k]?.length); return miss.length ? fail(say(miss.map((k) => `--${k}`))) : null; };
  const add = (name, size, place) => { const v = { id: `i-${hex(++made)}`, name, size, place, on: true, hours: 0 }; vms.push(v); return v; }, off = (v) => { v.on = false; return v; };
  const url = (v) => `https://www.googleapis.com/compute/v1/projects/practice/zones/${v.place}/instances/${v.name}`;
  const DO = {
    aws: {
      'ec2 run-instances': (o) => need(o, ['image-id'], (m) => `aws: error: the following arguments are required: ${m.join(', ')}`) || (() => { const v = add(null, o['instance-type']?.[0] || 'm1.small', 'us-east-1'); return ok(json({ Instances: [{ InstanceId: v.id, InstanceType: v.size, State: { Name: 'pending' } }] }), 'create', v); })(),
      'ec2 describe-instances': () => ok(json({ Reservations: vms.map((v) => ({ Instances: [{ InstanceId: v.id, InstanceType: v.size, State: { Name: v.on ? 'running' : 'terminated' } }] })) }), 'list'),
      'ec2 terminate-instances': (o) => need(o, ['instance-ids'], (m) => `aws: error: the following arguments are required: ${m.join(', ')}`) || (() => { const all = o['instance-ids'].map((id) => vms.find((v) => v.id === id)), miss = o['instance-ids'].find((_, i) => !all[i]); if (miss) return fail(`An error occurred (InvalidInstanceID.NotFound) when calling the TerminateInstances operation: The instance ID '${miss}' does not exist`); const was = all.map((v) => v.on); all.forEach(off); return ok(json({ TerminatingInstances: all.map((v, i) => ({ InstanceId: v.id, CurrentState: { Name: was[i] ? 'shutting-down' : 'terminated' }, PreviousState: { Name: was[i] ? 'running' : 'terminated' } })) }), 'delete', all[0]); })(),
    },
    azure: {
      'vm create': (o) => need(o, ['name', 'resource-group'], (m) => `the following arguments are required: ${m.join(', ')}`) || need(o, ['image'], () => 'An image is needed: --image, for example Ubuntu2204') || (() => { if (alive().some((v) => v.name === o.name[0])) return fail(`There is already a virtual machine with the name '${o.name[0]}'.`); const v = add(o.name[0], o.size?.[0] || 'Standard_D2s_v5', 'eastus'); v.group = o['resource-group'][0]; return ok(json({ location: 'eastus', powerState: 'VM running', publicIpAddress: `203.0.113.${10 + made}`, resourceGroup: v.group }), 'create', v); })(),
      'vm list': () => ok(alive().length ? table(['Name', 'ResourceGroup', 'Location'], alive().map((v) => [v.name, v.group, v.place])) : ['[]'], 'list'),
      'vm delete': (o) => need(o, ['name', 'resource-group'], (m) => `the following arguments are required: ${m.join(', ')}`) || (() => { const v = alive().find((x) => x.name === o.name[0] && x.group === o['resource-group'][0]); if (!v) return fail(`(ResourceNotFound) The Resource 'Microsoft.Compute/virtualMachines/${o.name[0]}' under resource group '${o['resource-group'][0]}' was not found.`); if (!o.yes) return fail('Are you sure you want to perform this operation? (y/n):', 'The practice cloud can’t wait for your answer. Add --yes to the command.'); off(v); return ok([], 'delete', v); })(),
    },
    gcp: {
      'compute instances create': (o, [name]) => (!name ? fail('ERROR: (gcloud.compute.instances.create) argument INSTANCE_NAMES: Must be specified.') : need(o, ['zone'], () => 'ERROR: (gcloud.compute.instances.create) A zone is needed: --zone, for example us-central1-a') || (() => { if (alive().some((v) => v.name === name)) return fail('ERROR: (gcloud.compute.instances.create) Could not fetch resource:', ` - The resource '${name}' already exists`); const v = add(name, o['machine-type']?.[0] || 'n1-standard-1', o.zone[0]); return ok([`Created [${url(v)}].`, `NAME: ${name}`, `ZONE: ${v.place}`, `MACHINE_TYPE: ${v.size}`, `EXTERNAL_IP: 203.0.113.${10 + made}`, 'STATUS: RUNNING'], 'create', v); })()),
      'compute instances list': () => ok(alive().length ? table(['NAME', 'ZONE', 'MACHINE_TYPE', 'STATUS'], alive().map((v) => [v.name, v.place, v.size, 'RUNNING'])) : ['Listed 0 items.'], 'list'),
      'compute instances delete': (o, [name]) => (!name ? fail('ERROR: (gcloud.compute.instances.delete) argument INSTANCE_NAMES: Must be specified.') : need(o, ['zone'], () => 'ERROR: (gcloud.compute.instances.delete) A zone is needed: --zone, for example us-central1-a') || (() => { const v = alive().find((x) => x.name === name && x.place === o.zone[0]); if (!v) return fail('ERROR: (gcloud.compute.instances.delete) Could not fetch resource:', ` - The resource '${name}' was not found`); if (!o.quiet) return fail('Do you want to continue (Y/n)?', 'The practice cloud can’t wait for your answer. Add --quiet to the command.'); off(v); return ok([`Deleted [${url(v)}].`], 'delete', v); })()),
    },
  };
  return {
    cloud, vms, alive, get bill() { return bill; }, get hours() { return hours; },
    pass(h) { hours += h; for (const v of alive()) { v.hours += h; bill += h * HOUR; } },
    // { lines: what the terminal prints, bad: it was an error, done: create, list or delete, vm }
    run(line) {
      let p; try { p = parse(line); } catch (e) { return fail(e.message); } const [tool, ...rest] = p.words, mine = CLOUDS[cloud].tool; if (!tool) return fail('Type a command first.');
      if (tool !== mine) return fail(Object.values(CLOUDS).some((c) => c.tool === tool) ? `${tool} belongs to ${Object.values(CLOUDS).find((c) => c.tool === tool).name}. Choose this cloud with the switch above.` : `command not found: ${tool}`);
      const key = Object.keys(DO[cloud]).find((k) => rest.slice(0, k.split(' ').length).join(' ') === k); if (!key) return fail(`The practice cloud doesn’t know “${[tool, ...rest].join(' ')}” yet.`, `Here it knows: ${Object.keys(DO[cloud]).map((k) => `${tool} ${k}`).join(', ')}`);
      return DO[cloud][key](p.opts, rest.slice(key.split(' ').length));
    },
  };
}
