// SentinelAI - Realistic Seeded Data Engine

export const DEMO_USER = {
  email: 'saiharshini860@gmail.com',
  password: 'Admin123',
  name: 'Mannelli Harshini',
  role: 'Senior SOC Analyst',
  avatar: 'MH',
};

const regions = ['us-east-1', 'us-west-2', 'eu-west-1', 'ap-southeast-1', 'ap-northeast-1'];
const methods = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'];
const users = [
  'alice.chen@corp.com', 'bob.sharma@corp.com', 'carlos.ruiz@corp.com',
  'diana.park@corp.com', 'evan.mills@corp.com', 'fiona.white@corp.com',
  'george.kim@corp.com', 'hannah.lee@corp.com', 'ian.patel@corp.com', 'julia.wong@corp.com'
];
const endpoints = [
  '/api/v1/iam/roles', '/api/v1/iam/policies', '/api/v1/iam/users',
  '/api/v1/s3/buckets', '/api/v1/s3/objects', '/api/v1/ec2/instances',
  '/api/v1/lambda/functions', '/api/v1/rds/instances', '/api/v1/cloudtrail/events',
  '/api/v1/sts/assume-role', '/api/v1/secretsmanager/secrets', '/api/v1/kms/keys',
  '/api/v1/cloudwatch/metrics', '/api/v1/vpc/security-groups', '/api/v1/eks/clusters',
];
const ips = [
  '192.168.1.105', '10.0.0.45', '172.16.0.88', '45.33.32.156', '203.0.113.45',
  '198.51.100.22', '185.220.101.45', '91.108.4.0', '77.88.55.66', '104.21.45.6',
  '13.56.78.90', '52.86.99.12', '34.121.45.67', '8.8.8.8', '1.1.1.1',
];

function randomFrom(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function randomInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function randomDate(daysAgo = 30) {
  const d = new Date();
  d.setDate(d.getDate() - Math.floor(Math.random() * daysAgo));
  d.setHours(randomInt(0, 23), randomInt(0, 59), randomInt(0, 59));
  return d;
}

// Generate 1000 API logs
export function generateApiLogs() {
  const logs = [];
  for (let i = 0; i < 1000; i++) {
    const ts = randomDate(30);
    const code = Math.random() < 0.1
      ? randomFrom([400, 401, 403, 429, 500])
      : randomFrom([200, 200, 200, 201, 204]);
    logs.push({
      id: `log-${i + 1}`,
      timestamp: ts,
      user: randomFrom(users),
      endpoint: randomFrom(endpoints),
      method: randomFrom(methods),
      region: randomFrom(regions),
      responseCode: code,
      latency: randomInt(12, 2400),
      ip: randomFrom(ips),
      suspicious: code === 401 || code === 403 || code === 429 || (code === 200 && Math.random() < 0.05),
    });
  }
  return logs.sort((a, b) => b.timestamp - a.timestamp);
}

// Generate 200 security events
export function generateSecurityEvents() {
  const threatTypes = [
    'API Abuse', 'Credential Theft', 'Privilege Escalation', 'Data Exfiltration',
    'Bot Activity', 'Insider Threat', 'Suspicious Authentication', 'Anomalous Access'
  ];
  const severities = ['Low', 'Medium', 'High', 'Critical'];
  const events = [];
  for (let i = 0; i < 200; i++) {
    const severity = randomFrom(severities);
    const type = randomFrom(threatTypes);
    events.push({
      id: `evt-${i + 1}`,
      timestamp: randomDate(30),
      type,
      severity,
      source: randomFrom(users),
      target: randomFrom(endpoints),
      region: randomFrom(regions),
      ip: randomFrom(ips),
      riskScore: severity === 'Critical' ? randomInt(85, 100)
        : severity === 'High' ? randomInt(65, 84)
        : severity === 'Medium' ? randomInt(40, 64)
        : randomInt(10, 39),
      description: generateEventDescription(type, randomFrom(users)),
    });
  }
  return events.sort((a, b) => b.timestamp - a.timestamp);
}

function generateEventDescription(type, user) {
  const map = {
    'API Abuse': `Excessive API calls from ${user}. Rate limit exceeded by 340%.`,
    'Credential Theft': `Multiple failed auth attempts for ${user}. Possible brute-force.`,
    'Privilege Escalation': `${user} attempted to assume admin role without authorization.`,
    'Data Exfiltration': `Large data transfer from ${user} to external endpoint detected.`,
    'Bot Activity': `Automated bot traffic — uniform request intervals, non-human UA.`,
    'Insider Threat': `${user} accessed sensitive resources outside of normal working hours.`,
    'Suspicious Authentication': `Login from new geographic location for ${user}.`,
    'Anomalous Access': `${user} accessed 47 resources in 3 minutes — far above baseline.`,
  };
  return map[type] || `Security anomaly detected for ${user}.`;
}

// Generate 60 alerts
export function generateAlerts() {
  const threatTypes = [
    'API Abuse', 'Credential Theft', 'Privilege Escalation', 'Data Exfiltration',
    'Bot Activity', 'Insider Threat', 'Suspicious Authentication', 'Anomalous Access'
  ];
  const severities = ['Low', 'Medium', 'High', 'Critical'];
  const alerts = [];
  for (let i = 0; i < 60; i++) {
    const severity = randomFrom(severities);
    const type = randomFrom(threatTypes);
    const status = i < 15 ? 'Open' : i < 30 ? 'Investigating' : i < 52 ? 'Resolved' : 'Escalated';
    alerts.push({
      id: `SNTNL-${String(i + 1).padStart(4, '0')}`,
      timestamp: randomDate(14),
      threatType: type,
      severity,
      source: randomFrom(users),
      region: randomFrom(regions),
      ip: randomFrom(ips),
      status,
      description: generateEventDescription(type, randomFrom(users)),
      riskScore: severity === 'Critical' ? randomInt(85, 100)
        : severity === 'High' ? randomInt(65, 84)
        : severity === 'Medium' ? randomInt(40, 64)
        : randomInt(10, 39),
      notes: '',
      resolution: '',
      investigator: status === 'Investigating' ? randomFrom(['Alex Morgan', 'Sarah Chen', 'Mike Torres']) : null,
      timeline: generateTimeline(type, randomFrom(users)),
    });
  }
  return alerts.sort((a, b) => b.timestamp - a.timestamp);
}

function generateTimeline(type, user) {
  const now = new Date();
  return [
    { time: new Date(now - 3600000 * 3).toISOString(), event: 'Initial anomaly detected by rule engine', actor: 'System' },
    { time: new Date(now - 3600000 * 2.5).toISOString(), event: `Suspicious activity correlated for ${user}`, actor: 'AI Engine' },
    { time: new Date(now - 3600000 * 2).toISOString(), event: `Alert generated: ${type}`, actor: 'System' },
    { time: new Date(now - 3600000 * 1.5).toISOString(), event: 'Alert assigned for investigation', actor: 'Alex Morgan' },
    { time: new Date(now - 3600000 * 1).toISOString(), event: 'Evidence collection started', actor: 'Alex Morgan' },
  ];
}

// Generate 102 assets
export function generateAssets() {
  const typeConfig = [
    { type: 'Virtual Machine', count: 20, names: ['prod-web-01', 'prod-web-02', 'prod-app-01', 'prod-app-02', 'dev-worker-01'] },
    { type: 'Container', count: 20, names: ['k8s-api-pod', 'redis-cache', 'nginx-lb', 'auth-service', 'payment-svc'] },
    { type: 'Database', count: 15, names: ['prod-postgres-01', 'analytics-db', 'user-db-replica', 'audit-db', 'cache-cluster'] },
    { type: 'Storage Bucket', count: 15, names: ['prod-logs-bucket', 'backup-archive', 'media-assets', 'terraform-state', 'audit-logs'] },
    { type: 'API Gateway', count: 17, names: ['external-api-gw', 'internal-api-gw', 'partner-api', 'mobile-api', 'admin-api'] },
    { type: 'Identity Service', count: 15, names: ['corp-sso', 'oauth-provider', 'ldap-sync', 'mfa-service', 'service-accounts'] },
  ];
  const owners = ['Platform Team', 'DevOps', 'Data Engineering', 'Security Team', 'Backend Team', 'Infrastructure'];
  const statuses = ['Healthy', 'Healthy', 'Healthy', 'Warning', 'Critical', 'Offline'];
  const assets = [];
  let id = 1;
  for (const { type, count, names } of typeConfig) {
    for (let j = 0; j < count; j++) {
      const status = randomFrom(statuses);
      assets.push({
        id: `asset-${id++}`,
        name: j < names.length ? names[j] : `${type.toLowerCase().replace(/ /g, '-')}-${j + 1}`,
        type,
        owner: randomFrom(owners),
        riskScore: status === 'Critical' ? randomInt(75, 100)
          : status === 'Warning' ? randomInt(45, 74)
          : status === 'Offline' ? randomInt(20, 44)
          : randomInt(0, 30),
        status,
        lastActivity: randomDate(2).toISOString(),
        region: randomFrom(regions),
        openAlerts: status === 'Critical' ? randomInt(2, 8) : status === 'Warning' ? randomInt(1, 3) : 0,
        tags: [randomFrom(['production', 'staging', 'development']), randomFrom(['critical', 'standard', 'monitored'])],
      });
    }
  }
  return assets;
}

// Dashboard stats
export function getDashboardStats(alerts, assets) {
  return {
    totalApiCalls: 847293,
    threatsDetected: alerts.filter(a => a.status !== 'Resolved').length,
    activeInvestigations: alerts.filter(a => a.status === 'Investigating').length,
    assetsMonitored: assets.length,
    highRiskEvents: alerts.filter(a => a.severity === 'Critical' || a.severity === 'High').length,
    securityScore: 73,
  };
}

// Chart data
export function getThreatTrendData() {
  const data = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    data.push({
      date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      critical: randomInt(0, 5),
      high: randomInt(2, 12),
      medium: randomInt(5, 20),
      low: randomInt(8, 30),
    });
  }
  return data;
}

export function getApiUsageTrendData() {
  const data = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    data.push({
      date: d.toLocaleDateString('en-US', { weekday: 'short' }),
      normal: randomInt(8000, 18000),
      suspicious: randomInt(200, 1500),
      blocked: randomInt(50, 600),
    });
  }
  return data;
}

export function getAttackSourceData() {
  return [
    { name: 'External IPs', value: 42, fill: '#DC2626' },
    { name: 'Compromised Accounts', value: 28, fill: '#F59E0B' },
    { name: 'Service Accounts', value: 18, fill: '#2563EB' },
    { name: 'Insider Activity', value: 12, fill: '#7C3AED' },
  ];
}

export function getThreatCategoryData() {
  return [
    { name: 'API Abuse', count: 38, fill: '#DC2626' },
    { name: 'Credential Theft', count: 24, fill: '#F59E0B' },
    { name: 'Privilege Escalation', count: 18, fill: '#2563EB' },
    { name: 'Data Exfiltration', count: 15, fill: '#7C3AED' },
    { name: 'Bot Activity', count: 13, fill: '#16A34A' },
    { name: 'Insider Threat', count: 10, fill: '#0891B2' },
  ];
}

// AI Threat Hunt Engine
export function runThreatHunt() {
  return [
    {
      id: 'hunt-001',
      category: 'Suspicious IAM Activity',
      severity: 'High',
      confidence: 94,
      description: 'svc-account-k8s assumed AdministratorAccess role 17 times in 4 hours — 12x above baseline.',
      indicators: ['Unusual role assumption frequency', 'Off-hours activity (2:14 AM)', 'Cross-account access detected'],
      affectedResources: ['arn:aws:iam::123456789:role/AdminRole', 'svc-account-k8s'],
      recommendation: 'Revoke role assumption permissions and investigate service account usage patterns.',
    },
    {
      id: 'hunt-002',
      category: 'Privilege Escalation Attempt',
      severity: 'Critical',
      confidence: 97,
      description: 'dev-pipeline-bot attempted to modify IAM policies to grant itself S3:* and EC2:* permissions.',
      indicators: ['Policy modification attempt', 'Self-privilege-grant pattern', 'Blocked by SCP policy'],
      affectedResources: ['dev-pipeline-bot', 'prod-logs-bucket', 'prod-web-01'],
      recommendation: 'Immediately disable dev-pipeline-bot and audit all recent CI/CD pipeline runs.',
    },
    {
      id: 'hunt-003',
      category: 'Unusual API Access',
      severity: 'High',
      confidence: 88,
      description: '429 API calls to /api/v1/s3/objects in 6 minutes from 185.220.101.45 — automated extraction pattern.',
      indicators: ['Rate limit violation (340%)', 'Uniform 850ms request intervals', 'Large payload responses'],
      affectedResources: ['/api/v1/s3/objects', 'prod-logs-bucket'],
      recommendation: 'Block IP 185.220.101.45 at WAF, rotate API tokens for data-export-bot.',
    },
    {
      id: 'hunt-004',
      category: 'Credential Abuse',
      severity: 'Critical',
      confidence: 91,
      description: 'root-account authenticated from 3 different countries within 45 minutes — impossible travel detected.',
      indicators: ['Geographic impossibility (US → RU → CN)', 'Root account direct usage', 'Multiple concurrent sessions'],
      affectedResources: ['root-account', 'All production resources'],
      recommendation: 'Force logout all sessions, enable MFA on root, rotate root credentials immediately.',
    },
    {
      id: 'hunt-005',
      category: 'Token Misuse',
      severity: 'Medium',
      confidence: 79,
      description: 'Expired JWT token being replayed against /api/v1/sts/assume-role — 23 attempts over 2 hours.',
      indicators: ['Token expiry bypass attempt', 'Repeated 401 responses', 'Same token fingerprint across requests'],
      affectedResources: ['/api/v1/sts/assume-role', 'evan.mills@corp.com'],
      recommendation: 'Invalidate all active tokens for evan.mills@corp.com, investigate account for compromise.',
    },
    {
      id: 'hunt-006',
      category: 'Geographic Anomaly',
      severity: 'Medium',
      confidence: 82,
      description: 'diana.park@corp.com logged in from Bucharest, Romania — first access from this region in 14 months.',
      indicators: ['New geographic location', 'Off-hours access (2:34 AM local time)', 'Sensitive data access pattern'],
      affectedResources: ['diana.park@corp.com', 'analytics-db'],
      recommendation: 'Verify with user, enforce conditional access policy for foreign logins.',
    },
  ];
}

// API Abuse Analysis
export function analyzeApiAbuse() {
  return {
    overallAbuseScore: 74,
    riskScore: 81,
    threatLevel: 'High',
    totalRequests: 847293,
    suspiciousRequests: 12847,
    blockedRequests: 3291,
    breakdown: [
      { category: 'Request Frequency Anomaly', score: 82, count: 4291, trend: 'up' },
      { category: 'Token Misuse', score: 71, count: 2847, trend: 'up' },
      { category: 'Rate Limit Violations', score: 68, count: 1923, trend: 'stable' },
      { category: 'Credential Stuffing', score: 85, count: 891, trend: 'up' },
      { category: 'Bot Traffic', score: 63, count: 2104, trend: 'down' },
      { category: 'Failed Auth Attempts', score: 77, count: 791, trend: 'up' },
    ],
    topAbusiveIPs: [
      { ip: '185.220.101.47', requests: 4291, country: 'Russia', blocked: true },
      { ip: '198.54.117.200', requests: 2847, country: 'Netherlands', blocked: false },
      { ip: '45.141.215.35', requests: 1923, country: 'Germany', blocked: true },
      { ip: '193.32.162.88', requests: 891, country: 'Ukraine', blocked: false },
      { ip: '91.108.4.200', requests: 791, country: 'Seychelles', blocked: true },
    ],
    endpointAbuse: [
      { endpoint: '/api/v1/sts/assume-role', abuseCalls: 3891, totalCalls: 8200 },
      { endpoint: '/api/v1/s3/objects', abuseCalls: 2847, totalCalls: 4100 },
      { endpoint: '/api/v1/iam/policies', abuseCalls: 1923, totalCalls: 2800 },
      { endpoint: '/api/v1/iam/users', abuseCalls: 1204, totalCalls: 15000 },
    ],
  };
}

// AI Security Recommendations
export function generateAiRecommendations() {
  return [
    {
      id: 'rec-001',
      priority: 'Critical',
      category: 'Authentication',
      title: 'Enable MFA for All Privileged Accounts',
      description: '3 admin accounts detected without MFA. Critical authentication vectors remain open.',
      impact: 'Reduces account takeover risk by 99.9%',
      effort: 'Low',
      affectedResources: ['root-account', 'alice.chen@corp.com', 'george.kim@corp.com'],
      steps: [
        'Enable MFA in IAM settings for all admin users',
        'Enforce MFA via Service Control Policy (SCP)',
        'Set 30-day grace period for non-privileged users',
      ],
    },
    {
      id: 'rec-002',
      priority: 'Critical',
      category: 'API Security',
      title: 'Rotate Compromised API Keys Immediately',
      description: '2 API keys show signs of active misuse — rate limit violations and off-hours access patterns.',
      impact: 'Eliminates active data exfiltration threat vector',
      effort: 'Low',
      affectedResources: ['data-export-bot', 'api-gateway-svc'],
      steps: [
        'Revoke current API keys for flagged service accounts',
        'Generate new keys with reduced scope (least privilege)',
        'Implement automated key rotation policy (90-day cycle)',
      ],
    },
    {
      id: 'rec-003',
      priority: 'High',
      category: 'IAM',
      title: 'Apply Least Privilege to Service Accounts',
      description: '7 service accounts have wildcard (*) permissions far exceeding operational requirements.',
      impact: 'Reduces blast radius of any compromise by ~78%',
      effort: 'Medium',
      affectedResources: ['svc-account-k8s', 'dev-pipeline-bot', 'lambda-execution-role'],
      steps: [
        'Run IAM Access Analyzer to identify over-privileged accounts',
        'Generate minimum permission sets per service function',
        'Apply IAM permissions boundary to all service accounts',
      ],
    },
    {
      id: 'rec-004',
      priority: 'High',
      category: 'Network',
      title: 'Block Identified Malicious IP Ranges',
      description: '5 IPs with confirmed malicious activity should be blocked at WAF and security group level.',
      impact: 'Immediately stops active attacks from known threat actors',
      effort: 'Low',
      affectedResources: ['external-api-gw', 'prod-web-01', 'prod-web-02'],
      steps: [
        'Add all 5 IPs to WAF deny list',
        'Update security group inbound rules',
        'Enable geo-blocking for Russia, Ukraine, and Seychelles',
      ],
    },
    {
      id: 'rec-005',
      priority: 'Medium',
      category: 'Monitoring',
      title: 'Enable CloudTrail in All Regions',
      description: 'Activity logging is disabled in ap-southeast-1. Active monitoring blind spot detected.',
      impact: 'Full audit trail for compliance and forensic investigation',
      effort: 'Low',
      affectedResources: ['ap-southeast-1'],
      steps: [
        'Enable CloudTrail multi-region trail',
        'Configure encrypted S3 log destination',
        'Set log retention to 365 days for compliance',
      ],
    },
    {
      id: 'rec-006',
      priority: 'Medium',
      category: 'IAM',
      title: 'Remove Unused Dormant Service Accounts',
      description: '4 service accounts with no activity in 90+ days still carry elevated permissions.',
      impact: 'Reduces attack surface, simplifies access management',
      effort: 'Low',
      affectedResources: ['ci-cd-runner', 'lambda-execution-role'],
      steps: [
        'Identify dormant accounts via IAM Access Analyzer',
        'Disable accounts immediately',
        'Schedule permanent deletion after 30-day verification hold',
      ],
    },
  ];
}

// Hunt history store
export const huntHistory = [];

// Live attack simulation steps
export function getLiveAttackSteps() {
  return [
    { id: 1, label: 'API abuse initiated', detail: '185.220.101.47 begins rapid-fire requests to /api/v1/iam/roles', type: 'attack' },
    { id: 2, label: 'Unusual traffic spike detected', detail: 'Request volume increases 847% above baseline in 90 seconds', type: 'detection' },
    { id: 3, label: 'Threat engine triggered', detail: 'Rule-based engine correlates 23 indicators of compromise', type: 'detection' },
    { id: 4, label: 'AI threat hunt initiated', detail: 'Autonomous threat hunter begins log correlation across all regions', type: 'ai' },
    { id: 5, label: 'Alert SNTNL-0061 generated', detail: 'Critical severity alert created — Privilege Escalation Attempt', type: 'alert' },
    { id: 6, label: 'Investigation workspace created', detail: 'Incident INV-2026-0061 opened, evidence collection started', type: 'investigation' },
    { id: 7, label: 'Containment action executed', detail: 'IP blocked at WAF layer, affected API keys revoked automatically', type: 'containment' },
    { id: 8, label: 'Incident resolved', detail: 'Threat neutralized. Post-incident report generated.', type: 'resolved' },
  ];
}