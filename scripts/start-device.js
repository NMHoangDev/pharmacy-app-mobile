const os = require('os');
const { spawn } = require('child_process');

const args = process.argv.slice(2);
const useLan = args.includes('--lan');
const useDevClient = args.includes('--dev-client');
const printOnly = args.includes('--print-only');

function pickIpv4() {
  const interfaces = os.networkInterfaces();
  const preferredNames = [
    /wi-?fi/i,
    /wireless/i,
    /wlan/i,
    /^en\d+$/i,
    /ethernet/i,
  ];
  const blockedNames = [
    /loopback/i,
    /virtual/i,
    /vmware/i,
    /vbox/i,
    /hyper-v/i,
    /wsl/i,
    /bluetooth/i,
    /npcap/i,
  ];

  const candidates = [];

  for (const [name, entries] of Object.entries(interfaces)) {
    if (blockedNames.some((pattern) => pattern.test(name))) continue;
    for (const entry of entries || []) {
      if (!entry || entry.family !== 'IPv4' || entry.internal) continue;
      candidates.push({ name, address: entry.address });
    }
  }

  candidates.sort((a, b) => {
    const aScore = preferredNames.findIndex((pattern) => pattern.test(a.name));
    const bScore = preferredNames.findIndex((pattern) => pattern.test(b.name));
    const safeA = aScore === -1 ? 999 : aScore;
    const safeB = bScore === -1 ? 999 : bScore;
    return safeA - safeB;
  });

  return candidates[0]?.address || null;
}

const ip = pickIpv4();

if (!ip) {
  console.error('[mobile] Khong tim thay IPv4 LAN phu hop de chay tren thiet bi that.');
  process.exit(1);
}

const env = {
  ...process.env,
  REACT_NATIVE_PACKAGER_HOSTNAME: ip,
  EXPO_PUBLIC_API_URL: process.env.EXPO_PUBLIC_API_URL || `http://${ip}:8087`,
};

const expoArgs = ['expo', 'start', useLan ? '--lan' : '--tunnel', '--clear'];
if (useDevClient) {
  expoArgs.push('--dev-client');
}

console.log('[mobile] Packager host:', env.REACT_NATIVE_PACKAGER_HOSTNAME);
console.log('[mobile] API base:', env.EXPO_PUBLIC_API_URL);
console.log('[mobile] Expo mode:', useLan ? 'lan' : 'tunnel');
console.log('[mobile] Dev client:', useDevClient ? 'yes' : 'no');

if (printOnly) {
  process.exit(0);
}

const child = spawn(process.platform === 'win32' ? 'npx.cmd' : 'npx', expoArgs, {
  stdio: 'inherit',
  env,
  shell: false,
});

child.on('exit', (code) => process.exit(code ?? 0));
